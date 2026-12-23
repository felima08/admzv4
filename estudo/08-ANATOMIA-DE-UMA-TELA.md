# 8 — Anatomia de uma tela: Gerente, do começo ao fim

Se você entender **esta** tela, entende todas as outras: elas são variações do mesmo molde.

Arquivos:
- [empresa/gerente/+page.server.ts](../src/routes/(app)/empresa/gerente/+page.server.ts) (servidor)
- [empresa/gerente/+page.svelte](../src/routes/(app)/empresa/gerente/+page.svelte) (tela)
- [empresa/gerente/ModalEdit.svelte](../src/routes/(app)/empresa/gerente/ModalEdit.svelte) (formulário)

Vamos seguir **4 histórias**: abrir a tela, filtrar, salvar e excluir.

---

## História 1 — O usuário abre `/empresa/gerente`

```
Navegador                         Servidor SvelteKit                       Backend devel
   │  GET /empresa/gerente             │                                        │
   │──────────────────────────────────▶│ hooks.server.ts: está logado? sim       │
   │                                   │ (app)/+layout.server.ts: permissões     │
   │                                   │ gerente/+page.server.ts → load()        │
   │                                   │──── GET /Gerente/grid-list ───────────▶│
   │                                   │──── GET /Contas/grid-list ────────────▶│ (em paralelo)
   │                                   │◀─── { data: [...], total: 42 } ────────│
   │◀──────── data = { gerentes, total, page, limit, filtro, contas } ─────────│
   │  +page.svelte desenha a tabela    │                                        │
```

### O `load` (servidor)

```ts
export const load: PageServerLoad = async ({ cookies, url }) => {
    const { page, limit, offset } = getPaging(url);          // ① lê ?page=&limit= da URL
    const nome = url.searchParams.get('nome') || '';          // ② lê o filtro ?nome=

    const [{ data: gerentes, total }, contas] = await Promise.all([   // ③ duas buscas em paralelo
        apiListPaged(cookies, `Gerente/grid-list?page=${page}&offset=${offset}&limit=${limit}&order=nome%20asc${nome ? `&nome=${encodeURIComponent(nome)}` : ''}`),
        apiList(cookies, 'Contas/grid-list?page=1&offset=0&limit=999&order=descricao%20asc')
    ]);

    return { gerentes, total, page, limit, filtro: { nome }, contas };    // ④ vira "data" na tela
};
```

| Passo | Por quê |
|---|---|
| ① `getPaging` | Paginação **server-side**: o backend só manda a página pedida |
| ② filtro da URL | O filtro mora na URL. Recarregar a página (F5) mantém o filtro |
| ③ `Promise.all` | Faz as duas chamadas **ao mesmo tempo**, em vez de uma depois da outra |
| ③ `contas` | Lista para o select "Conta Caixa" do modal |
| ④ `filtro` | Devolve o filtro para a tela preencher os campos do painel |

### A tela (navegador)

```ts
let { data }: { data: any } = $props();                 // recebe o que o load retornou

let sortField = $state('');                              // coluna ordenada
let sortDir   = $state<'asc' | 'desc'>('asc');

let filtered = $derived.by(() => { ... });               // filtra por nome (de novo, no navegador)
let sorted   = $derived.by(() => { ... });               // ordena pela coluna clicada

const totalPages = $derived(Math.max(1, Math.ceil(data.total / Number(data.limit))));
```

E no HTML:

```svelte
<ListContainer data={sorted} columns={[...]} bind:sortField bind:sortDir onRowDblClick={openEdit}>
  {#snippet rowCells(g)}
    <TableBodyCell>...botão editar...</TableBodyCell>
    <TableBodyCell>{g.gerente_id}</TableBodyCell>
    <TableBodyCell>{g.nome}</TableBodyCell>
    <TableBodyCell>{formatTelefone(g.telefone)}</TableBodyCell>
    ...
  {/snippet}
</ListContainer>

<Pagination currentPage={data.page} {totalPages} onPageChange={(p) => navigateTo(p)} />
```

> **Observação:** a ordenação clicando na coluna é feita **só na página atual**, no navegador.
> Ela não pede ao backend outra ordem.

---

## História 2 — O usuário filtra por nome

```
[🔍] abre o FilterDrawer → digita "joao" em FilterField (bind:value={fNome}) → [Aplicar]
```

```ts
async function applyFilter() {
    isDrawerOpen = false;
    await navigateTo(1, { nome: fNome });     // volta para a página 1 com ?nome=joao
}

async function navigateTo(p, extra) {
    loading = true;                                              // mostra a barra de loading
    await goto(buildUrl(p, extra), { invalidateAll: true, ... }); // muda a URL e RODA O LOAD DE NOVO
    loading = false;
}
```

`buildUrl` pega a URL atual, troca `page` e acrescenta ou remove os filtros:
`?page=1&nome=joao`.

Como a URL mudou e o `load` rodou de novo, o `data` muda. E o `$effect` mantém o campo do
filtro sincronizado:

```ts
let fNome = $state(data.filtro.nome);
$effect(() => { fNome = data.filtro.nome; });
```

---

## História 3 — O usuário cria/edita e salva

### 3.1 Abrir o modal

```ts
function openEdit(item) { editTarget = item; editOpen = true; }   // item = null → "Novo"
```

```svelte
{#if editOpen}
  <ModalEdit gerente={editTarget} contas={data.contas} onSave={handleSave} onDelete={...} onClose={...} />
{/if}
```

O modal é criado **do zero** a cada abertura (por causa do `{#if}`). Por isso ele pode copiar
o `gerente` para o formulário uma vez só, ao nascer.

### 3.2 Dentro do modal

```ts
const isEdit = !!gerente?.gerente_id;                               // tem id? é edição
let form = $state({
    gerente_id:    gerente?.gerente_id    ?? null,
    nome:          gerente?.nome          ?? '',
    sobre_liquido: !!(gerente?.sobre_liquido),                      // 0/1 → false/true
    ...
});

async function handleSubmit(e) {
    e.preventDefault();
    const payload = { ...form, sobre_liquido: form.sobre_liquido ? 1 : 0, ... };   // true/false → 1/0
    await onSave(payload);                                          // devolve para a página
}
```

### 3.3 A página envia para o servidor

```ts
async function handleSave(payload) {
    const fd = new FormData();
    fd.append('data', JSON.stringify(payload));                     // empacota tudo num campo "data"
    const res  = await fetch('?/save', { method: 'POST', body: fd });   // chama a action "save"
    const json = await res.json();
    if (json.type === 'failure') { /* toast de erro ou de permissão */ return; }
    showToast('Gerente salvo com sucesso.', 'success');
    editOpen = false;
    invalidateAll();                                                // recarrega a lista
}
```

### 3.4 A action no servidor

```ts
save: async ({ request, cookies }) => {
    const raw = (await request.formData()).get('data');             // desempacota
    if (!raw) return fail(400, { message: 'Dados inválidos.' });
    const payload = JSON.parse(raw as string);
    if (!payload.conta_id) payload.conta_id = null;                 // select vazio vira null
    return apiSave(cookies, 'Gerente', 'gerente_id', payload, 'um gerente');
}
```

`apiSave` vê se tem `gerente_id`: sem id → `POST /Gerente`; com id → `PUT /Gerente/15`.

### O caminho completo do "Salvar"

```
ModalEdit  form ──payload──▶ +page.svelte handleSave
           ──fetch('?/save')──▶ +page.server.ts action save
           ──apiSave──▶ POST/PUT backend
           ◀── JSON ── action ◀── { type: 'success' | 'failure' } ── handleSave
           ──▶ toast + fecha modal + invalidateAll() ──▶ load roda de novo ──▶ tabela atualizada
```

---

## História 4 — O usuário exclui

```
[🗑] → deleteTarget = g → aparece ConfirmDelete "Excluir Gerente X?" → [Confirmar]
     → handleDelete → fetch('?/delete') com { gerente_id }
     → action delete → apiDelete → DELETE /Gerente/15
     → toast + invalidateAll()
```

---

## O que muda nas outras telas

| Tela | Diferença em relação ao Gerente |
|---|---|
| Cobrador | Comissão ÷100 no modal, ×100 na action; filtro por região |
| Vendedor | 5 filtros; modal grande com abas; `save` ainda no formato legado |
| Operadoras, SIM Card, Equipamentos, Fabricantes, Modelos | Paginação **client-side** (`limit=999`) |
| Modalidade | Só edita campos numéricos; `save` legado (`/Modalidade/create`) |
| Loterias | Grid de cards em vez de tabela |
| Região | Dois sub-modais (Loterias e Cotações) que usam `/bff/` |
| SIM Card | Sub-modal de Terminais (usa `/api/`, ver problema no arquivo 6) |
| Software | Só download de arquivo (zip + PDF) |
| Hosts | Somente leitura |
| Usuários | Converte perfil letra ↔ ROLE; senha em MD5; modal de permissões |

## Exercício para fixar

Abra o [cobrador/+page.server.ts](../src/routes/(app)/empresa/cobrador/+page.server.ts) e
encontre, sozinho: (1) onde lê a paginação, (2) quais filtros lê, (3) onde a comissão é
multiplicada por 100, (4) qual função decide entre POST e PUT.

Próximo: [09-SITUACAO-ATUAL-E-PENDENCIAS.md](09-SITUACAO-ATUAL-E-PENDENCIAS.md)
— ou, para treinar "de onde vem isso?", [12-COMO-RASTREAR-UM-DADO.md](12-COMO-RASTREAR-UM-DADO.md)
