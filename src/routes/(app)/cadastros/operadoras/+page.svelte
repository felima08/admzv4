<script lang="ts">
  import { invalidateAll } from '$app/navigation';
  import type { IOperadora } from '$lib/interfaces/operadoras.interface';
  import ModalEdit      from './ModalEdit.svelte';
  import ConfirmDelete  from '$lib/components/ConfirmDelete.svelte';
  import RefreshCw     from 'lucide-svelte/icons/refresh-cw';
  import Plus          from 'lucide-svelte/icons/plus';
  import Search        from 'lucide-svelte/icons/search';
  import Edit          from 'lucide-svelte/icons/edit';
  import Trash2        from 'lucide-svelte/icons/trash-2';
  import TriangleAlert from 'lucide-svelte/icons/triangle-alert';
  import ListContainer from '$lib/components/ListContainer.svelte';
  import FilterDrawer  from '$lib/components/ui/FilterDrawer/FilterDrawer.svelte';
  import FilterField   from '$lib/components/FilterField.svelte';
  import Pagination    from '$lib/components/ui/Pagination/Pagination.svelte';
  import GenericSelect from '$lib/components/ui/GenericSelect/GenericSelect.svelte';
  import { TableBodyCell } from 'flowbite-svelte';
  import { showToast } from '$lib/stores/toast';

  let { data }: { data: any } = $props();

  let loading      = $state(false);
  let isDrawerOpen = $state(false);
  let modalTarget  = $state<IOperadora | null>(null);
  let isModalOpen  = $state(false);
  let deleteTarget = $state<IOperadora | null>(null);
  let permError    = $state('');

  let filterDescricao = $state('');
  let filterApn       = $state('');
  let itemsPerPage    = $state(10);
  let currentPage     = $state(1);
  const pageSizeOptions = [10, 25, 50, 100];

  let sortField = $state('');
  let sortDir   = $state<'asc' | 'desc'>('asc');

  let dadosOriginais = $derived(Array.isArray(data.operadoras) ? data.operadoras : []);
  let erroServidor   = $derived(data.error || null);

  let filtered = $derived.by(() => {
    let arr = dadosOriginais;
    const desc = filterDescricao.toLowerCase().trim();
    const apn  = filterApn.toLowerCase().trim();
    if (desc) arr = arr.filter((o: any) => (o.descricao ?? '').toLowerCase().includes(desc));
    if (apn)  arr = arr.filter((o: any) => (o.apn ?? '').toLowerCase().includes(apn));
    return arr;
  });

  let listagem = $derived.by(() => {
    const base = filtered;
    const sorted = sortField
      ? [...base].sort((a, b) => {
          const av = String(a[sortField] ?? '').toLowerCase();
          const bv = String(b[sortField] ?? '').toLowerCase();
          return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
        })
      : base;
    return sorted.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  });

  let totalRecords = $derived(filtered.length);
  let totalPages   = $derived(Math.ceil(totalRecords / itemsPerPage));

  function handlePageChange(newPage: number) { currentPage = newPage; }
  function handleLimitChange() { currentPage = 1; }

  async function handleSaveRecord(payload: IOperadora) {
    loading = true; permError = '';
    const formData = new FormData();
    formData.append('data', JSON.stringify(payload));

    try {
      const res  = await fetch('?/saveRecord', { method: 'POST', body: formData });
      const json = await res.json().catch(() => null);
      if (json?.type === 'failure') {
        if (json?.status === 403 || json?.status === 401) {
          showToast('Você não tem permissão para criar ou editar esta operadora.', 'warning');
          isModalOpen = false;
        } else {
          showToast('Erro ao salvar.', 'error');
        }
        loading = false; return;
      }
      showToast('Operadora salva com sucesso.', 'success');
      isModalOpen = false;
      invalidateAll();
    } catch { showToast('Erro de conexão ao salvar.', 'error'); }
    loading = false;
  }

  async function handleDeleteRecord(row: IOperadora) {
    loading = true; permError = '';
    try {
      const fd   = new FormData();
      fd.append('operadora_id', String(row.operadora_id));
      const res  = await fetch('?/delete', { method: 'POST', body: fd });
      const json = await res.json().catch(() => null);
      if (json?.type === 'failure') {
        if (json?.status === 403 || json?.status === 401) {
          showToast('Você não tem permissão para excluir esta operadora.', 'warning');
        } else {
          showToast('Erro ao excluir.', 'error');
        }
        loading = false; return;
      }
      showToast('Operadora excluída com sucesso.', 'success');
      isModalOpen = false;
      invalidateAll();
    } catch { showToast('Erro de conexão ao excluir.', 'error'); }
    loading = false;
  }

  function openCreate() { modalTarget = null; isModalOpen = true; }
  function openEdit(row: IOperadora) { modalTarget = { ...row }; isModalOpen = true; }
  function clearSearch() { filterDescricao = ''; filterApn = ''; currentPage = 1; }

  async function refresh() {
    loading = true;
    await invalidateAll();
    loading = false;
  }
</script>

<div class="bg-white dark:bg-gray-800 shadow-md border-r border-gray-300 dark:border-gray-700 rounded-xl overflow-hidden relative pb-0 w-full max-w-5xl mx-auto flex flex-col h-full">
  
  <div class="bg-gray-50/30 dark:bg-gray-700/30 px-4 sm:px-6 py-4 flex items-center justify-between select-none shrink-0">
    <span class="text-base font-semibold text-gray-800 dark:text-gray-200 tracking-wide">Operadoras</span>
    <div class="flex items-center gap-1.5">
      <button onclick={refresh} class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer" title="Atualizar">
        <RefreshCw size={16} />
      </button>
      <button onclick={openCreate} class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer" title="Adicionar Novo">
        <Plus size={18} />
      </button>
      <button onclick={() => isDrawerOpen = true} class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer" title="Pesquisar">
        <Search size={16} />
      </button>
    </div>
  </div>

  {#if loading}
    <div class="h-0.5 w-full bg-blue-50 dark:bg-gray-700 overflow-hidden relative z-10 shrink-0">
      <div class="h-full bg-blue-600 w-1/3 rounded absolute animate-infinite-loading"></div>
    </div>
  {/if}

  {#if erroServidor}
    <div class="m-4 p-4 bg-red-50 border border-red-200 dark:bg-red-900/30 dark:border-red-800 rounded-xl flex items-start gap-3 text-red-800 dark:text-red-400">
      <TriangleAlert class="text-red-500 shrink-0 mt-0.5" size={18} />
      <div>
        <h4 class="font-bold text-sm">Falha ao carregar dados do Backend</h4>
        <p class="text-xs text-red-600 dark:text-red-400 mt-0.5 font-mono">{erroServidor}</p>
      </div>
    </div>
  {/if}

  {#if permError}
    <p class="px-5 py-1.5 text-[11px] text-red-500 dark:text-red-400 flex items-center gap-1.5 shrink-0">
      <TriangleAlert size={11} class="shrink-0" /> {permError}
    </p>
  {/if}

  <div class="overflow-auto flex-1 min-h-0">
  <ListContainer
    data={listagem}
    columns={[
      { label: 'Operadora', key: 'descricao' },
      {label: 'APN', key: 'apn'},
      { label: 'Usuario',       key: 'usuario' },
    
    ]}
    bind:sortField
    bind:sortDir
    onRowDblClick={openEdit}
  >
    {#snippet rowCells(item)}
      <TableBodyCell class="p-0 text-center align-middle w-10">
        <button 
          onclick={() => openEdit(item)} 
          class="p-2 text-gray-800 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400 inline-flex items-center justify-center transition-colors"
        >
          <Edit size={17} class="stroke-[2.5] cursor-pointer" />
        </button>
      </TableBodyCell>

      <TableBodyCell class="py-3 px-2 font-normal text-gray-700 dark:text-gray-300 whitespace-nowrap">
        {item.descricao}
      </TableBodyCell>
      <TableBodyCell class="py-3 px-2 text-gray-500 dark:text-gray-400 font-mono whitespace-nowrap">
        {item.apn || ''}
      </TableBodyCell>
      <TableBodyCell class="py-3 px-2 text-gray-500 dark:text-gray-400 whitespace-nowrap">
        {item.usuario || ''}
      </TableBodyCell>
      <TableBodyCell class="p-0 text-center align-middle w-10">
        <button 
          onclick={() => deleteTarget = item}
          class="p-2 text-red-500 hover:text-red-700 dark:text-red-500 dark:hover:text-red-400 inline-flex items-center justify-center transition-colors"
        >
          <Trash2 size={17} class="fill-current stroke-current cursor-pointer" />
        </button>
      </TableBodyCell>
    {/snippet}
  </ListContainer>
  </div>

  <FilterDrawer
  title="Filtro de Operadoras"
  bind:isVisible={isDrawerOpen}
  isProcessing={loading}
  onApply={() => {
    currentPage = 1;
    isDrawerOpen = false;
  }}
  onClear={clearSearch}
>
    <div class="space-y-4">
      <FilterField label="Operadora" bind:value={filterDescricao} />
      <FilterField label="APN"       bind:value={filterApn} />
    </div>
  </FilterDrawer>

  {#if totalPages > 0}
    <nav class="w-full mt-auto p-4 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700/60 min-h-12.5 shrink-0 rounded-b-xl relative z-10">
      <div class="w-full max-w-full mx-auto flex flex-col md:flex-row justify-between items-center px-2 sm:px-5">
        
        <div class="flex items-center justify-center md:justify-start gap-2 text-xs text-gray-400 dark:text-gray-500 w-full md:w-auto mb-2 md:mb-0">
          <span>Linhas por página:</span>
          <GenericSelect id="page-size-operadoras" label="" compact={true} bind:value={itemsPerPage} options={pageSizeOptions.map(s=>({value:s,label:String(s)}))} valueKey="value" labelKey="label" hidePlaceholder={true} customClass="!w-20" on:change={handleLimitChange} />
          <span>
            {Math.min((currentPage - 1) * itemsPerPage + 1, totalRecords)}–{Math.min(currentPage * itemsPerPage, totalRecords)} de {totalRecords}
          </span>
        </div>

        <div class="flex justify-center w-full md:w-auto overflow-x-auto text-xs">
          <Pagination {currentPage} {totalPages} onPageChange={handlePageChange} />
        </div>
      </div>
    </nav>
  {/if}
</div>

{#if isModalOpen}
  <ModalEdit
    operadora={modalTarget}
    onSave={handleSaveRecord}
    onClose={() => isModalOpen = false}
  />
{/if}

{#if deleteTarget}
  <ConfirmDelete
    message={`Deseja realmente excluir a operadora ${deleteTarget.descricao}?`}
    onConfirm={() => { handleDeleteRecord(deleteTarget!); deleteTarget = null; }}
    onCancel={() => deleteTarget = null}
  />
{/if}

<style>
  @keyframes loading { 0% { left: -33%; } 100% { left: 100%; } }
  .animate-infinite-loading { animation: loading 1.5s infinite linear; }

  :global(.overflow-x-auto) {
    overflow-x: auto !important;
    scrollbar-width: thin;
  }

  :global(table) {
    border-spacing: 0 !important;
    margin-top: 0 !important;
  }
  :global(thead) {
    background-color: transparent !important;
  }
  :global(th) {
    background-color: transparent !important;
    border-bottom-width: 1px !important;
  }
  :global(div.shadow-md) {
    box-shadow: none !important;
  }

</style>