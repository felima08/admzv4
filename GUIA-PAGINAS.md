# Guia — Como criar novas páginas

Este guia mostra o passo a passo para criar uma página de CRUD completa no projeto, com exemplos reais do código já existente.

---

## Estrutura de uma página

Cada rota tem dois arquivos:

```
src/routes/(app)/modulo/entidade/
├── +page.server.ts   ← busca dados da API e processa salvar/deletar (roda no servidor)
└── +page.svelte      ← interface visual (roda no browser)
```

Opcionalmente, se o modal for grande:
```
└── ModalEdit.svelte  ← modal separado (importado no +page.svelte)
```

---

## Parte 1 — `+page.server.ts`

### Caso A: lista simples sem paginação (client-side)

Use quando a lista tem poucos registros (< 500) e não precisa filtrar no backend.

```ts
import type { PageServerLoad } from './$types';
import { fail } from '@sveltejs/kit';
import { apiList, apiSave, apiDelete } from '$lib/server/api';

export const load: PageServerLoad = async ({ cookies }) => {
    const fabricantes = await apiList(cookies, 'Fabricante/grid-list?page=1&offset=0&limit=999&order=descricao%20asc');
    return { fabricantes };
};

export const actions = {
    save: async ({ request, cookies }) => {
        const fd  = await request.formData();
        const raw = fd.get('data');
        if (!raw) return fail(400, { message: 'Dados inválidos.' });
        const payload = JSON.parse(raw as string);
        return apiSave(cookies, 'Fabricante', 'fabricante_id', payload, 'um fabricante');
    },
    delete: async ({ request, cookies }) => {
        const raw = (await request.formData()).get('data');
        if (!raw) return fail(400, { message: 'ID inválido.' });
        const { fabricante_id } = JSON.parse(raw as string);
        return apiDelete(cookies, 'Fabricante', fabricante_id, 'um fabricante');
    }
};
```

**Funções do `$lib/server/api.ts`:**

| Função | O que faz |
|---|---|
| `apiList(cookies, path)` | GET grid-list — retorna `data[]` ou `[]` em erro |
| `apiListPaged(cookies, path)` | GET grid-list — retorna `{ data[], total }` |
| `apiSave(cookies, entidade, idKey, payload, label)` | POST (criar) ou PUT (editar) automático — detecta pelo `idKey` |
| `apiDelete(cookies, entidade, id, label)` | DELETE — retorna fail(403/500) ou JSON |

---

### Caso B: lista com paginação server-side + filtros

Use quando a lista pode ter muitos registros e precisa paginar no backend.

```ts
import type { PageServerLoad } from './$types';
import { fail } from '@sveltejs/kit';
import { apiListPaged, apiList, apiSave, apiDelete } from '$lib/server/api';

export const load: PageServerLoad = async ({ cookies, url }) => {
    // 1. Ler parâmetros da URL
    const page   = Number(url.searchParams.get('page')  || '1');
    const limit  = Number(url.searchParams.get('limit') || '10');
    const offset = (page - 1) * limit;
    const nome   = url.searchParams.get('nome') || '';

    // 2. Montar filtros opcionais
    let filtros = '';
    if (nome) filtros += `&nome=${encodeURIComponent(nome)}`;

    // 3. Buscar dados em paralelo
    const [{ data: itens, total }, regioes] = await Promise.all([
        apiListPaged(cookies, `Entidade/grid-list?page=${page}&offset=${offset}&limit=${limit}&order=nome%20asc${filtros}`),
        apiList(cookies, 'Regiao/grid-list?page=1&offset=0&limit=999&order=descricao%20asc')
    ]);

    return { itens, total, page, limit, filtro: { nome }, regioes };
};

export const actions = {
    save: async ({ request, cookies }) => {
        const fd  = await request.formData();
        const raw = fd.get('data');
        if (!raw) return fail(400, { message: 'Dados inválidos.' });
        const payload = JSON.parse(raw as string);
        // Transformações especiais antes de salvar (ex: campos que precisam ser null):
        if (!payload.regiao_id) payload.regiao_id = null;
        return apiSave(cookies, 'Entidade', 'entidade_id', payload, 'uma entidade');
    },
    delete: async ({ request, cookies }) => {
        const raw = (await request.formData()).get('data');
        if (!raw) return fail(400, { message: 'ID inválido.' });
        const { entidade_id } = JSON.parse(raw as string);
        return apiDelete(cookies, 'Entidade', entidade_id, 'uma entidade');
    }
};
```

---

### Caso C: endpoint legado (não-REST)

Alguns endpoints do backend usam o padrão antigo (`/create`, `/delete`). Nesse caso, não é possível usar `apiSave` — você faz o fetch manual.

```ts
import { API_BASE, buildHeaders } from '$lib/server/api';

// Dentro do action save:
const res = await fetch(`${API_BASE}/Entidade/create`, {
    method: 'POST',
    headers: buildHeaders(cookies),
    body: JSON.stringify({
        acesso_id: 1040,
        action: 'save',
        data: [payload]
    })
});
```

Entidades que usam o padrão legado: **Loterias**, **Modalidade**, **Vendedor**.

---

## Parte 2 — `+page.svelte`

### Estrutura padrão com paginação client-side

```svelte
<script lang="ts">
  import { enhance } from '$app/forms';
  import ListContainer from '$lib/components/ListContainer.svelte';
  import ModalShell    from '$lib/components/ModalShell.svelte';
  import FloatField    from '$lib/components/FloatField.svelte';
  import { showToast } from '$lib/stores/toast';

  let { data, form } = $props();

  // Estado do modal
  let modalOpen   = $state(false);
  let modalLoading = $state(false);
  let itemAtual: any = $state(null);

  // Formulário do modal
  let formData = $state({ nome: '', descricao: '' });

  // Abre o modal para criar ou editar
  function abrirModal(item: any = null) {
    itemAtual = item;
    formData = item
      ? { nome: item.nome, descricao: item.descricao }
      : { nome: '', descricao: '' };
    modalOpen = true;
  }

  // Colunas da tabela
  const columns = [
    { label: 'ID',   key: 'entidade_id', align: 'right' as const },
    { label: 'Nome', key: 'nome' },
  ];
</script>

<!-- Tabela principal -->
<ListContainer
  title="Entidades"
  {columns}
  rows={data.entidades}
  onAdd={() => abrirModal()}
  onEdit={(row) => abrirModal(row)}
  onDelete={(row) => {
    // submit do form de delete (ver snippet abaixo)
  }}
>
  {#snippet cell(col, row)}
    {#if col.key === 'entidade_id'}
      <span class="tabular-nums text-[13px] text-gray-600 font-mono px-4 w-16 block">{row.entidade_id}</span>
    {:else}
      {row[col.key] ?? '—'}
    {/if}
  {/snippet}
</ListContainer>

<!-- Modal de criar/editar -->
{#if modalOpen}
  <ModalShell
    title={itemAtual ? 'Editar Entidade' : 'Nova Entidade'}
    bind:open={modalOpen}
  >
    <form
      method="POST"
      action="?/save"
      use:enhance={() => {
        modalLoading = true;
        return async ({ result, update }) => {
          modalLoading = false;
          if (result.type === 'success') {
            modalOpen = false;
            showToast('Salvo com sucesso.', 'success');
            await update();
          } else {
            showToast(result.data?.message ?? 'Erro ao salvar.', 'error');
          }
        };
      }}
    >
      <input type="hidden" name="data" value={JSON.stringify({
        ...(itemAtual ? { entidade_id: itemAtual.entidade_id } : {}),
        ...formData
      })} />

      <FloatField label="Nome" bind:value={formData.nome} required />
      <FloatField label="Descrição" bind:value={formData.descricao} />

      <div class="flex justify-end gap-3 mt-4">
        <button type="button" onclick={() => modalOpen = false}
          class="px-4 py-1.5 text-sm text-gray-600 border border-gray-300 rounded hover:bg-gray-50">
          Cancelar
        </button>
        <button type="submit" disabled={modalLoading}
          class="px-4 py-1.5 text-sm text-white bg-blue-600 rounded hover:bg-blue-700 disabled:opacity-50">
          {modalLoading ? 'Salvando...' : 'Salvar'}
        </button>
      </div>
    </form>
  </ModalShell>
{/if}
```

---

### Estrutura com paginação server-side

Quando a lista é grande e o backend pagina, a navegação de página precisa atualizar a URL:

```svelte
<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/stores';
  import Pagination from '$lib/components/ui/Pagination/Pagination.svelte';

  let { data } = $props();

  // Troca de página — recarrega o load
  function mudarPagina(novaPagina: number) {
    const params = new URLSearchParams($page.url.searchParams);
    params.set('page', String(novaPagina));
    goto(`?${params}`, { invalidateAll: true, noScroll: true, keepFocus: true });
  }

  // Troca linhas por página
  function mudarLimit(novoLimit: number) {
    const params = new URLSearchParams($page.url.searchParams);
    params.set('limit', String(novoLimit));
    params.set('page', '1');
    goto(`?${params}`, { invalidateAll: true, noScroll: true });
  }
</script>

<!-- No template, depois da tabela: -->
<Pagination
  currentPage={data.page}
  totalItems={data.total}
  itemsPerPage={data.limit}
  onPageChange={mudarPagina}
  onLimitChange={mudarLimit}
/>
```

> **Regra prática:**
> - Lista pequena (< 500 itens): `limit=999` no server + `$derived` para filtrar + `Pagination` client-side
> - Lista grande: `page/offset/limit` na URL + `goto({ invalidateAll: true })` + `Pagination` com callback

---

## Parte 3 — Campos do modal

### FloatField — texto, número, senha

```svelte
<FloatField label="Nome"       bind:value={form.nome}   required />
<FloatField label="Comissão %"  bind:value={form.comissao} type="number" />
<FloatField label="Senha"       bind:value={form.senha}  type="password" />
```

### SelectField — dropdown

```svelte
<SelectField
  label="Região"
  bind:value={form.regiao_id}
  options={data.regioes}
  valueKey="regiao_id"
  labelKey="descricao"
/>
```

### Checkbox dinâmico

```svelte
<label class="flex items-center gap-2 text-sm text-gray-700">
  <input
    type="checkbox"
    checked={Boolean(form.ativo)}
    onchange={(e) => { form.ativo = (e.target as HTMLInputElement).checked ? 1 : 0; }}
  />
  Ativo
</label>
```

> **Regra:** o backend trafega `0/1` para booleanos. Converter para `boolean` ao abrir o modal, e de volta para `0/1` no payload enviado.

---

## Parte 4 — FilterDrawer (painel de filtros)

```svelte
<FilterDrawer bind:open={filterOpen} onApply={aplicarFiltros} onClear={limparFiltros}>
  <FloatField label="Nome" bind:value={filtro.nome} />
  <SelectField label="Status" bind:value={filtro.status} options={statusOpts} valueKey="value" labelKey="label" />
</FilterDrawer>
```

O `FilterDrawer` usa `position: absolute` — deve ser filho de um container com `relative overflow-hidden`.

---

## Parte 5 — Barra de loading

Use a classe global `animate-progress` (definida em `app.css`):

```svelte
{#if loading}
  <div class="h-0.5 w-full bg-blue-50 overflow-hidden relative shrink-0">
    <div class="h-full bg-blue-600 w-1/3 rounded absolute animate-progress"></div>
  </div>
{:else}
  <div class="h-0.5 w-full bg-transparent shrink-0"></div>
{/if}
```

---

## Parte 6 — Toast

```ts
import { showToast } from '$lib/stores/toast';

showToast('Registro salvo.', 'success');
showToast('Erro ao excluir.', 'error');
showToast('Atenção: campo obrigatório.', 'warning');
```

> O toast já exibe a label "SUCESSO" / "ERRO" automaticamente — não repita no texto.

---

## Parte 7 — Checklist ao criar uma nova página

1. Crie a pasta `src/routes/(app)/modulo/entidade/`
2. Crie o `+page.server.ts` com `load` + `actions` (use o padrão A ou B acima)
3. Crie o `+page.svelte` com a listagem e modal
4. Adicione o ícone do subitem em `src/lib/navItems.ts` (import individual de `lucide-svelte/icons/nome`)
5. Teste criar, editar e excluir
6. Marque o item no `CHECKLIST.md`

---

## Referência rápida de ícones (Lucide)

Sempre importe pelo path individual — nunca do barrel:

```ts
// Correto
import Landmark from 'lucide-svelte/icons/landmark';
import DollarSign from 'lucide-svelte/icons/dollar-sign';

// Errado — causa erro de tipo
import { Landmark } from 'lucide-svelte';
```

Navegue em https://lucide.dev para encontrar o nome do ícone, depois converta para kebab-case:
- `ShieldCheck` → `lucide-svelte/icons/shield-check`
- `ArrowUpDown` → `lucide-svelte/icons/arrow-up-down`
