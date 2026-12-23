# Componentizar o `+page.server.ts` do Vendedor

Guia passo a passo para tirar a repetição do arquivo
`src/routes/(app)/empresa/vendedor/+page.server.ts`, movendo a lógica comum
para funções reutilizáveis em `src/lib/server/api.ts`.

> **Como usar este guia:** tente escrever cada passo sozinho primeiro.
> A solução de cada um fica escondida em um bloco "Ver solução"; abra só para conferir.

---

## Visão geral

| Passo | O quê | Pode fazer agora? |
|---|---|---|
| 1 | Helper de **paginação** (`getPaging`) | ✅ Sim |
| 2 | Helper de **filtros** (`getFilters`) | ✅ Sim |
| 3 | Trocar o `save` manual pelo `apiSave` | ⏳ Depende do backend (Postman) |

**Por que fazer isso?**

- **Menos repetição:** o mesmo código aparece em várias telas (Gerente, Cobrador, Operadoras, SIM Card, Equipamentos, Usuários…).
- **Um lugar só para corrigir:** se a regra mudar (ex: limite padrão de 10 para 25), muda em uma função e vale para todas as telas.
- **Arquivo mais fácil de ler:** o `+page.server.ts` passa a dizer *o que* busca, e não *como* monta cada detalhe.

> **Observação:** isso **não** é uma questão de segurança. Código em `+page.server.ts`
> e em `$lib/server/` nunca vai para o navegador. O ganho é organização.

---

## Como está hoje

```ts
export const load: PageServerLoad = async ({ cookies, url }) => {
    // ── paginação (repetida em várias telas) ──
    const page       = Number(url.searchParams.get('page')        || '1');
    const limit      = Number(url.searchParams.get('limit')       || '10');
    const offset     = (page - 1) * limit;

    // ── filtros (5 leituras + 5 ifs + objeto filtro no return) ──
    const nome       = url.searchParams.get('nome')        || '';
    const status     = url.searchParams.get('status')      || '';
    const gerenteId  = url.searchParams.get('gerente_id')  || '';
    const regiaoId   = url.searchParams.get('regiao_id')   || '';
    const cobradorId = url.searchParams.get('cobrador_id') || '';

    let filterParam = '';
    if (nome)       filterParam += `&nome=${encodeURIComponent(nome)}`;
    if (status)     filterParam += `&status=${encodeURIComponent(status)}`;
    if (gerenteId)  filterParam += `&gerente_id=${encodeURIComponent(gerenteId)}`;
    if (regiaoId)   filterParam += `&regiao_id=${encodeURIComponent(regiaoId)}`;
    if (cobradorId) filterParam += `&cobrador_id=${encodeURIComponent(cobradorId)}`;

    const [...] = await Promise.all([ ... `${filterParam}` ... ]);

    return {
        vendedores, total, page, limit,
        filtro: { nome, status, gerente_id: gerenteId, regiao_id: regiaoId, cobrador_id: cobradorId },
        gerentes, regioes, cobradores
    };
};
```

Repare no padrão: **cada filtro aparece 3 vezes** (na leitura, no `if` e no `filtro` do return).
Para adicionar um filtro novo, você teria que mexer em 3 lugares.

---

## Passo 1 — Helper de paginação (`getPaging`)

### O problema

Estas 3 linhas são iguais em toda tela com paginação server-side:

```ts
const page   = Number(url.searchParams.get('page')  || '1');
const limit  = Number(url.searchParams.get('limit') || '10');
const offset = (page - 1) * limit;
```

### O que fazer

**1.1 — Em `src/lib/server/api.ts`**, no final do arquivo, crie uma função exportada:

**1.2 - Em `src/lib/server/api.ts`**, no final do arquivo, crie uma função exportada:

- Nome: `getPaging`
- Recebe: `url: URL`
- Devolve: um objeto `{ page: number; limit: number; offset: number }`
- **Não** é `async` (não faz `fetch`, só lê a URL)

Dica: o corpo são as 3 linhas acima + um `return { page, limit, offset }`.

**1.2 — Em `vendedor/+page.server.ts`:**

- Adicione `getPaging` no `import { ... } from '$lib/server/api'`
- Troque as 3 linhas por:

```ts
const { page, limit, offset } = getPaging(url);
```

Isso se chama **desestruturação**: a função devolve um objeto e você "tira" as 3 propriedades
dele para variáveis com o mesmo nome. Como os nomes continuam `page`, `limit` e `offset`,
**o resto do arquivo não precisa mudar**.

<details>
<summary>Ver solução</summary>

```ts
// src/lib/server/api.ts

/** Lê `page` e `limit` da URL e calcula o `offset` para paginação server-side. */
export function getPaging(url: URL): { page: number; limit: number; offset: number } {
    const page   = Number(url.searchParams.get('page')  || '1');
    const limit  = Number(url.searchParams.get('limit') || '10');
    const offset = (page - 1) * limit;
    return { page, limit, offset };
}
```

```ts
// vendedor/+page.server.ts
import { API_BASE, buildHeaders, apiListPaged, apiList, apiDelete, getPaging } from '$lib/server/api';

export const load: PageServerLoad = async ({ cookies, url }) => {
    const { page, limit, offset } = getPaging(url);
    // ... resto igual
```

</details>

### Como testar

1. `npm run dev` e abra **Empresa → Vendedor**.
2. Troque de página e mude "Linhas por página".
3. A URL deve mudar (`?page=2`, `?limit=25`) igual antes.
4. O texto "X–Y de Z" e a paginação devem se comportar igual.

> A tabela vai continuar vazia enquanto o backend responder 405. Teste a paginação
> também em **Gerente**, que tem dados, se quiser já aplicar o helper lá.

---

## Passo 2 — Helper de filtros (`getFilters`)

### O problema

Cada filtro é escrito 3 vezes: leitura, `if` e `filtro` no return.

### A ideia

Uma função que recebe a `url` e a **lista dos nomes dos filtros**, e devolve duas coisas:

| Retorno | Exemplo | Usado em |
|---|---|---|
| `query` | `"&nome=joao&status=A"` | colar no final da URL do `grid-list` |
| `filtro` | `{ nome: 'joao', status: 'A', gerente_id: '', ... }` | devolver no `return` para a tela |

Para isso funcionar, **o nome do filtro na URL tem que ser igual ao nome que o backend espera
e igual ao que a tela lê em `data.filtro`**. No Vendedor isso já acontece:
`nome`, `status`, `gerente_id`, `regiao_id`, `cobrador_id`.

### O que fazer

**2.1 — Em `src/lib/server/api.ts`**, crie:

- Nome: `getFilters`
- Recebe: `url: URL` e `keys: string[]`
- Devolve: `{ query: string; filtro: Record<string, string> }`

Lógica (em português):

```
filtro = objeto vazio
query  = texto vazio
para cada key na lista keys:
    value = valor da key na URL (ou '' se não tiver)
    guarda value em filtro[key]
    se value não for vazio:
        adiciona "&key=value" na query (com encodeURIComponent no value)
devolve { query, filtro }
```

Dicas:
- `Record<string, string>` é o tipo de "objeto com chaves texto e valores texto".
- Use `for (const key of keys) { ... }`.
- Não esqueça do `encodeURIComponent(value)`. Sem ele, um nome com espaço ou `&` quebra a URL.

**2.2 — Em `vendedor/+page.server.ts`:**

- Adicione `getFilters` no import.
- Apague as 5 leituras e os 5 `if`.
- No lugar, uma linha:

```ts
const { query, filtro } = getFilters(url, ['nome', 'status', 'gerente_id', 'regiao_id', 'cobrador_id']);
```

- Na URL do `grid-list`, troque `${filterParam}` por `${query}`.
- No `return`, troque o objeto `filtro: { nome, status, ... }` inteiro por apenas `filtro`.

<details>
<summary>Ver solução</summary>

```ts
// src/lib/server/api.ts

/**
 * Lê os filtros `keys` da URL.
 * `query`  → "&chave=valor" só dos preenchidos, para colar no grid-list.
 * `filtro` → todos os valores (vazios inclusive), para devolver à tela.
 */
export function getFilters(url: URL, keys: string[]): { query: string; filtro: Record<string, string> } {
    const filtro: Record<string, string> = {};
    let query = '';
    for (const key of keys) {
        const value = url.searchParams.get(key) || '';
        filtro[key] = value;
        if (value) query += `&${key}=${encodeURIComponent(value)}`;
    }
    return { query, filtro };
}
```

```ts
// vendedor/+page.server.ts
export const load: PageServerLoad = async ({ cookies, url }) => {
    const { page, limit, offset } = getPaging(url);
    const { query, filtro }       = getFilters(url, ['nome', 'status', 'gerente_id', 'regiao_id', 'cobrador_id']);

    const [{ data: vendedores, total }, gerentes, regioes, cobradores] = await Promise.all([
        apiListPaged(cookies, `Vendedor/grid-list?page=${page}&offset=${offset}&limit=${limit}&order=nome%20asc${query}`),
        apiList(cookies, 'Gerente/grid-list?page=1&offset=0&limit=999&order=nome%20asc'),
        apiList(cookies, 'Regiao/grid-list?page=1&offset=0&limit=999&order=descricao%20asc'),
        apiList(cookies, 'Cobrador/grid-list?page=1&offset=0&limit=999&order=nome%20asc')
    ]);

    return { vendedores, total, page, limit, filtro, gerentes, regioes, cobradores };
};
```

</details>

### Como testar

1. Abra o filtro (🔍) do Vendedor, preencha Nome e Status, clique em Aplicar.
2. A URL deve ficar com `?page=1&nome=...&status=A`.
3. Reabra o filtro: os campos devem **continuar preenchidos** (isso prova que o `filtro` voltou certo para a tela).
4. Clique em Limpar: os campos zeram e a URL perde os parâmetros.

> **Atenção:** se os campos do filtro voltarem vazios depois de aplicar, provavelmente
> o nome de alguma key não bate com o que a tela lê em `data.filtro.xxx`
> (ver `vendedor/+page.svelte`, linhas 30–41).

---

## Passo 3 — Trocar o `save` manual pelo `apiSave` ⏳

> **Só fazer depois que o backend responder** (as rotas de Vendedor hoje dão 405).

### O problema

O `save` atual faz o `fetch` na mão para `POST /Vendedor/save` (padrão **legado**) e
repete o que o `apiSave` já faz: headers, tratamento de 401/403, `JSON.parse`, `catch`.

### Antes de escrever código: olhe o Postman

Na coleção nova, abra **Empresa → Vendedor → Create** e **Update** e anote:

1. **Método e URL**: é `POST /Vendedor` e `PUT /Vendedor/{id}`?
2. **Body**: é um objeto "plano" ou aninhado?

```jsonc
// Plano (REST) → serve no apiSave
{ "nome": "João", "gerente_id": 3, "comissao": 15 }

// Aninhado (legado) → NÃO serve no apiSave direto
{ "acesso_id": 3030, "action": "save", "data": [{ "act": "insert", "main": {...}, "finance": {...} }] }
```

### Cenário A — Body plano (REST)

Fica igual ao Gerente (`empresa/gerente/+page.server.ts`):

1. Leia o `raw` do `formData` e faça `JSON.parse`.
2. Faça os ajustes necessários no payload (ex: campos de select vazios → `null`, como o Gerente faz com `conta_id`).
3. `return apiSave(cookies, 'Vendedor', 'vendedor_id', payload, 'um vendedor');`
4. Remova `API_BASE` e `buildHeaders` do import (não vão mais ser usados).
5. **No front (`ModalEdit.svelte` do Vendedor):** confira se o objeto enviado no `onSave` está no formato plano que o Postman mostra. Hoje ele monta o formato aninhado (`main`, `finance`…), então provavelmente precisará ser ajustado.

> Lembre das **escalas** (ver README): `comissao_gerente`, `comissao_cobrador` e valores
> financeiros do Vendedor ficam ×100 no banco.

### Cenário B — Body continua aninhado (legado)

Não dá para usar `apiSave`. Nesse caso, o ideal é criar um helper novo no `api.ts`
(ex: `apiSaveLegacy`) que também serviria para **Modalidade** e **Loterias**, que hoje
também fazem o `fetch` na mão. Converse comigo antes de fazer esse, porque o formato
precisa ser comparado entre as três telas.

### Melhoria extra (opcional, vale para todas as telas)

Hoje, se o backend responder `{ "success": false }`, a tela mostra
**"Vendedor salvo com sucesso"** mesmo assim, porque o `handleSave` em
`vendedor/+page.svelte` só trata `type === 'failure'`. Quando fizer o passo 3,
vale checar também o `success` do retorno.

---

## Resultado esperado (depois dos passos 1 e 2)

O `load` cai de ~30 linhas para ~12, e adicionar um filtro novo passa a ser
**só acrescentar o nome na lista** do `getFilters`.

## Próximos passos depois do Vendedor

Telas com paginação server-side (onde `getPaging` se aplica):

- [x] `empresa/vendedor`
- [x] `empresa/gerente`
- [x] `empresa/cobrador` — o `Math.max(1, ...)` que só ele tinha foi movido para dentro do `getPaging`

> Operadoras, SIM Card, Equipamentos e Usuários **não** entram aqui: elas buscam
> tudo com `limit=999` e paginam no navegador (client-side), então não leem
> `page`/`limit` da URL no servidor.

Faça uma de cada vez e teste antes de ir para a próxima.
