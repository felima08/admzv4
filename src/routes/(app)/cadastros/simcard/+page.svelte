<script lang="ts">
  import { invalidateAll } from '$app/navigation';
  import RefreshCw     from 'lucide-svelte/icons/refresh-cw';
  import Plus          from 'lucide-svelte/icons/plus';
  import Search        from 'lucide-svelte/icons/search';
  import Edit          from 'lucide-svelte/icons/edit';
  import Trash2        from 'lucide-svelte/icons/trash-2';
  import Monitor       from 'lucide-svelte/icons/monitor';
  import TriangleAlert from 'lucide-svelte/icons/triangle-alert';
  import { TableBodyCell } from 'flowbite-svelte';
  import { showToast } from '$lib/stores/toast';
  import ConfirmDelete from '$lib/components/ConfirmDelete.svelte';
  import Pagination    from '$lib/components/ui/Pagination/Pagination.svelte';
  import GenericSelect from '$lib/components/ui/GenericSelect/GenericSelect.svelte';
  import ListContainer from '$lib/components/ListContainer.svelte';
  import FilterDrawer  from '$lib/components/ui/FilterDrawer/FilterDrawer.svelte';
  import FilterField   from '$lib/components/FilterField.svelte';
  import FilterSelect  from '$lib/components/FilterSelect.svelte';
  import ModalEdit      from './ModalEdit.svelte';
  import ModalTerminais from './ModalTerminais.svelte';

  let { data }: { data: any } = $props();

  let loading       = $state(false);
  let isDrawerOpen  = $state(false);
  let editOpen      = $state(false);
  let terminaisOpen = $state(false);

  let editTarget:      any | null = $state(null);
  let terminaisTarget: any | null = $state(null);
  let deleteTarget:    any | null = $state(null);
  let permError = $state('');

  let filterIccid     = $state('');
  let filterOperadora = $state('');
  let itemsPerPage    = $state(10);
  let currentPage     = $state(1);
  const pageSizeOptions = [10, 25, 50, 100];

  let sortField = $state('');
  let sortDir   = $state<'asc' | 'desc'>('asc');

  let filtered = $derived.by(() => {
    let arr = data.simcards ?? [];
    const iccid = filterIccid.toLowerCase().trim();
    const opId  = filterOperadora;
    if (iccid) arr = arr.filter((s: any) => (s.iccid ?? '').toLowerCase().includes(iccid));
    if (opId) {
      const opName = (data.operadoras ?? []).find((o: any) => String(o.operadora_id) === opId)?.descricao ?? '';
      arr = arr.filter((s: any) =>
        String(s.operadora_id ?? '') === opId ||
        (opName && (s.descricao ?? '').trim() === opName.trim())
      );
    }
    return arr;
  });

  let sorted = $derived.by(() => {
    const base = filtered;
    const s = sortField
      ? [...base].sort((a, b) => {
          const av = String(a[sortField] ?? '').toLowerCase();
          const bv = String(b[sortField] ?? '').toLowerCase();
          return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
        })
      : base;
    return s.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  });

  let totalRecords = $derived(filtered.length);
  let totalPages   = $derived(Math.ceil(totalRecords / itemsPerPage));

  function handlePageChange(p: number) { currentPage = p; }
  function handleLimitChange()         { currentPage = 1; }

  function openEdit(item: any | null) { editTarget = item; editOpen = true; }
  function openTerminais(item: any)   { terminaisTarget = item; terminaisOpen = true; }

  function applyFilter() { currentPage = 1; isDrawerOpen = false; }
  function clearFilter()  { filterIccid = ''; filterOperadora = ''; currentPage = 1; }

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
          showToast('Você não tem permissão para criar ou editar este SIM card.', 'warning');
          editOpen = false;
        } else { showToast('Erro ao salvar.', 'error'); }
        loading = false; return;
      }
      showToast('SimCard salvo com sucesso.', 'success');
      editOpen = false;
      invalidateAll();
    } catch { showToast('Erro de conexão ao salvar.', 'error'); }
    loading = false;
  }

  async function handleDelete(item: any) {
    loading = true; permError = '';
    try {
      const fd = new FormData();
      fd.append('data', JSON.stringify({ simcard_id: item.simcard_id }));
      const res  = await fetch('?/delete', { method: 'POST', body: fd });
      const json = await res.json().catch(() => null);
      if (json && json.type === 'failure') {
        if (json?.status === 403 || json?.status === 401) {
          showToast('Você não tem permissão para excluir este SIM card.', 'warning');
        } else { showToast('Erro ao excluir.', 'error'); }
        loading = false; return;
      }
      showToast('SimCard excluído com sucesso.', 'success');
      editOpen = false;
      invalidateAll();
    } catch { showToast('Erro de conexão ao excluir.', 'error'); }
    loading = false;
  }
</script>
 <div class="bg-white dark:bg-gray-800 shadow-md border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden relative w-full max-w-5xl mx-auto flex flex-col h-full">
  <div class="bg-gray-50/30 dark:bg-gray-700/30 px-6 py-4 flex items-center justify-between shrink-0">
    <span class="text-base font-semibold text-gray-800 dark:text-gray-200">SimCards</span>
    <div class="flex items-center gap-1.5">
      <button onclick={refresh} class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer" title="Atualizar">
        <RefreshCw size={16} />
      </button>
      <button onclick={() => openEdit(null)} class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer" title="Novo SimCard">
        <Plus size={18} />
      </button>
      <button onclick={() => isDrawerOpen = true} class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer" title="Filtrar">
        <Search size={16} />
      </button>
    </div>
  </div>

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

  <div class="overflow-auto flex-1 min-h-0">
    <ListContainer
      data={sorted}
      columns={[
        { label: 'ID',        key: 'simcard_id', align: 'right' },
        { label: 'ICCID',     key: 'iccid' },
        { label: 'Operadora', key: 'descricao' },
        { label: 'Terminais', align: 'center' },
      ]}
      bind:sortField bind:sortDir
      onRowDblClick={openEdit}
    >
      {#snippet rowCells(s)}
        <TableBodyCell class="p-0 text-center w-10">
          <button onclick={() => openEdit(s)} title="Editar" class="p-2 text-gray-600 hover:text-blue-600 cursor-pointer"><Edit size={17} /></button>
        </TableBodyCell>
        <TableBodyCell class="py-3 px-4 w-16 text-right tabular-nums text-[15px] text-gray-600 dark:text-gray-400 whitespace-nowrap">{s.simcard_id}</TableBodyCell>
        <TableBodyCell class="py-3 px-2 font-mono tabular-nums text-[15px] text-gray-600 dark:text-gray-400 whitespace-nowrap">{s.iccid}</TableBodyCell>
        <TableBodyCell class="py-3 px-2 text-gray-500 dark:text-gray-400 whitespace-nowrap">{s.descricao ?? ''}</TableBodyCell>
        <TableBodyCell class="p-0 text-center w-10">
          <button onclick={() => openTerminais(s)} title="Ver terminais" class="p-2 text-gray-400 hover:text-green-600 cursor-pointer"><Monitor size={17} /></button>
        </TableBodyCell>
        <TableBodyCell class="p-0 text-center w-10">
          <button onclick={() => deleteTarget = s} title="Excluir" class="p-2 text-red-500 hover:text-red-700 cursor-pointer"><Trash2 size={17} /></button>
        </TableBodyCell>
      {/snippet}
    </ListContainer>
  </div>

  {#if totalRecords > 0}
    <nav class="w-full mt-auto p-4 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700/60 min-h-12.5 shrink-0 rounded-b-xl">
      <div class="flex flex-col md:flex-row justify-between items-center gap-2 px-1">
        <div class="flex items-center justify-center md:justify-start gap-2 text-xs text-gray-400 dark:text-gray-500 w-full md:w-auto">
          <span>Linhas por página:</span>
          <GenericSelect id="page-size-simcard" label="" compact={true} bind:value={itemsPerPage} options={pageSizeOptions.map(s=>({value:s,label:String(s)}))} valueKey="value" labelKey="label" hidePlaceholder={true} customClass="!w-20" on:change={handleLimitChange} />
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

  <FilterDrawer
    title="Filtro de SimCards"
    bind:isVisible={isDrawerOpen}
    isProcessing={loading}
    onApply={applyFilter}
    onClear={clearFilter}
  >
  <div class="space-y-4">
    <FilterField label="ICCID" bind:value={filterIccid} />
    <FilterSelect
      label="Operadora"
      bind:value={filterOperadora}
      allLabel="Todas"
      options={data.operadoras.map((op: any) => ({ value: String(op.operadora_id), label: op.descricao }))}
    />
  </div>
</FilterDrawer>

</div>

{#if editOpen}
  <ModalEdit
    simcard={editTarget}
    operadoras={data.operadoras}
    onSave={handleSave}
    onDelete={async (item) => {
    deleteTarget = item;}}
    onClose={() => editOpen = false}
  />
{/if}


{#if deleteTarget}
  <ConfirmDelete
    message={`Excluir SimCard ${deleteTarget.simcard_id} (${deleteTarget.iccid})?`}
    onConfirm={() => { handleDelete(deleteTarget); deleteTarget = null; }}
    onCancel={() => deleteTarget = null}
  />
{/if}

{#if terminaisOpen && terminaisTarget}
  <ModalTerminais
    simcard_id={terminaisTarget.simcard_id}
    iccid={terminaisTarget.iccid}
    onClose={() => terminaisOpen = false}
  />
{/if}

