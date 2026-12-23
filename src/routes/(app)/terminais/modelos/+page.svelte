<script lang="ts">
  import { invalidateAll } from '$app/navigation';
  import RefreshCw     from 'lucide-svelte/icons/refresh-cw';
  import Plus          from 'lucide-svelte/icons/plus';
  import Search        from 'lucide-svelte/icons/search';
  import Edit          from 'lucide-svelte/icons/edit';
  import Trash2        from 'lucide-svelte/icons/trash-2';
  import TriangleAlert from 'lucide-svelte/icons/triangle-alert';
  import { TableBodyCell } from 'flowbite-svelte';
  import { showToast } from '$lib/stores/toast';
  import Pagination    from '$lib/components/ui/Pagination/Pagination.svelte';
  import GenericSelect from '$lib/components/ui/GenericSelect/GenericSelect.svelte';
  import ListContainer from '$lib/components/ListContainer.svelte';
  import FilterDrawer  from '$lib/components/ui/FilterDrawer/FilterDrawer.svelte';
  import FilterField   from '$lib/components/FilterField.svelte';
  import ModalEdit     from './ModalEdit.svelte';
  import ConfirmDelete from '$lib/components/ConfirmDelete.svelte';
  import TableSpinner  from '$lib/components/TableSpinner.svelte';

  let { data }: { data: any } = $props();

  let loading      = $state(false);
  let isDrawerOpen = $state(false);
  let editOpen     = $state(false);
  let editTarget   = $state<any | null>(null);
  let deleteTarget = $state<any | null>(null);
  let permError    = $state('');
  let currentPage  = $state(1);
  let itemsPerPage = $state(10);
  const pageSizeOptions = [10, 25, 50];

  let filterModelo     = $state('');
  let filterFabricante = $state('');

  let sortField = $state('');
  let sortDir   = $state<'asc' | 'desc'>('asc');

  let filtered = $derived.by(() => {
    let arr = data.modelos ?? [];
    const mod = filterModelo.toLowerCase().trim();
    const fab = filterFabricante.toLowerCase().trim();
    if (mod) arr = arr.filter((m: any) => (m.descricao       ?? '').toLowerCase().includes(mod));
    if (fab) arr = arr.filter((m: any) => (m.nome_fabricante ?? '').toLowerCase().includes(fab));
    return arr;
  });

  let sorted = $derived.by(() => {
    if (!sortField) return filtered;
    return [...filtered].sort((a, b) => {
      const av = String(a[sortField] ?? '').toLowerCase();
      const bv = String(b[sortField] ?? '').toLowerCase();
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  });

  const totalRecords = $derived(filtered.length);
  const totalPages   = $derived(totalRecords > 0 ? Math.ceil(totalRecords / itemsPerPage) : 0);
  const listagem     = $derived(
    sorted.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
  );

  function openEdit(item: any | null) { editTarget = item; editOpen = true; }

  async function refresh() {
    loading = true;
    await invalidateAll();
    loading = false;
  }

  async function handleSave(payload: any) {
    loading = true; permError = '';
    try {
      const fd = new FormData();
      fd.append('data', JSON.stringify(payload));
      const res  = await fetch('?/save', { method: 'POST', body: fd });
      const json = await res.json().catch(() => null);
      if (json && json.type === 'failure') {
        if (json?.status === 403 || json?.status === 401) {
          showToast('Você não tem permissão para criar ou editar este modelo.', 'warning');
          editOpen = false;
        } else { showToast('Erro ao salvar.', 'error'); }
        loading = false; return;
      }
      showToast('Modelo salvo com sucesso.', 'success');
      editOpen = false;
      invalidateAll();
    } catch { showToast('Erro de conexão ao salvar.', 'error'); }
    loading = false;
  }

  async function handleDelete(item: any) {
    loading = true; permError = '';
    try {
      const fd = new FormData();
      fd.append('data', JSON.stringify({ pos_modelo_id: item.pos_modelo_id }));
      const res  = await fetch('?/delete', { method: 'POST', body: fd });
      const json = await res.json().catch(() => null);
      if (json && json.type === 'failure') {
        if (json?.status === 403 || json?.status === 401) {
          showToast('Você não tem permissão para excluir este modelo.', 'warning');
        } else { showToast('Erro ao excluir.', 'error'); }
        loading = false; return;
      }
      showToast('Modelo excluído com sucesso.', 'success');
      editOpen = false;
      invalidateAll();
    } catch { showToast('Erro de conexão ao excluir.', 'error'); }
    loading = false;
  }
</script>

<div class="bg-white dark:bg-gray-800 shadow-md border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden w-full max-w-5xl mx-auto flex flex-col h-full">

  <!-- Cabeçalho -->
  <div class="bg-gray-50/30 dark:bg-gray-700/30 px-6 py-4 flex items-center justify-between shrink-0">
    <span class="text-base font-semibold text-gray-800 dark:text-gray-200">Modelos</span>
    <div class="flex items-center gap-1.5">
      <button onclick={refresh} class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer" title="Atualizar">
        <RefreshCw size={16} />
      </button>
      <button onclick={() => openEdit(null)} class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer" title="Novo Modelo">
        <Plus size={18} />
      </button>
      <button onclick={() => isDrawerOpen = true} class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer" title="Filtrar">
        <Search size={16} />
      </button>
    </div>
  </div>

  <!-- Barra de progresso -->
  {#if loading}
    <div class="h-0.5 w-full bg-blue-50 overflow-hidden relative z-10 shrink-0">
      <div class="h-full bg-blue-600 w-1/3 rounded absolute animate-progress"></div>
    </div>
  {:else}
    <div class="h-0.5 w-full bg-transparent shrink-0"></div>
  {/if}

  {#if permError}
    <p class="px-5 py-1.5 text-[11px] text-red-500 dark:text-red-400 flex items-center gap-1.5 shrink-0">
      <TriangleAlert size={11} class="shrink-0" /> {permError}
    </p>
  {/if}

  <!-- Tabela -->
  <div class="overflow-auto flex-1 min-h-0">
    {#if loading}<TableSpinner />{/if}
    <ListContainer
      data={listagem}
      columns={[
        { label: 'Modelo',     key: 'descricao' },
        { label: 'Fabricante', key: 'nome_fabricante' },
      ]}
      bind:sortField bind:sortDir
      onRowDblClick={openEdit}
    >
      {#snippet rowCells(m)}
        <TableBodyCell class="p-0 text-center w-10">
          <button onclick={() => openEdit(m)} title="Editar" class="p-2 text-gray-600 hover:text-blue-600 cursor-pointer">
            <Edit size={17} />
          </button>
        </TableBodyCell>
        <TableBodyCell class="py-3 px-2 text-gray-700 dark:text-gray-300 whitespace-nowrap">{m.descricao}</TableBodyCell>
        <TableBodyCell class="py-3 px-2 text-gray-500 dark:text-gray-400 whitespace-nowrap">{m.nome_fabricante ?? ''}</TableBodyCell>
        <TableBodyCell class="p-0 text-center w-10">
          <button onclick={() => deleteTarget = m} title="Excluir" class="p-2 text-red-500 hover:text-red-700 cursor-pointer">
            <Trash2 size={17} />
          </button>
        </TableBodyCell>
      {/snippet}
    </ListContainer>
  </div>

  <FilterDrawer
    title="Filtro de Modelos"
    bind:isVisible={isDrawerOpen}
    isProcessing={loading}
    onApply={() => { currentPage = 1; isDrawerOpen = false; }}
    onClear={() => { filterModelo = ''; filterFabricante = ''; currentPage = 1; }}
  >
    <div class="space-y-4">
      <FilterField label="Modelo"     bind:value={filterModelo}     />
      <FilterField label="Fabricante" bind:value={filterFabricante} />
    </div>
  </FilterDrawer>

  <!-- Paginação -->
  {#if totalPages > 0}
    <nav class="p-4 border-t border-gray-100 dark:border-gray-700/60 rounded-b-xl">
      <div class="flex flex-col md:flex-row justify-between items-center gap-2 px-1">

        <div class="flex items-center justify-center md:justify-start gap-2 text-xs text-gray-400 dark:text-gray-500 w-full md:w-auto">
          <span>Linhas por página:</span>
          <GenericSelect id="page-size-modelos" label="" compact={true} bind:value={itemsPerPage} options={pageSizeOptions.map(s=>({value:s,label:String(s)}))} valueKey="value" labelKey="label" hidePlaceholder={true} customClass="!w-20" on:change={()=>{currentPage=1;}} />
          <span>
            {Math.min((currentPage - 1) * itemsPerPage + 1, totalRecords)}–{Math.min(currentPage * itemsPerPage, totalRecords)} de {totalRecords}
          </span>
        </div>

        <div class="flex justify-center w-full md:w-auto text-xs">
          <Pagination
            {currentPage}
            {totalPages}
            onPageChange={(p) => { currentPage = p; }}
          />
        </div>

      </div>
    </nav>
  {/if}

</div>

{#if editOpen}
  <ModalEdit
    modelo={editTarget}
    fabricantes={data.fabricantes}
    onSave={handleSave}
    onDelete={async (item) => { editOpen = false; deleteTarget = item; }}
    onClose={() => editOpen = false}
  />
{/if}

{#if deleteTarget}
  <ConfirmDelete
    message={`Excluir modelo "${deleteTarget.descricao}"?`}
    onConfirm={() => { handleDelete(deleteTarget); deleteTarget = null; }}
    onCancel={() => deleteTarget = null}
  />
{/if}


