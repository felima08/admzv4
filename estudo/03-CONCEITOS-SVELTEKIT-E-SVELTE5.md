# 3 — Conceitos de SvelteKit e Svelte 5 usados no projeto

Este arquivo explica **só o que o projeto usa**, com exemplos tirados do próprio código.

---

## Parte A — SvelteKit (o framework)

### A1. `load`: buscar dados antes da tela aparecer

Função exportada no `+page.server.ts`. Roda **no servidor** quando alguém abre a página.
O que ela **retorna** vira a variável `data` da tela.

```ts
// +page.server.ts  (SERVIDOR)
export const load: PageServerLoad = async ({ cookies, url }) => {
    const gerentes = await apiList(cookies, 'Gerente/grid-list?...');
    return { gerentes };                       // ← isso...
};
```

```svelte
<!-- +page.svelte  (NAVEGADOR) -->
<script lang="ts">
  let { data }: { data: any } = $props();     // ← ...chega aqui como data.gerentes
</script>
```

O `load` recebe um objeto com várias coisas. As que o projeto usa:

| Parâmetro | O que é | Exemplo de uso |
|---|---|---|
| `cookies` | Cookies da requisição | Montar a autenticação para o backend |
| `url` | A URL atual | Ler `?page=2&nome=joao` |
| `locals` | Dados que o `hooks.server.ts` preparou | `locals.user` (usuário logado) |

### A2. `actions`: receber um envio (salvar, excluir)

Também no `+page.server.ts`. São funções com nome que recebem um `POST`.
A tela chama com `fetch('?/nomeDaAction')`.

```ts
export const actions: Actions = {
    save:   async ({ request, cookies }) => { /* criar ou editar */ },
    delete: async ({ request, cookies }) => { /* excluir */ }
};
```

```ts
// na tela
await fetch('?/save', { method: 'POST', body: formData });
```

O `?/save` quer dizer: "POST nesta mesma página, na action chamada `save`".

**O formato da resposta.** Quando chamada por `fetch`, a action devolve um JSON assim:

```json
{ "type": "success", "status": 200, "data": "..." }   // deu certo
{ "type": "failure", "status": 403, "data": "..." }   // a action retornou fail(...)
```

Por isso as telas checam `json.type === 'failure'`. O `fail(403, {...})` do servidor vira
`type: 'failure'` aqui.

> **Este projeto não usa `use:enhance`** (o jeito "oficial" de enviar formulários do
> SvelteKit). Todas as telas fazem `fetch('?/action')` manualmente. Funciona do mesmo jeito,
> e dá mais controle sobre toast e loading.

### A3. Layouts: a moldura das páginas

`+layout.svelte` envolve todas as páginas da pasta dele e das subpastas. O
[src/routes/+layout.svelte](../src/routes/+layout.svelte) desenha o Header, a Sidebar e o Toast,
e no meio coloca a página atual com `{@render children()}`.

```
+layout.svelte  (header + sidebar)
 └── {@render children()}  ← aqui entra o +page.svelte da rota atual
```

`+layout.server.ts` é o `load` do layout: os dados dele também chegam no `data` das páginas
filhas. É assim que toda página sabe quem está logado.

### A4. `hooks.server.ts`: o porteiro

Roda **antes de qualquer página ou endpoint**, em toda requisição. É onde o projeto
verifica se o usuário está logado e trata o logout. Detalhado no arquivo 4.

### A5. Endpoints `+server.ts`: rotas que devolvem dados, não telas

Em vez de uma página, devolvem JSON (ou arquivo). Exportam funções com o nome do método HTTP:

```ts
// src/routes/bff/regiao/loterias/+server.ts
export const GET:  RequestHandler = async ({ url, cookies }) => { ... return json(dados); };
export const POST: RequestHandler = async ({ request, url, cookies }) => { ... };
```

Usados em: `login/+server.ts` (login), `bff/*` (fetch do navegador),
`administracao/usuarios/permissoes/+server.ts` (modal de permissões).

### A6. Navegação: `goto` e `invalidateAll`

| Função | O que faz | Usado em |
|---|---|---|
| `goto('/home')` | Muda de página sem recarregar o navegador | Menu, login |
| `goto('?page=2', { invalidateAll: true })` | Muda a URL **e roda o `load` de novo** | Paginação e filtros |
| `invalidateAll()` | Roda o `load` de novo **sem mudar a URL** | Botão "Atualizar" e depois de salvar |

Sem `invalidateAll: true`, a URL muda mas os dados não são buscados de novo.

### A7. `ssr = false`

O [src/routes/+layout.ts](../src/routes/+layout.ts) tem `export const ssr = false`. Isso quer
dizer: **o HTML das telas é montado no navegador**, não no servidor.

Mas atenção: o `+page.server.ts` **continua rodando no servidor**. O navegador pede os dados
ao servidor (por baixo dos panos) e monta a tela. Ou seja: dados e segurança no servidor,
desenho da tela no navegador.

---

## Parte B — Svelte 5 (os componentes)

O Svelte 5 usa **Runes**: palavras com `$` que dizem ao Svelte como uma variável se comporta.

### B1. `$props()`: o que o componente recebe

```ts
let { gerente, onSave, onClose }: {
    gerente: any | null;
    onSave:  (dados: any) => Promise<void>;
    onClose: () => void;
} = $props();
```

- O que está entre `{ }` antes do `:` são as props recebidas.
- O bloco depois do `:` é o **tipo** de cada uma. `?` = opcional.
- Valor padrão: `title = "Filtros"`.

> **Regra do projeto:** sempre `let {...}: Tipo = $props()`. Nunca `$props<Tipo>()`.
> A forma antiga faz o VS Code mostrar erros falsos (migrado em out/2026).

### B2. `$state`: variável que atualiza a tela

```ts
let loading = $state(false);
loading = true;   // a tela que usa "loading" redesenha sozinha
```

Variável normal (`let x = 1`) **não** atualiza a tela quando muda.

### B3. `$derived`: valor calculado a partir de outros

```ts
const totalPages = $derived(Math.max(1, Math.ceil(data.total / Number(data.limit))));
```

Recalcula sozinho quando `data.total` ou `data.limit` mudam. Para cálculos com várias linhas,
use `$derived.by(() => { ...; return x; })`, como o `filtered` e o `sorted` das telas.

### B4. `$effect`: rodar algo quando um valor muda

```ts
$effect(() => {
    fNome = data.filtro.nome;   // roda de novo sempre que data.filtro.nome mudar
});
```

Usado para manter os campos do filtro sincronizados com a URL, e no dashboard para criar os
gráficos do Chart.js.

### B5. `$bindable` e `bind:`: ligação nos dois sentidos

```svelte
<FloatField label="Nome" bind:value={form.nome} />
```

Quando o usuário digita, `form.nome` muda. Quando `form.nome` muda no código, o campo mostra.
O componente filho precisa declarar a prop com `$bindable`: `value = $bindable('')`.

### B6. Snippets: pedaços de HTML passados como parâmetro

O `ListContainer` não sabe desenhar as células de cada tela. A tela passa um **snippet**:

```svelte
<ListContainer data={sorted} columns={[...]}>
  {#snippet rowCells(g)}
    <TableBodyCell>{g.gerente_id}</TableBodyCell>
    <TableBodyCell>{g.nome}</TableBodyCell>
  {/snippet}
</ListContainer>
```

E o `ListContainer` desenha com `{@render rowCells(item)}` para cada linha.

### B7. Eventos

No Svelte 5 os eventos são props comuns: `onclick={...}`, `onsubmit={...}`.
Não existe mais `on:click|preventDefault`. Faz-se `e.preventDefault()` dentro da função.

### B8. Stores (`writable`): estado global

Para estado que vários componentes compartilham, sem passar por props:

```ts
// src/lib/stores/store.ts
export const isSidebarOpen = writable(false);
```

Em componentes, lê-se com `$` na frente: `{#if $isSidebarOpen}`. Usado para o menu lateral e
para os toasts.

---

## Resumo em uma tabela

| Conceito | Onde fica | Pergunta que ele responde |
|---|---|---|
| `load` | `+page.server.ts` | "Que dados a tela precisa ao abrir?" |
| `actions` | `+page.server.ts` | "O que fazer quando o usuário salvar/excluir?" |
| `+server.ts` | qualquer rota | "Que JSON devolver para um fetch?" |
| `hooks.server.ts` | `src/` | "Essa requisição pode passar?" |
| `+layout.svelte` | qualquer pasta | "Qual moldura envolve essas páginas?" |
| `$props` | componente | "O que este componente recebe?" |
| `$state` | componente | "Que valor muda e redesenha a tela?" |
| `$derived` | componente | "Que valor é calculado a partir de outro?" |
| `$effect` | componente | "O que rodar quando algo mudar?" |

Próximo: [04-AUTENTICACAO-E-SESSAO.md](04-AUTENTICACAO-E-SESSAO.md)
