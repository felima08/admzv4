# 12 — Como rastrear um dado (de onde vem isso?)

O objetivo deste arquivo é você conseguir responder, olhando para **qualquer coisa na tela**:

- *"De onde está vindo isso?"*
- *"Como isso se liga com o backend?"*
- *"O que acontece quando eu clico aqui?"*

Não precisa decorar nada: é sempre o **mesmo caminho**, e aqui ele está em passos.
Estude com calma, um exemplo de cada vez, com o código aberto ao lado.

---

## Parte 1 — O mapa (o caminho que todo dado faz)

```
   BACKEND (API devel)                SERVIDOR SVELTEKIT                     NAVEGADOR
 ─────────────────────         ──────────────────────────────         ──────────────────────
                                    +page.server.ts                         +page.svelte
 GET /Gerente/grid-list  ◀──── apiListPaged(...)  dentro do load            
        │                                │
        └──── { data: [...] } ─────────▶ return { gerentes, ... } ───────▶ data.gerentes
                                                                              │
                                                                              ▼
                                                                    tabela: {g.nome}
```

Lendo da **direita para a esquerda** você responde "de onde vem".
Lendo da **esquerda para a direita** você explica "como o back se liga no front".

---

## Parte 2 — O método dos 4 passos ("de onde vem isso?")

Sempre que alguém apontar para algo na tela, faça estas 4 perguntas, **nesta ordem**:

| Passo | Pergunta | Onde procurar | O que procurar |
|---|---|---|---|
| **1** | Que variável mostra isso na tela? | `+page.svelte` (ou o modal) | `{algo.campo}` no HTML |
| **2** | Quem colocou isso no `data`? | `+page.server.ts` | o `return` do `load` |
| **3** | De qual endpoint da API veio? | `+page.server.ts` | a linha do `apiList` / `apiListPaged` |
| **4** | Como a API aceitou a chamada? | `src/lib/server/api.ts` | o `buildHeaders` (o token) |

**Dica de ferramenta:** no VS Code, `Ctrl+F` dentro do arquivo para achar o nome do campo.
Para achar em **todos** os arquivos, `Ctrl+Shift+F`.

---

## Parte 3 — Exemplo resolvido 1: o nome na tabela de Gerentes

**Pergunta:** "De onde vem o nome que aparece na tabela de Gerentes?"

### Passo 1 — Que variável mostra isso?

Em [gerente/+page.svelte](../src/routes/(app)/empresa/gerente/+page.svelte), dentro do
`ListContainer`, no snippet das células:

```svelte
{#snippet rowCells(g)}
  ...
  <TableBodyCell>{g.nome}</TableBodyCell>
```

O `g` é **cada gerente** da lista. A lista que o `ListContainer` recebe é `data={sorted}`.
Subindo no arquivo:

```ts
let filtered = $derived.by(() => { const arr = data.gerentes ?? []; ... });  // filtra
let sorted   = $derived.by(() => { ... filtered ... });                      // ordena
```

Então: **`g.nome` ← `sorted` ← `filtered` ← `data.gerentes`**.

### Passo 2 — Quem colocou no `data`?

Em [gerente/+page.server.ts](../src/routes/(app)/empresa/gerente/+page.server.ts), o `return`
do `load`:

```ts
return { gerentes, total, page, limit, filtro: { nome }, contas };
```

### Passo 3 — De qual endpoint veio?

Um pouco acima, no mesmo `load`:

```ts
apiListPaged(cookies, `Gerente/grid-list?page=${page}&offset=${offset}&limit=${limit}&order=nome%20asc...`)
```

Ou seja, a API **`GET /Gerente/grid-list`**. É a mesma chamada que você faz no Postman em
*Empresa → Gerente → Grid*.

### Passo 4 — Como a API aceitou?

O `apiListPaged` (em [api.ts](../src/lib/server/api.ts)) chama o `buildHeaders(cookies)`, que
coloca o token do cookie `session_id` no header `Authorization: Bearer ...`.

### ✅ A resposta pronta

> "O nome vem do campo `nome` de cada item de `data.gerentes`. Quem preenche isso é o `load`
> do `+page.server.ts`, que roda no servidor e chama `GET /Gerente/grid-list` na API devel
> pelo `apiListPaged`, levando o token do usuário no header. A lista volta para a tela como
> `data`, é filtrada e ordenada, e o `ListContainer` desenha uma linha por gerente."

---

## Parte 4 — Exemplo resolvido 2: as opções de um select

**Pergunta:** "De onde vêm as opções do select *Conta Caixa* no modal de Gerente?"

### Passo 1 — Que variável mostra isso?

Em [gerente/ModalEdit.svelte](../src/routes/(app)/empresa/gerente/ModalEdit.svelte):

```svelte
<SelectField label="Conta Caixa" bind:value={form.conta_id}
  options={[{ conta_id: '', descricao: 'Sem Conta' }, ...contas]}
  valueKey="conta_id" labelKey="descricao" />
```

As opções são `contas` (mais a opção fixa "Sem Conta"). Mas `contas` é uma **prop** do modal:
ela veio de quem abriu o modal. Então tem um passo a mais: **subir até o pai**.

### Passo 1b — Quem passou `contas` para o modal?

Em [gerente/+page.svelte](../src/routes/(app)/empresa/gerente/+page.svelte):

```svelte
<ModalEdit gerente={editTarget} contas={data.contas} ... />
```

Então `contas` ← **`data.contas`**.

### Passos 2 e 3 — No `load`

```ts
apiList(cookies, 'Contas/grid-list?page=1&offset=0&limit=999&order=descricao%20asc')
...
return { ..., contas };
```

API: **`GET /Contas/grid-list`**. O `limit=999` traz todas de uma vez, porque é uma lista
pequena para um select.

### ✅ A resposta pronta

> "As opções vêm de `GET /Contas/grid-list`. O `load` da tela de Gerente busca as contas
> junto com os gerentes, em paralelo, e devolve em `data.contas`. A página passa essa lista
> para o modal como prop, e o `SelectField` mostra o campo `descricao` e guarda o `conta_id`."

> **Lição:** quando o dado é uma **prop** (`let { contas } = $props()`), suba para o
> componente pai e veja o que foi passado. Depois continue o método normal.

---

## Parte 5 — O caminho contrário: "o que acontece quando eu clico em Salvar?"

Aqui o dado vai **da tela para o backend**. São 5 paradas:

```
① ModalEdit.svelte     handleSubmit: monta o payload a partir do form
        │  onSave(payload)
        ▼
② +page.svelte         handleSave: empacota em FormData e faz fetch('?/save')
        │  POST
        ▼
③ +page.server.ts      action save: desempacota, ajusta (ex: conta_id vazio → null)
        │  apiSave(...)
        ▼
④ api.ts               apiSave: tem id? PUT /Gerente/15 : POST /Gerente
        │
        ▼
⑤ API devel            grava no banco e responde JSON
        │
        └──▶ volta: action → { type: 'success' } → handleSave → toast + invalidateAll()
                                                                   │
                                                  o load roda de novo e a tabela atualiza
```

Como procurar cada parada:

| Parada | Procure por | Arquivo |
|---|---|---|
| ① | `onsubmit` no `<form>` → a função `handleSubmit` | `ModalEdit.svelte` |
| ② | `onSave={...}` no `<ModalEdit>` → a função `handleSave` | `+page.svelte` |
| ③ | o nome que está no `fetch('?/save')` → `save:` dentro de `actions` | `+page.server.ts` |
| ④ | `apiSave` | `src/lib/server/api.ts` |
| ⑤ | a URL e o método que o `apiSave` monta | (é o mesmo que o *Create*/*Update* do Postman) |

### ✅ A resposta pronta

> "Quando clica em Salvar, o modal monta o objeto com os campos do formulário e convertendo
> os checkboxes para 0/1, e entrega para a página. A página manda isso para a action `save`
> do servidor com um `fetch('?/save')`. A action ajusta alguns campos e chama o `apiSave`,
> que faz POST se for novo ou PUT se tiver id. Quando volta, a tela mostra o toast, fecha o
> modal e chama `invalidateAll()`, que roda o `load` de novo e atualiza a tabela."

---

## Parte 6 — Exemplo resolvido 3: um dado que NÃO vem do `load` (o BFF)

**Pergunta:** "De onde vêm as loterias que aparecem quando clico em *Loterias* numa Região?"

### Passo 1 — Que variável mostra isso?

Em [regiao/ModalLoterias.svelte](../src/routes/(app)/cadastros/regiao/ModalLoterias.svelte),
a lista vem de uma variável preenchida por uma função `loadAssoc()`. Dentro dela:

```ts
const res = await fetch(`/bff/regiao/loterias?regiao_id=${regiao_id}&not_assoc=0`);
```

**Atenção, aqui o caminho muda:** não é o `load`. É um **`fetch` feito pelo navegador**
depois que o modal abriu. O endereço começa com **`/bff/`**.

### Passo 2 — Quem responde esse `/bff/`?

O endereço é a pasta: `src/routes/bff/regiao/loterias/` →
[+server.ts](../src/routes/bff/regiao/loterias/+server.ts). A função `GET` dele:

```ts
const endpoint = not_assoc === '1'
    ? `${API_BASE}/Regiao/${regiao_id}/loterias-nao-associadas`
    : `${API_BASE}/Regiao/${regiao_id}/loterias-associadas`;
const res = await fetch(endpoint, { headers });     // headers = buildHeaders(cookies)
return json(data.data || []);
```

### Passo 3 — Endpoint da API

**`GET /Regiao/{id}/loterias-associadas`** (ou `-nao-associadas`, para a lista de adicionar).

### ✅ A resposta pronta

> "Essas loterias não vêm do `load` da página, porque são carregadas só quando o modal abre.
> O modal faz um `fetch` para `/bff/regiao/loterias`, que é um endpoint do próprio SvelteKit.
> Esse endpoint roda no servidor, monta a autenticação com os cookies e chama
> `GET /Regiao/{id}/loterias-associadas` na API. A gente usa o `/bff/` porque o navegador
> não consegue mandar o token direto: ele está num cookie `httpOnly`."

> **Lição:** se encontrar um `fetch('/bff/...')`, o próximo arquivo é
> `src/routes/bff/.../+server.ts`, com o mesmo caminho da URL.

---

## Parte 7 — Exemplo resolvido 4: um dado que vem do login

**Pergunta:** "Como o sistema sabe quais itens do menu mostrar para cada usuário?"

| Passo | Onde | O que acontece |
|---|---|---|
| 1 | [Sidebar.svelte](../src/lib/components/Sidebar.svelte) | `isAllowed(id)` confere se o `acesso_id` do item está em `allowedAcessoIds` |
| 1b | [+layout.svelte](../src/routes/+layout.svelte) | Passa `data.allowedAcessoIds` para a Sidebar |
| 2 | [(app)/+layout.server.ts](../src/routes/(app)/+layout.server.ts) | Admin → `null` (vê tudo); senão lê o cookie `user_permissions` e transforma em números |
| 3 | [login/+server.ts](../src/routes/login/+server.ts) | No login, grava o cookie `user_permissions` com os `acesso_id` que a API devolveu em `result.data` |
| 4 | API | `POST /login` devolve a lista de permissões do usuário |

### ✅ A resposta pronta

> "No login, a API devolve a lista de telas que o usuário pode acessar, e a gente guarda os
> números delas num cookie. Em toda página, o layout do servidor lê esse cookie (ou devolve
> `null` se for admin) e passa para o menu. O menu percorre o `navItems.ts` e só mostra os
> itens cujo `acesso_id` está na lista."

---

## Parte 8 — Exercício para você (com resposta escondida)

Faça **sozinho**, com o método dos 4 passos. Só abra a resposta depois de tentar.

### Exercício A

Na tela **Terminais → Equipamentos**, de onde vem o texto da coluna **Modelo**?

Dica: comece em [equipamentos/+page.svelte](../src/routes/(app)/terminais/equipamentos/+page.svelte)
e procure (`Ctrl+F`) por `modelo`.

<details>
<summary>Ver resposta</summary>

1. **Tela:** `<TableBodyCell>{e.modelo ?? ''}</TableBodyCell>`. O `e` é cada equipamento,
   que vem de `data.equipamentos`.
2. **`load`:** `return { equipamentos, modelos, simcards };`
3. **Endpoint:** `apiList(cookies, 'Equipamento/grid-list?...')`, ou seja,
   **`GET /Equipamento/grid-list`**.

**A pegadinha:** o load também busca `GET /Modelo/grid-list` (`data.modelos`), mas a coluna
**não** usa essa lista. O nome do modelo **já vem pronto dentro de cada equipamento**: o
backend junta as tabelas e manda o campo `modelo` (um "join"). A lista `data.modelos` é usada
em outro lugar: nas opções do filtro e do select do modal.

> "O texto vem do campo `modelo` de cada equipamento, que a API já devolve junto no
> `GET /Equipamento/grid-list`. A lista de modelos que o load também busca serve para o
> filtro e para o select do modal."

</details>

### Exercício B

No [equipamentos/+page.server.ts](../src/routes/(app)/terminais/equipamentos/+page.server.ts)
existe isto:

```ts
const EQUIP_DISPLAY_FIELDS = ['iccid', 'iccid_2', 'operadora_1', 'operadora_2', 'modelo', 'nome_vendedor', 'vendedor_id'];
...
return apiSave(cookies, 'Equipamento', 'terminal_id', payload, 'um equipamento', EQUIP_DISPLAY_FIELDS);
```

Para que serve essa lista? Dica: olhe o último parâmetro do `apiSave` em
[api.ts](../src/lib/server/api.ts) (`extraOmit`).

<details>
<summary>Ver resposta</summary>

São campos que a API manda no `grid-list` **só para mostrar na tela** (nome do modelo,
nome do vendedor, ICCID dos chips: os "joins" do exercício A). Eles não existem na tabela de
equipamentos, então **não podem ser mandados de volta** ao salvar. O `apiSave` remove do body
todos os campos da lista `extraOmit` antes de fazer o POST/PUT.

> "O grid devolve campos extras para exibição. Ao salvar, o `apiSave` tira esses campos do
> body, senão a API recusaria campos que não pertencem ao equipamento."

</details>

### Exercício C (sem resposta: confira comigo)

Na tela **Empresa → Cobrador**:
1. De onde vêm as opções do filtro **Região**?
2. Quando você salva um cobrador com comissão 15, que número chega na API? Em que arquivo
   acontece a conversão?

---

## Parte 9 — Cola rápida: "achei isto, para onde vou?"

| Encontrou no código | Próximo arquivo a abrir |
|---|---|
| `data.algumaCoisa` | `+page.server.ts` da mesma pasta → `return` do `load` |
| `data.user` ou `data.allowedAcessoIds` | `+layout.server.ts` (raiz ou `(app)`) |
| Uma prop do componente (`let { x } = $props()`) | O componente **pai**, onde ele é usado com `x={...}` |
| `fetch('?/save')`, `fetch('?/delete')` | `+page.server.ts` → `actions` → a de mesmo nome |
| `fetch('/bff/...')` | `src/routes/bff/.../+server.ts` (mesmo caminho) |
| `fetch('/api/...')` | ⚠️ Em dev vai pelo proxy do Vite direto para a API (arquivo 06) |
| `apiList`, `apiListPaged`, `apiSave`, `apiDelete` | `src/lib/server/api.ts` |
| `Entidade/grid-list`, `/Entidade/15`... | É o endpoint da API: teste igual no Postman |
| `showToast(...)` | `src/lib/stores/toast.ts` (só mostra a mensagem) |
| `$isSidebarOpen` | `src/lib/stores/store.ts` |
| `locals.user` | `src/hooks.server.ts` |
| Um item do menu | `src/lib/navItems.ts` |

---

## Parte 10 — As 5 frases que respondem quase tudo

Se você só lembrar disto, já consegue explicar a ligação back ↔ front:

1. **"O navegador não fala direto com a API: quem fala é o servidor do SvelteKit."**
2. **"Os dados chegam na tela pelo `load` do `+page.server.ts`, e viram o `data` da página."**
3. **"Salvar e excluir passam pelas `actions` do servidor, que usam o `apiSave` e o `apiDelete`."**
4. **"O que é carregado depois que a tela abre, como sub-modais, passa pelo `/bff/`."**
5. **"A autenticação vai em toda chamada pelo `buildHeaders`, com o token do cookie."**
