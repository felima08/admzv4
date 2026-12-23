# 14 — Vendedor: a conexão com o backend, linha por linha

Para quando perguntarem **"onde no código?"**. Abra o arquivo, vá na linha e explique.

> **Números de linha conferidos em 11/11/2026** (o Caminho 4, SALVAR, foi atualizado em
> 12/11/2026, depois da troca para o `apiSave`). Quando o código mudar, eles mudam também.
>
> **Conferência de 13/11/2026:** no SERVER sobraram 2 linhas em branco no topo, então os números
> do SERVER estão **1 acima** do real: `load` = 6, `getPaging` = 8, grid-list = **24**,
> `return` = 30, `save` = 38, `apiSave` = **41**, `delete` = 44, `apiDelete` = 48.
> Os números do `api.ts` estão **certos** (o import da linha 3 foi apagado, mas ficou uma linha
> em branco no lugar).
> Dica: no VS Code, `Ctrl+G` e digite o número para pular direto para a linha.
> Depois do **Passo 0** do arquivo 13 (apagar a linha 3 do `api.ts`), todas as linhas do
> `api.ts` citadas aqui **sobem 1** (ex: 40 vira 39).

Os 3 arquivos (deixe abertos em abas):

| Apelido | Arquivo |
|---|---|
| **SERVER** | [src/routes/(app)/empresa/vendedor/+page.server.ts](../src/routes/(app)/empresa/vendedor/+page.server.ts) |
| **PAGE** | [src/routes/(app)/empresa/vendedor/+page.svelte](../src/routes/(app)/empresa/vendedor/+page.svelte) |
| **MODAL** | [src/routes/(app)/empresa/vendedor/ModalEdit.svelte](../src/routes/(app)/empresa/vendedor/ModalEdit.svelte) |
| **API** | [src/lib/server/api.ts](../src/lib/server/api.ts) |

---

## Mapa dos saltos (cole na cabeça)

```
LER (abrir a tela)
  SERVER 5  load
  SERVER 7  getPaging ──────────▶ API 89–98
  SERVER 23 apiListPaged ───────▶ API 38–46 ──▶ API 14–26 buildHeaders ──▶ BACKEND GET /Vendedor/grid-list
  SERVER 29 return ─────────────▶ PAGE 21 data
  PAGE 47 filtered → 62 sorted → 196 ListContainer → 215–221 células

FILTRAR
  PAGE 268 onApply ─▶ PAGE 99 applyFilter ─▶ 91 navigateTo ─▶ 93 goto(..., invalidateAll) ─▶ volta pro SERVER 5

EDITAR (abrir modal)
  PAGE 213 / 208 ─▶ PAGE 97 openEdit ─▶ PAGE 306–316 <ModalEdit> ─▶ MODAL 9 props ─▶ MODAL 29 initForm

SALVAR  (atualizado 12/11)
  MODAL <form> ─▶ MODAL 80 handleSubmit ─▶ 85 payload ─▶ 117 onSave
  ─▶ PAGE 312 ─▶ PAGE 122 handleSave ─▶ 127 fetch('?/save')
  ─▶ SERVER 37 action save ─▶ SERVER 40 apiSave ─▶ API 49–71
  ─▶ BACKEND  POST /Vendedor (novo)  ou  PUT /Vendedor/{id} (editar)

EXCLUIR
  PAGE 234 🗑 ─▶ PAGE 318 ConfirmDelete ─▶ 321 ─▶ PAGE 143 handleDelete ─▶ 148 fetch('?/delete')
  ─▶ SERVER 43 action delete ─▶ SERVER 47 apiDelete ─▶ API 73–88 ─▶ BACKEND DELETE /Vendedor/{id}
```

---

# Caminho 1 — LER: do backend até a tabela

### SERVER, linha 5 — o ponto de partida

```ts
export const load: PageServerLoad = async ({ cookies, url }) => {
```
**O que faz:** é a função que o SvelteKit roda **no servidor** quando alguém abre
`/empresa/vendedor`. Recebe os `cookies` (onde está o token do usuário) e a `url` (onde estão
a página e os filtros).

> 🗣 *"Tudo começa no `load` do `+page.server.ts`, linha 5. Ele roda no servidor, não no
> navegador, por isso tem acesso aos cookies de autenticação."*

### SERVER, linha 7 — a paginação

```ts
const {page,limit,offset} = getPaging(url);
```
**O que faz:** chama a função `getPaging` (**API, linhas 89–98**), que lê `?page=` e `?limit=`
da URL e calcula o `offset` (quantos registros pular).

> 🗣 *"Na linha 7 eu pego a página atual da URL. A conta do offset fica centralizada no
> `getPaging` do `api.ts`, que todas as telas paginadas usam."*

### SERVER, linhas 9–20 — os filtros

```ts
const nome   = url.searchParams.get('nome') || '';      // linhas 9–13: lê cada filtro da URL
...
let filterParam = '';                                    // linhas 15–20: monta "&nome=..&status=.."
if (nome) filterParam += `&nome=${encodeURIComponent(nome)}`;
```
**O que faz:** lê os 5 filtros da URL e monta o pedaço de texto que vai no final da URL da API.
(Isso vai ser trocado pela `getFilters`: passo 1 do arquivo 13.)

### SERVER, linhas 22–27 — ⭐ A CONEXÃO COM O BACKEND

```ts
const [{ data: vendedores, total }, gerentes, regioes, cobradores] = await Promise.all([
    apiListPaged(cookies, `Vendedor/grid-list?page=${page}&offset=${offset}&limit=${limit}&order=nome%20asc${filterParam}`),  // 23
    apiList(cookies, 'Gerente/grid-list?page=1&offset=0&limit=999&order=nome%20asc'),     // 24
    apiList(cookies, 'Regiao/grid-list?page=1&offset=0&limit=999&order=descricao%20asc'), // 25
    apiList(cookies, 'Cobrador/grid-list?page=1&offset=0&limit=999&order=nome%20asc')     // 26
]);
```
**O que faz:**
- **Linha 23** é **a ligação com a API de Vendedor**: `GET /Vendedor/grid-list`, a mesma
  requisição do "Grid" no Postman.
- Linhas 24–26 buscam gerentes, regiões e cobradores para os selects.
- `Promise.all` faz as 4 chamadas **ao mesmo tempo**.
- `{ data: vendedores, total }` pega a lista e o total da resposta e renomeia `data` para
  `vendedores`.

> 🗣 *"A conexão com o backend é a linha 23: o `apiListPaged` chama `GET /Vendedor/grid-list`
> com a página e os filtros. É a mesma chamada do Grid no Postman. As linhas 24 a 26 buscam as
> listas dos selects, tudo em paralelo com `Promise.all`."*

### API, linhas 38–46 — o que o `apiListPaged` faz por dentro

```ts
export async function apiListPaged(cookies, path) {                                     // 38
    try {
        const res  = await fetch(`${API_BASE}/${path}`, { headers: buildHeaders(cookies, null) });  // 40
        const json = await res.json();                                                   // 41
        return { data: json.data || [], total: json.total || 0 };                        // 42
    } catch {
        return { data: [], total: 0 };                                                   // 44
    }
}
```
**O que faz:**
- **Linha 40:** monta a URL completa juntando o `API_BASE` (**API, linha 8**:
  `https://admzdevel.bicbr.net:10802`) com o caminho (`Vendedor/grid-list?...`) e faz o `fetch`.
- **Linha 41:** transforma a resposta em objeto.
- **Linha 42:** devolve só o que interessa: `data` (a lista) e `total`.
- **Linha 44:** se der erro, devolve lista vazia (por isso, quando o backend falhava, a tabela
  ficava vazia sem aviso).

### API, linhas 14–26 — a autenticação (o "crachá")

```ts
export function buildHeaders(cookies, contentType = 'application/json') {   // 14
    const h = {
        'Customer-Id':      CUSTOMER_ID,                                     // 19  → '000'
        'X-Requested-With': 'XMLHttpRequest',                                // 20
        'Cookie':           `cookie_value=${cookies.get('cookie_value')}`,   // 21
        'Authorization':    `Bearer ${cookies.get('session_id')}`            // 22  → o token JWT
    };
```
**O que faz:** monta os mesmos headers que você configura no Postman. A **linha 22** pega o
token do usuário logado (gravado no login, no cookie `session_id`) e manda como
`Authorization: Bearer ...`.

> 🗣 *"A autenticação vai pelo `buildHeaders`, no `api.ts`. A linha 22 pega o token do cookie
> do usuário e manda no header `Authorization`, igual no Postman. Por isso o navegador nunca
> chama a API direto: só o servidor tem acesso a esse cookie."*

### SERVER, linhas 29–33 — entregando para a tela

```ts
return {
    vendedores, total, page, limit,
    filtro: { nome, status, gerente_id: gerenteId, regiao_id: regiaoId, cobrador_id: cobradorId },
    gerentes, regioes, cobradores
};
```
**O que faz:** tudo o que é retornado aqui **vira a variável `data`** na tela.

### PAGE, linha 21 — a tela recebe

```ts
let { data }: { data: any } = $props();
```
**O que faz:** `data.vendedores`, `data.total`, `data.gerentes`… são exatamente o que o `return`
do SERVER mandou.

> 🗣 *"O que o `load` retorna na linha 29 do server chega aqui na linha 21 da página como
> `data`. O SvelteKit faz essa ponte sozinho."*

### PAGE, linhas 47–71 — preparando para mostrar

| Linhas | Nome | O que faz |
|---|---|---|
| 47–60 | `filtered` | Pega `data.vendedores` (linha 48) e filtra de novo no navegador pelos filtros |
| 62–69 | `sorted` | Ordena pela coluna que o usuário clicou |
| 71 | `totalPages` | `total ÷ limit`, arredondado para cima: quantas páginas existem |

### PAGE, linhas 195–237 — a tabela

```svelte
<ListContainer
  data={sorted}                                        // 196 ← a lista preparada
  columns={[                                           // 197–206 ← os cabeçalhos
    { label: 'Gerente',  key: 'nome_gerente' },        // 200
    { label: 'Cobrador', key: 'nome_cobrador' },       // 202 ← não vem da API ainda
    ...
  ]}
>
  {#snippet rowCells(v)}                               // 211 ← "v" é cada vendedor
    ...{v.vendedor_id}...                              // 215
    ...{v.nome ?? ''}...                               // 216
    ...{v.nome_gerente ?? '—'}...                      // 217
    ...{v.nome_regiao ?? '—'}...                       // 218
    ...{v.nome_cobrador ?? '—'}...                     // 219 ← mostra "—"
    ...{v.qtde_terminais ?? 0}...                      // 220 ← mostra 0
    ...{formatComissao(v.comissao)}...                 // 221
```
**O que faz:** cada campo do JSON da API vira uma célula. Os nomes depois do `v.` são
**exatamente** os nomes dos campos que aparecem no Postman.

> 🗣 *"Na tabela, cada `v.campo` é um campo do JSON da API. Por exemplo, a linha 217 mostra o
> `nome_gerente`, que vem pronto no grid-list. As linhas 219 e 220 usam `nome_cobrador` e
> `qtde_terminais`, que a API ainda não manda; por isso aparecem vazios."*

### PAGE, linhas 246 e 253–257 — trocar de página

```svelte
<GenericSelect ... on:change={(e)=>navigateTo(1,{limit:String(e.detail)})} />   // 246 linhas por página
<Pagination ... onPageChange={(p) => navigateTo(p)} />                          // 253–256
```
Ambos chamam `navigateTo` (Caminho 2), que muda a URL e faz o `load` rodar de novo.

---

# Caminho 2 — FILTRAR

| Onde | Código | O que faz |
|---|---|---|
| PAGE 272–300 | `<FilterField bind:value={fNome} />`, `<FilterSelect bind:value={fStatus} ...>` | Campos do painel, ligados às variáveis `fNome`, `fStatus`… (linhas 30–34) |
| PAGE 268 | `onApply={applyFilter}` | Botão Aplicar |
| PAGE 99–108 | `applyFilter()` | Fecha o painel e chama `navigateTo(1, { nome: fNome, ... })` |
| PAGE 84–89 | `buildUrl()` | Monta `?page=1&nome=Gina&status=A` |
| PAGE 93 | `goto(buildUrl(...), { invalidateAll: true })` | **Muda a URL e manda o `load` rodar de novo** |
| SERVER 5 → 23 | `load` | Lê os filtros da URL e chama o grid-list com eles |
| PAGE 36–42 | `$effect` | Mantém os campos do painel iguais à URL |

> 🗣 *"O filtro não chama a API direto. Ele coloca os filtros na URL (linha 93, com
> `invalidateAll`), e isso faz o `load` do servidor rodar de novo e mandar os filtros pro
> grid-list. Vantagem: se der F5, o filtro continua."*

---

# Caminho 3 — EDITAR (abrir o modal)

| Onde | Código | O que faz |
|---|---|---|
| PAGE 213 | `onclick={() => openEdit(v)}` | Botão ✏️ da linha |
| PAGE 208 | `onRowDblClick={openEdit}` | Duplo clique na linha |
| PAGE 97 | `openEdit(item) { editTarget = item; editOpen = true; }` | Guarda o vendedor clicado e abre o modal |
| PAGE 306–316 | `<ModalEdit vendedor={editTarget} gerentes={data.gerentes} ... />` | Passa para o modal o vendedor e as listas dos selects (que vieram das linhas 24–26 do SERVER) |
| MODAL 9–17 | `let { vendedor, gerentes, ... } = $props()` | O modal recebe |
| MODAL 29–63 | `initForm()` | Copia os campos do vendedor para o formulário |
| MODAL 40–47 | `deve_inicial: Number(vendedor?.deve_inicial ?? 0)` | Valores em R$ **sem** dividir: a API já manda em reais (o `÷100` foi tirado em 12/11) |
| MODAL 65 | `let form = $state(initForm())` | O formulário reativo |

> 🗣 *"O modal não chama a API para abrir: ele usa o vendedor da própria linha da tabela, que
> já veio do grid-list. O `initForm`, na linha 29, copia os campos para o formulário. Os
> valores em reais entram como vieram, porque a API devolve em reais."*

---

# Caminho 4 — SALVAR

> Atualizado em 12/11/2026, depois da troca para o `apiSave`. Os números do SERVER abaixo
> consideram que você **já apagou a linha 4** do `+page.server.ts` (o import automático
> `import { json } from 'node:stream/consumers'`).

### MODAL, `<form>` → linha 80 — o usuário clica em Salvar

```svelte
<form onsubmit={handleSubmit} ...>
```
```ts
async function handleSubmit(e) {          // 80
```

### MODAL, linhas 85–114 — monta o que vai para a API

```ts
const payload = {                                       // 85
  vendedor_id:  form.vendedor_id,                       // 86  null = novo | número = editar
  deve_inicial: mul100(form.deve_inicial),              // 87  reais → centavos (mul100 na linha 78)
  main: {                                               // 88
    nome, status, comissao, gerente_id, regiao_id, cobrador_id,
    comissao_gerente:  mul100(form.comissao_gerente),   // 95  ← estava em finance, veio pro main
    comissao_cobrador: mul100(form.comissao_cobrador),  // 96
    brinde_minimo:     mul100(form.brinde_minimo),      // 97
  },
  finance:  { limite_credito, limite_venda, limite_saida, emprestimo },   // 99–104 (× 100)
  personal: { endereco, bairro, cidade, cep },          // 105–110
  notes:    { follow_up: form.follow_up },              // 111–113
};
await onSave(payload);                                  // 117 ← devolve para a página
```

**Antes** era `{ acesso_id: 3030, action: 'save', data: [ { act: 'insert', ... } ] }`: o formato
legado. Agora é o objeto direto, igual ao body do "Create" no Postman.

### PAGE, linha 312 → 122 — a página recebe

```svelte
onSave={handleSave}                                // 312: o onSave do modal é o handleSave da página
```
```ts
async function handleSave(payload) {               // 122
  const fd = new FormData();                       // 125
  fd.append('data', JSON.stringify(payload));      // 126 ← empacota tudo num campo "data"
  const res  = await fetch('?/save', { method: 'POST', body: fd });   // 127 ← chama o SERVIDOR
  const json = await res.json();                   // 128
  if (json && json.type === 'failure') { ... }     // 129 ← só trata falha de permissão/conexão
  showToast('Vendedor salvo com sucesso.', 'success');   // 136
  invalidateAll();                                 // 138 ← roda o load de novo (tabela atualiza)
}
```

> 🗣 *"O navegador não fala com a API: na linha 127 ele chama `?/save`, que é a action `save`
> do próprio servidor."*

### SERVER, linhas 37–42 — a action passa para o `apiSave`

```ts
save: async ({ request, cookies }) => {                                   // 37
    const raw = (await request.formData()).get('data');                    // 38 ← desempacota
    if (!raw) return fail(400, { message: 'Dados inválidos.' });           // 39
    return apiSave(cookies, 'Vendedor', 'vendedor_id', JSON.parse(raw as string), 'um vendedor');  // 40
},
```

### API, linhas 49–71 — o `apiSave` decide e chama o backend

```ts
const isUpdate = !!payload[idKey];                                         // 58 tem vendedor_id?
const url    = isUpdate ? `${API_BASE}/Vendedor/2` : `${API_BASE}/Vendedor`;   // 59
const method = isUpdate ? 'PUT' : 'POST';                                  // 60
const omit = new Set([idKey, ...extraOmit]);                               // 61 tira o vendedor_id do body
const body = JSON.stringify(...payload sem o vendedor_id...);              // 62
const res  = await fetch(url, { method, headers: buildHeaders(cookies), body });  // 63 ← o crachá
if (res.status === 401 || res.status === 403) return fail(403, ...);       // 64–65
return JSON.parse(await res.text());                                       // 66–67
```

| Situação | `vendedor_id` no payload | O que o `apiSave` faz |
|---|---|---|
| Botão **+ Novo** | `null` | `POST /Vendedor` |
| **Editar** a Gina | `2` | `PUT /Vendedor/2` |

> 🗣 *"A gravação chega na action `save`, linha 40, que só repassa para o `apiSave` do
> `api.ts`. Ele olha o `vendedor_id`: se não tem, faz `POST /Vendedor`; se tem, faz
> `PUT /Vendedor/{id}`, e tira o id do body porque ele já vai na URL. É o mesmo helper que
> Gerente, Cobrador e as outras telas usam."*

**Antes:** a action fazia o `fetch` na mão para `${API_BASE}/Vendedor/save`, rota que não existe
mais na API nova. O backend respondia 405, e como a página só trata 401/403 como erro, aparecia
"salvo com sucesso" sem salvar nada.

---

# Caminho 5 — EXCLUIR

| Onde | Código | O que faz |
|---|---|---|
| PAGE 234 | `onclick={() => deleteTarget = v}` | Botão 🗑 marca o vendedor |
| PAGE 318–324 | `<ConfirmDelete message="Excluir Vendedor ...?" ...>` | Pergunta "tem certeza?" |
| PAGE 321 | `onConfirm={() => handleDelete(deleteTarget)}` | Confirmou |
| PAGE 147–148 | `fd.append('data', {vendedor_id}); fetch('?/delete')` | Manda só o id para o servidor |
| SERVER 46 | `const { vendedor_id } = JSON.parse(raw)` | Pega o id |
| SERVER 47 | `return apiDelete(cookies, 'Vendedor', vendedor_id, 'um vendedor')` | Chama o helper |
| API 80 | `fetch(\`${API_BASE}/Vendedor/${id}\`, { method: 'DELETE', ... })` | **`DELETE /Vendedor/{id}`** no backend |

> 🗣 *"O excluir já está no padrão novo: a action `delete`, linha 47, usa o `apiDelete`, que
> na linha 80 do `api.ts` faz `DELETE /Vendedor/{id}`."*

---

## Roteiro de 2 minutos para mostrar ao chefe

Com os arquivos abertos, nesta ordem:

1. **SERVER 5** — *"Aqui começa: o `load` roda no servidor quando a tela abre."*
2. **SERVER 23** — *"Essa é a chamada: `GET /Vendedor/grid-list`, a mesma do Postman."*
3. **API 40 e 22** — *"Ela monta a URL com o `API_BASE` e manda o token do usuário no header."*
4. **SERVER 29** → **PAGE 21** — *"O que volta vira o `data` da página."*
5. **PAGE 196 e 217** — *"A tabela mostra cada campo do JSON, como o `nome_gerente`."*
6. **MODAL 85** — *"No salvar, o modal monta o body no formato da API nova: as seções `main`,
   `finance`, `personal`, `notes`, com os valores em centavos (`mul100`)."*
7. **PAGE 127** → **SERVER 40** → **API 58–63** — *"A página chama a action `save`, que passa
   para o `apiSave`. Ele decide: sem id é `POST /Vendedor`, com id é `PUT /Vendedor/{id}`."*
