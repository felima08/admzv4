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
  import ConfirmDelete from '$lib/components/ConfirmDelete.svelte';
  import Pagination    from '$lib/components/ui/Pagination/Pagination.svelte';
  import GenericSelect from '$lib/components/ui/GenericSelect/GenericSelect.svelte';
  import ListContainer from '$lib/components/ListContainer.svelte';
  import FilterDrawer  from '$lib/components/ui/FilterDrawer/FilterDrawer.svelte';
  import FilterField   from '$lib/components/FilterField.svelte';
  import FilterSelect  from '$lib/components/FilterSelect.svelte';
  import ModalEdit     from './ModalEdit.svelte';

  let { data }: { data: any } = $props();

  let loading      = $state(false);
  let isDrawerOpen = $state(false);
  let editOpen     = $state(false);
  let editTarget:   any | null = $state(null);
  let deleteTarget: any | null = $state(null);
  let permError = $state('');

  let fTerminalId   = $state('');
  let fSerialNumber = $state('');
  let fModeloId     = $state('');
  let fStatus       = $state('');
  let itemsPerPage  = $state(10);
  let currentPage   = $state(1);
  const pageSizeOptions = [10, 20, 50, 100];

  let sortField = $state('');
  let sortDir   = $state<'asc' | 'desc'>('asc');

  let filtered = $derived.by(() => {
    let arr = data.equipamentos ?? [];
    if (fTerminalId)   arr = arr.filter((e: any) => String(e.terminal_id ?? '').includes(fTerminalId.trim()));
    if (fSerialNumber) arr = arr.filter((e: any) => (e.serial_number ?? '').toLowerCase().includes(fSerialNumber.toLowerCase().trim()));
    if (fModeloId)     arr = arr.filter((e: any) => String(e.pos_modelo_id ?? '') === fModeloId);
    if (fStatus)       arr = arr.filter((e: any) => e.status === fStatus);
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

  const totalRecords = $derived(filtered.length);
  const totalPages   = $derived(Math.ceil(totalRecords / itemsPerPage));

  const STATUS_LABELS: Record<string, string> = {
    A: 'Ativo', B: 'Bloqueado', C: 'Cobrador', E: 'Estoque',
    R: 'Roubado', P: 'Preso', M: 'Manutenção'
  };
  const STATUS_COLORS: Record<string, string> = {
    A: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400',
    B: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
    C: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
    E: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
    R: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-400',
    P: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400',
    M: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400'
  };
  const STATUS_OPTIONS = [
    { value: 'A', label: 'Ativo' },
    { value: 'B', label: 'Bloqueado' },
    { value: 'C', label: 'Cobrador' },
    { value: 'E', label: 'Estoque' },
    { value: 'R', label: 'Roubado' },
    { value: 'P', label: 'Preso' },
    { value: 'M', label: 'Manutenção' }
  ];

  function openEdit(item: any | null) { editTarget = item; editOpen = true; }

  function applyFilter() { currentPage = 1; isDrawerOpen = false; }
  function clearFilter()  { fTerminalId = ''; fSerialNumber = ''; fModeloId = ''; fStatus = ''; currentPage = 1; }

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
          showToast('Você não tem permissão para criar ou editar este equipamento.', 'warning');
          editOpen = false;
        } else { showToast('Erro ao salvar.', 'error'); }
        loading = false; return;
      }
      showToast('Equipamento salvo com sucesso.', 'success');
      editOpen = false;
      invalidateAll();
    } catch { showToast('Erro de conexão ao salvar.', 'error'); }
    loading = false;
  }

  async function handleDelete(item: any) {
    loading = true; permError = '';
    try {
      const fd = new FormData();
      fd.append('data', JSON.stringify({ terminal_id: item.terminal_id }));
      const res  = await fetch('?/delete', { method: 'POST', body: fd });
      const json = await res.json().catch(() => null);
      if (json && json.type === 'failure') {
        if (json?.status === 403 || json?.status === 401) {
          showToast('Você não tem permissão para excluir este equipamento.', 'warning');
        } else { showToast('Erro ao excluir.', 'error'); }
        loading = false; return;
      }
      showToast('Equipamento excluído com sucesso.', 'success');
      editOpen = false;
      invalidateAll();
    } catch { showToast('Erro de conexão ao excluir.', 'error'); }
    loading = false;
  }
</script>

<div class="bg-white dark:bg-gray-800 shadow-md border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden relative w-full max-w-6xl mx-auto flex flex-col h-full">
  <div class="bg-gray-50/30 dark:bg-gray-700/30 px-6 py-4 flex items-center justify-between shrink-0">
    <span class="text-base font-semibold text-gray-800 dark:text-gray-200">Equipamentos</span>
    <div class="flex items-center gap-1.5">
      <button onclick={refresh} class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer" title="Atualizar">
        <RefreshCw size={16} />
      </button>
      <button onclick={() => openEdit(null)} class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer" title="Novo Equipamento">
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
        { label: 'N#L',       key: 'terminal_id',  align: 'right' },
        { label: 'N# Série',  key: 'serial_number' },
        { label: 'SimCard 1', key: 'iccid' },
        { label: 'Op. 1',     key: 'operadora_1' },
        { label: 'Estado',    key: 'status',       align: 'center' },
        { label: 'Modelo',    key: 'modelo' },
        { label: 'SimCard 2', key: 'iccid_2' },
        { label: 'Op. 2',     key: 'operadora_2' },
        { label: 'Vendedor',  key: 'nome_vendedor' },
      ]}
      bind:sortField bind:sortDir
      onRowDblClick={openEdit}
    >
      {#snippet rowCells(e)}
        <TableBodyCell class="p-0 text-center w-10">
          <button onclick={() => openEdit(e)} title="Editar" class="p-2 text-gray-600 hover:text-blue-600 cursor-pointer"><Edit size={17} /></button>
        </TableBodyCell>
        <TableBodyCell class="py-3 px-4 w-16 text-right tabular-nums text-[13px] text-gray-600 dark:text-gray-400 whitespace-nowrap">{e.terminal_id}</TableBodyCell>
        <TableBodyCell class="py-3 px-2 font-mono tabular-nums text-[15px] text-gray-600 dark:text-gray-400 whitespace-nowrap">{e.serial_number ?? ''}</TableBodyCell>
        <TableBodyCell class="py-3 px-2 font-mono tabular-nums text-[13px] text-gray-600 dark:text-gray-400 whitespace-nowrap">{e.iccid ?? ''}</TableBodyCell>
        <TableBodyCell class="py-3 px-2 text-gray-500 dark:text-gray-400 whitespace-nowrap">{e.operadora_1 ?? ''}</TableBodyCell>
        <TableBodyCell class="py-3 px-2 text-center whitespace-nowrap">
          {#if e.status}
            <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium {STATUS_COLORS[e.status] ?? 'bg-gray-100 text-gray-600'}">
              {STATUS_LABELS[e.status] ?? e.status}
            </span>
          {/if}
        </TableBodyCell>
        <TableBodyCell class="py-3 px-2 text-gray-500 dark:text-gray-400 whitespace-nowrap">{e.modelo ?? ''}</TableBodyCell>
        <TableBodyCell class="py-3 px-2 font-mono tabular-nums text-[13px] text-gray-600 dark:text-gray-400 whitespace-nowrap">{e.iccid_2 ?? ''}</TableBodyCell>
        <TableBodyCell class="py-3 px-2 text-gray-500 dark:text-gray-400 whitespace-nowrap">{e.operadora_2 ?? ''}</TableBodyCell>
        <TableBodyCell class="py-3 px-2 text-gray-500 dark:text-gray-400 whitespace-nowrap">
          {#if e.vendedor_id && e.vendedor_id !== 0}
            <span class="font-mono tabular-nums text-[13px] text-gray-600 dark:text-gray-400">{e.vendedor_id}</span>
            {e.nome_vendedor ?? ''}
          {/if}
        </TableBodyCell>
        <TableBodyCell class="p-0 text-center w-10">
          <button onclick={() => { if (e.vendedor_id && e.vendedor_id !== 0) { alert('Não é possível excluir um terminal associado a um vendedor!'); return; } deleteTarget = e; }} title="Excluir" class="p-2 text-red-500 hover:text-red-700 cursor-pointer"><Trash2 size={17} /></button>
        </TableBodyCell>
      {/snippet}
    </ListContainer>
  </div>

  {#if totalRecords > 0}
    <nav class="w-full mt-auto p-4 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700/60 min-h-12.5 shrink-0 rounded-b-xl">
      <div class="flex flex-col md:flex-row justify-between items-center gap-2 px-1">
        <div class="flex items-center justify-center md:justify-start gap-2 text-xs text-gray-400 dark:text-gray-500 w-full md:w-auto">
          <span>Linhas por página:</span>
          <GenericSelect id="page-size-equipamentos" label="" compact={true} bind:value={itemsPerPage} options={pageSizeOptions.map(s=>({value:s,label:String(s)}))} valueKey="value" labelKey="label" hidePlaceholder={true} customClass="!w-20" on:change={()=>{currentPage=1;}} />
          <span>
            {Math.min((currentPage - 1) * itemsPerPage + 1, totalRecords)}–{Math.min(currentPage * itemsPerPage, totalRecords)} de {totalRecords}
          </span>
        </div>
        <div class="flex justify-center w-full md:w-auto overflow-x-auto text-xs">
          <Pagination {currentPage} {totalPages} onPageChange={(p) => currentPage = p} />
        </div>
      </div>
    </nav>
  {/if}

  <FilterDrawer
    title="Filtro de Equipamentos"
    bind:isVisible={isDrawerOpen}
    isProcessing={loading}
    onApply={applyFilter}
    onClear={clearFilter}
  >
  <div class="space-y-4">
    <FilterField label="N# Lógico" bind:value={fTerminalId}   inputmode="numeric" />
    <FilterField label="N# Série"  bind:value={fSerialNumber} />
    <FilterSelect
      label="Modelo"
      bind:value={fModeloId}
      allLabel="Todos"
      options={data.modelos.map((m: any) => ({ value: String(m.pos_modelo_id), label: m.descricao }))}
    />
    <FilterSelect
      label="Estado"
      bind:value={fStatus}
      allLabel="Todos"
      options={STATUS_OPTIONS}
    />
  </div>
</FilterDrawer>

</div>

{#if editOpen}
  <ModalEdit
    equipamento={editTarget}
    modelos={data.modelos}
    simcards={data.simcards}
    onSave={handleSave}
    onDelete={async (item) => { if (item.vendedor_id && item.vendedor_id !== 0) { alert('Não é possível excluir um terminal associado a um vendedor!'); return; } editOpen = false; deleteTarget = item; }}
    onClose={() => editOpen = false}
  />
{/if}

{#if deleteTarget}
  <ConfirmDelete
    message={`Excluir Equipamento #${deleteTarget.terminal_id} (${deleteTarget.serial_number})?`}
    onConfirm={() => { handleDelete(deleteTarget); deleteTarget = null; }}
    onCancel={() => deleteTarget = null}
  />
{/if}

