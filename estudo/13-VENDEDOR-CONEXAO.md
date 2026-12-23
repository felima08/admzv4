# 13 — Vendedor: como a tela se liga ao backend (e o que falta)

Estado em **novembro/2026**, depois que o chefe publicou a API nova de Vendedor.

Este arquivo tem três partes:
- **Parte A:** como a tela está ligada hoje, passo a passo (para entender e explicar)
- **Parte B:** o que o backend novo espera, comparado com o que o front manda
- **Parte C:** o roteiro de mudanças, uma por vez, para você fazer

Arquivos da tela:
- [vendedor/+page.server.ts](../src/routes/(app)/empresa/vendedor/+page.server.ts) (servidor)
- [vendedor/+page.svelte](../src/routes/(app)/empresa/vendedor/+page.svelte) (tabela e filtros)
- [vendedor/ModalEdit.svelte](../src/routes/(app)/empresa/vendedor/ModalEdit.svelte) (formulário com abas)

---

## Resumo em uma tabela

| Parte da tela | Endpoint | Está ligado? | Funciona? |
|---|---|---|---|
| Listar (tabela) | `GET /Vendedor/grid-list` | ✅ Sim | ✅ Backend responde. A Gina deve aparecer |
| Paginação | `page`, `offset`, `limit` no grid-list | ✅ Sim (`getPaging`) | ✅ |
| Filtros | `&nome=`, `&status=`... no grid-list | ✅ Sim | ❓ Falta testar se o backend aceita cada filtro |
| Selects (gerente, região, cobrador) | `Gerente`, `Regiao`, `Cobrador` grid-list | ✅ Sim | ✅ (já funcionavam nas outras telas) |
| Colunas Gerente e Região | `nome_gerente`, `nome_regiao` | ✅ Sim | ✅ Vêm no grid |
| Colunas Cobrador e Terminais | `nome_cobrador`, `qtde_terminais` | ✅ Sim | ❌ **Não vêm no grid** (pedido ao chefe) |
| Abrir para editar | dados da linha da tabela | ✅ Sim | ✅ Corrigido em 12/11: o `÷100` saiu do `initForm` |
| Salvar (criar/editar) | `POST /Vendedor` / `PUT /Vendedor/{id}` via `apiSave` | ✅ Sim | ✅ Corrigido em 12/11 (antes ia para o antigo `/Vendedor/save`) |
| Excluir | `DELETE /Vendedor/{id}` | ✅ Sim | ❓ Falta testar |
| Comissão por Loteria | `/Vendedor/{id}/comissao-loteria` | — (outra tela) | ❌ 405 no backend (pedido ao chefe) |
| Terminais do vendedor | `/Vendedor/terminais-associados` | — (outra tela) | ✅ Backend responde |

**Em uma frase:** *leitura e gravação já estão ligadas na API nova; faltam ajustes de campos e as colunas que dependem do backend.*

> **Atualização 12/11/2026:** os passos 3, 4 e 5 da Parte C foram feitos e o criar/editar
> passou a funcionar. As Partes A4 e B mostram o "antes", e foram mantidas para você entender
> o que mudou. O "depois", linha por linha, está no [arquivo 14](14-VENDEDOR-LINHA-POR-LINHA.md).

---

# PARTE A — Como a tela está ligada hoje

## A1. Abrir a tela: de onde vêm os vendedores

Usando o método dos 4 passos do [arquivo 12](12-COMO-RASTREAR-UM-DADO.md):

```
Tabela: {v.nome}
   ← sorted ← filtered ← data.vendedores                        (+page.svelte)
   ← return { vendedores, total, ... }                           (+page.server.ts, load)
   ← apiListPaged(cookies, `Vendedor/grid-list?page=..&...`)     (+page.server.ts, load)
   ← GET https://admzdevel.bicbr.net:10802/Vendedor/grid-list    (backend)
     com o token do usuário (buildHeaders)
```

O `load` faz **4 buscas em paralelo** (`Promise.all`):

| Busca | Para que serve na tela |
|---|---|
| `Vendedor/grid-list?page=..&limit=..&order=nome asc` + filtros | As linhas da tabela e o `total` (paginação) |
| `Gerente/grid-list?limit=999` | Opções do filtro e do select "Gerente" |
| `Regiao/grid-list?limit=999` | Opções do filtro e do select "Região" |
| `Cobrador/grid-list?limit=999` | Opções do filtro e do select "Cobrador" |

E devolve para a tela:
```ts
return { vendedores, total, page, limit, filtro: {...}, gerentes, regioes, cobradores };
```

### O que o backend devolve em cada vendedor (Grid / Read)

```json
{
  "vendedor_id": 2, "vendedor_code": 2,
  "gerente_id": 1, "regiao_id": 1,
  "nome": "001 - Gina", "comissao": 20,
  "comissao_cobrador": "0.00", "comissao_gerente": "0.00",
  "senha": "000651", "brinde": 1, "brinde_minimo": "2.00",
  "venda_online": 0, "status": "A", "auth_premio": 1,
  "nome_completo": "GINA", "endereco": "PRACA NOVO MUNDO, 152",
  "bairro": "PNM", "cidade": "SAO PAULO", "telefone_celular": "11982480422",
  "limite_credito": "0.00", "periodo_liberar_retencao": 0, "retencao_comissao": 0,
  "comissao_retida": "0.00", "limite_saida": "0.00", "limite_venda": "0.00",
  "liberar_retencao": 0, "bonus_aposta": 0, "tolerancia": 0, "sobrelucro": 0,
  "emprestimo": "0.00", "entrada_extra": "0.00", "venda_extra": "0.00",
  "saldo": "3764.84", "nome_gerente": "EMPRESA", "nome_regiao": "Updated Regionss",
  "deve_inicial": "3764.84", "follow_up": "...", "inclusion_date": "2026-11-10",
  "qtd_resultados": "0", "qtd_movimento": "0", "qtd_folhinha": "0",
  "consulta_premios": "0", "reprint": 1
}
```

Repare: **não vem `cobrador_id`, `nome_cobrador` nem quantidade de terminais.**

### Coluna por coluna da tabela

| Coluna | Campo usado no front | Vem do backend? |
|---|---|---|
| ID | `vendedor_id` | ✅ |
| Nome | `nome` | ✅ |
| Gerente | `nome_gerente` | ✅ ("EMPRESA") |
| Região | `nome_regiao` | ✅ |
| Cobrador | `nome_cobrador` | ❌ mostra "—" |
| Terminais | `qtde_terminais` | ❌ mostra sempre 0 |
| Comissão | `comissao` | ✅ (20 = 20%) |
| Status | `status` (`A`, `B`, `T`) | ✅ |

## A2. Filtrar

```
[🔍] → FilterDrawer → preenche Nome/Status/Gerente/Região/Cobrador → [Aplicar]
  → applyFilter() → navigateTo(1, { nome, status, gerente_id, regiao_id, cobrador_id })
  → goto('?page=1&nome=..&status=..', { invalidateAll: true })
  → o load roda de novo → lê os filtros da URL → cola no grid-list: &nome=..&status=..
```

Os filtros vão como texto na URL do grid-list. Falta **testar no Postman** se o backend
entende cada um (ex: `Vendedor/grid-list?page=1&offset=0&limit=5&nome=Gina`). Se o backend
ignorar algum, o front ainda **filtra de novo no navegador** a página atual (`filtered`),
mas isso só olha a página que veio.

## A3. Abrir o modal para editar

```
Duplo clique na linha (ou ✏️) → openEdit(v) → editTarget = v → <ModalEdit vendedor={editTarget} ...>
```

O modal **não busca nada no backend**: ele usa o objeto da própria linha da tabela (que veio do
grid-list). No `initForm()` ele copia os campos para o formulário, e é aqui que está um bug:

```ts
deve_inicial:  Number(vendedor?.deve_inicial  ?? 0) / 100,   // ← divide por 100
brinde_minimo: Number(vendedor?.brinde_minimo ?? 0) / 100,
limite_credito: ... / 100,   // e os outros valores em R$ e as comissões de gerente/cobrador
```

O backend agora **devolve em reais** (`"3764.84"`), então dividir de novo mostra `37.6484`.
Ver **Parte B2**.

## A4. Salvar (como está hoje)

```
ModalEdit.handleSubmit
   monta payload = { acesso_id: 3030, action: 'save', data: [ { vendedor_id, act, deve_inicial,
                     main: {...}, finance: {...}, personal: {...}, reports: {...}, notes: {...} } ] }
   → onSave(payload)
+page.svelte handleSave
   → fetch('?/save') com FormData { data: JSON }
+page.server.ts action save
   → fetch(`${API_BASE}/Vendedor/save`, POST)        ← ENDEREÇO ANTIGO
```

Esse é o formato **legado** (com `acesso_id`, `action` e a lista `data`). O backend novo não
tem mais `/Vendedor/save`. Além disso, como o `handleSave` só trata `type: 'failure'`, a tela
provavelmente mostra **"Vendedor salvo com sucesso"** mesmo sem ter salvo.

## A5. Excluir

```
🗑 → ConfirmDelete → handleDelete → fetch('?/delete') com { vendedor_id }
   → action delete → apiDelete(cookies, 'Vendedor', id) → DELETE /Vendedor/{id}
```

Já está no padrão REST e bate com o "Delete" da coleção. Falta testar.

---

# PARTE B — O backend novo × o que o front manda

## B1. Os endpoints (coleção "AdmZ v3 - Copy 4")

| Ação | Método e URL | Testado |
|---|---|---|
| Listar | `GET /Vendedor/grid-list?page&offset&limit&order` | ✅ 200 |
| Lista simples | `GET /Vendedor/combo-list` | ✅ 200 (`vendedor_id`, `gerente_id`, `nome`) |
| Um vendedor | `GET /Vendedor/{id}` | ✅ 200 (vem dentro de `data: [ ... ]`) |
| **Criar** | **`POST /Vendedor`** | ✅ `success: true` |
| Editar | `PUT /Vendedor/{id}` (esperado) | ⏳ falta ver o body no Postman |
| Excluir | `DELETE /Vendedor/{id}` | ⏳ falta testar |
| Terminais associados | `GET /Vendedor/terminais-associados` | ✅ 200 (vazio) |
| Comissão por loteria | `GET /Vendedor/{id}/comissao-loteria` e `PATCH .../adicionar-loteria-comissao/{loteria_id}` | ❌ 405 (rota não publicada) |

No **Criar**, o backend **ignora o `vendedor_id`** do body e gera o id sozinho (mandou 5, criou 2).

## B2. A regra dos valores em R$ (importante)

| Campo | Mandou no Create | Voltou no Grid |
|---|---|---|
| `deve_inicial` | `376484` | `"3764.84"` |
| `brinde_minimo` | `200` | `"2.00"` |

O backend **recebe em centavos** e **devolve em reais**. Então no front:

| Momento | Hoje | Como deve ser |
|---|---|---|
| Abrir o modal (`initForm`) | `÷ 100` | **não dividir** (já vem em reais) |
| Salvar (`handleSubmit`) | `× 100` (`mul100`) | **continua × 100** |

Vale para: `deve_inicial`, `brinde_minimo`, `limite_credito`, `limite_venda`, `limite_saida`,
`emprestimo` e provavelmente `comissao_gerente` / `comissao_cobrador` (vêm como `"0.00"`).
O `comissao` principal vai e volta **direto** (20 = 20%).
⚠️ Pedido de confirmação enviado ao chefe.

## B3. O formato do body de criar

**Backend novo** (o que funcionou no Postman):
```json
{
  "deve_inicial": 376484,
  "main":     { "gerente_id", "regiao_id", "cobrador_id", "nome", "comissao",
                "comissao_gerente", "comissao_cobrador", "senha", "brinde",
                "brinde_minimo", "codigo_extra", "venda_online", "status", "auth_premio" },
  "finance":  { "limite_credito", "limite_venda", "periodo_liberar_retencao",
                "retencao_comissao", "limite_saida", "bonus_aposta", "tolerancia",
                "sobrelucro", "emprestimo" },
  "notes":    { "follow_up" },
  "personal": { "nome_completo", "endereco", "cep", "telefone", "bairro", "cidade",
                "telefone_celular" },
  "reports":  { "qtd_resultados", "qtd_movimento", "qtd_folhinha", "consulta_premios", "reprint" }
}
```

**Front hoje** (o que o modal monta):
```json
{ "acesso_id": 3030, "action": "save", "data": [ {
    "vendedor_id", "act": "insert|update", "deve_inicial",
    "main":     { "nome", "nome_impresso", "status", "comissao", "gerente_id", "regiao_id", "cobrador_id" },
    "finance":  { "comissao_gerente", "comissao_cobrador", "limite_credito", "limite_venda",
                  "limite_saida", "emprestimo", "brinde_minimo" },
    "personal": { "cpf", "email", "endereco", "bairro", "cidade", "estado", "cep" },
    "reports":  { "tipo_relatorio" },
    "notes":    { "follow_up" }
} ] }
```

## B4. As diferenças, seção por seção

| Seção | Mudar de lugar | Falta no front | Sobra no front (não existe no backend) |
|---|---|---|---|
| (raiz) | — | — | `acesso_id`, `action`, `data: [...]`, `act` |
| `main` | **receber** `comissao_gerente`, `comissao_cobrador`, `brinde_minimo` (hoje estão em `finance`) | `senha`, `brinde`, `codigo_extra`, `venda_online`, `auth_premio` | `nome_impresso` |
| `finance` | **perder** os 3 de cima | `periodo_liberar_retencao`, `retencao_comissao`, `bonus_aposta`, `tolerancia`, `sobrelucro` | — |
| `personal` | — | `nome_completo`, `telefone`, `telefone_celular` | `cpf`, `email`, `estado` |
| `reports` | — | `qtd_resultados`, `qtd_movimento`, `qtd_folhinha`, `consulta_premios`, `reprint` | `tipo_relatorio` |
| `notes` | — | — | — (mas o front aplica `encodeURIComponent` no texto; conferir se o backend quer isso) |

---

# PARTE C — Roteiro de mudanças (você faz, uma de cada vez)

Regra: **faça um passo, teste, e só depois vá para o próximo.** Cada passo diz se depende do
chefe.

| Passo | O quê | Arquivo | Depende do chefe? |
|---|---|---|---|
| 0 | Apagar o import automático `query` | `api.ts` | Não |
| 1 | Usar `getFilters` no Vendedor | `+page.server.ts` | Não |
| 2 | Testar no Postman: Update, Delete e os filtros | Postman | Não |
| 3 | ✅ Trocar o `save` antigo pelo `apiSave` | `+page.server.ts` | **Feito 12/11** |
| 4 | ✅ Tirar o embrulho (`acesso_id`, `action`, `data`, `act`) do payload | `ModalEdit.svelte` | **Feito 12/11** |
| 5 | ✅ Tirar o `÷ 100` ao abrir o modal | `ModalEdit.svelte` | **Feito 12/11** |
| 6 | ✅ Mover `comissao_gerente`, `comissao_cobrador` e `brinde_minimo` para o `main` | `ModalEdit.svelte` | **Feito 12/11** |
| 7 | Acertar os campos de cada seção (tabela B4): tirar do formulário os campos que não são mais enviados (`nome_impresso`, `cpf`, `email`, `estado`, `tipo_relatorio`) e decidir quais campos novos entram (`senha`, `nome_completo`, `telefone_celular`...) | `ModalEdit.svelte` | Decidir com o chefe quais campos a tela mostra |
| 8 | Conferir o `success` no `handleSave` | `+page.svelte` | Não |
| 9 | Colunas Cobrador e Terminais | `+page.svelte` | Sim (campos no grid) |

## Passo 0 — Apagar o import automático

**Onde:** [api.ts](../src/lib/server/api.ts), linha 3.
```ts
import { query } from '$app/server';     // ← apagar a linha inteira
```
**Por quê:** o VS Code colocou sozinho quando você digitou `query`. É outra coisa do SvelteKit,
sem relação com a sua variável `query` da `getFilters`.
**Teste:** o arquivo não deve mostrar nenhum erro vermelho.

## Passo 1 — Usar `getFilters` no Vendedor

**Onde:** [vendedor/+page.server.ts](../src/routes/(app)/empresa/vendedor/+page.server.ts).

1. Acrescentar `getFilters` no `import` de `$lib/server/api`.
2. Apagar as **11 linhas** dos filtros (as 5 leituras `const nome = ...` e os 5 `if` com o `let filterParam`).
3. No lugar, uma linha:
   ```ts
   const query = getFilters(url, ['nome', 'status', 'gerente_id', 'regiao_id', 'cobrador_id']);
   ```
4. Na URL do grid-list, trocar `${filterParam}` por `${query}`.
5. **O `return` vai quebrar:** ele usa `nome`, `status`, `gerenteId`... que você apagou.
   Isso é o "passo 2c" do COMPONENTIZAR-VENDEDOR: a `getFilters` precisa devolver também o
   objeto `filtro`. Faremos juntos quando chegar aqui.

**Teste:** abrir Empresa → Vendedor, filtrar por nome "Gina" e ver se a URL e a tabela respondem.

## Passo 2 — Testar no Postman (antes de mexer no salvar)

| Teste | O que anotar |
|---|---|
| **Update** (`PUT /Vendedor/2`) | URL, método e o **Body** (mesmo formato do Create?) |
| **Delete** | Crie um vendedor de teste e exclua (não exclua a Gina) |
| Filtros | `grid-list?...&nome=Gina`, `&status=A`, `&gerente_id=1`, `&regiao_id=1`: filtra mesmo? |

## Passo 3 — Trocar o `save` antigo pelo `apiSave`

**Só depois do passo 2**, se o Update for `PUT /Vendedor/{id}` com o mesmo body do Create.

O `apiSave` já faz tudo: se tem `vendedor_id` → `PUT /Vendedor/{id}`; se não tem → `POST /Vendedor`.
E tira o `vendedor_id` do body sozinho. O `save` fica igual ao do Gerente:

```ts
save: async ({ request, cookies }) => {
    const raw = (await request.formData()).get('data');
    if (!raw) return fail(400, { message: 'Dados inválidos.' });
    return apiSave(cookies, 'Vendedor', 'vendedor_id', JSON.parse(raw as string), 'um vendedor');
}
```

Depois disso, `API_BASE` e `buildHeaders` saem do import. **Atenção:** este passo só funciona
junto com o passo 4 (o modal precisa parar de mandar o embrulho antigo).

## Passo 4 — Tirar o embrulho do payload

**Onde:** `ModalEdit.svelte`, função `handleSubmit`.

Hoje:
```ts
const payload = {
  acesso_id: 3030,
  action: 'save',
  data: [{
    vendedor_id: form.vendedor_id ?? 0,
    act: isEdit ? 'update' : 'insert',
    deve_inicial: ...,
    main: {...}, finance: {...}, ...
  }],
};
```

Depois: o objeto de dentro do `data: [ ... ]` vira o próprio payload, **sem** `acesso_id`,
`action`, `data` e `act`. E o `vendedor_id` deve ser `form.vendedor_id` (pode ser `null`;
o `apiSave` decide pelo id).

**Teste dos passos 3 e 4 juntos:** criar um vendedor "TESTE FRONT" pela tela e conferir se ele
aparece na tabela e no Grid do Postman.

## Passo 5 — Tirar o `÷ 100` ao abrir

**Onde:** `initForm()` no `ModalEdit.svelte`. Tirar o `/ 100` dos valores em R$ (e das
comissões de gerente/cobrador, se o chefe confirmar). **Manter** o `mul100` no salvar.

**Teste:** abrir a Gina para editar. O "Deve Inicial" deve mostrar **3764.84**, não 37.6484.

## Passos 6 a 9

Ficam para quando os anteriores estiverem prontos. Cada um terá explicação própria quando
chegar a hora.

---

## Se o chefe (ou alguém) perguntar

**"A tela de vendedor já está ligada no backend novo?"**
> "A leitura sim: a tabela já usa o `GET /Vendedor/grid-list`, com paginação e filtros, e os
> selects de gerente, região e cobrador vêm dos grids dessas entidades. O excluir já é
> `DELETE /Vendedor/{id}`. O que falta é o salvar: o front ainda manda no formato antigo
> (`/Vendedor/save` com `acesso_id` e `action`), e o backend novo é `POST /Vendedor` e
> `PUT /Vendedor/{id}`. Vou trocar para o `apiSave`, igual nas outras telas."

**"Por que o valor aparece errado no editar?"**
> "Porque a API recebe em centavos e devolve em reais. O modal ainda divide por 100 ao abrir,
> do tempo em que a API devolvia em centavos. Vou tirar essa divisão e manter a multiplicação
> no salvar."

**"De onde vem o nome do gerente na tabela?"**
> "Do campo `nome_gerente`, que a API já manda pronto dentro de cada vendedor no grid-list.
> A lista de gerentes que a tela também busca é só para os selects."

**"Por que as colunas Cobrador e Terminais estão vazias?"**
> "Porque o grid-list ainda não devolve `cobrador_id`, `nome_cobrador` nem a quantidade de
> terminais. Já pedi esses campos."

**"Por que comissão por loteria não funciona?"**
> "As rotas `/Vendedor/{id}/comissao-loteria` respondem 405 com o id preenchido, inclusive o
> GET. Então ainda não estão publicadas no servidor. É uma tela separada e não trava o
> cadastro principal."
