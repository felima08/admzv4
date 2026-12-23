<script lang="ts">
  import { invalidateAll } from '$app/navigation';
  import Edit      from 'lucide-svelte/icons/edit';
  import RefreshCw from 'lucide-svelte/icons/refresh-cw';
  import { TableBodyCell } from 'flowbite-svelte';
  import ListContainer from '$lib/components/ListContainer.svelte';
  import Pagination    from '$lib/components/ui/Pagination/Pagination.svelte';
  import GenericSelect from '$lib/components/ui/GenericSelect/GenericSelect.svelte';
  import ModalEdit from './ModalEdit.svelte';
  import { showToast } from '$lib/stores/toast';

  let { data } = $props();

  let loading    = $state(false);
  let editTarget = $state<any | null>(null);
  let isEditOpen = $state(false);

  let sortField = $state('');
  let sortDir   = $state<'asc' | 'desc'>('asc');

  let currentPage   = $state(1);
  let itemsPerPage  = $state(15);
  const pageSizeOptions = [15, 25, 50];

  let sorted = $derived.by(() => {
    const arr = data.modalidades ?? [];
    if (!sortField) return arr;
    return [...arr].sort((a, b) => {
      const av = String(a[sortField] ?? '').toLowerCase();
      const bv = String(b[sortField] ?? '').toLowerCase();
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  });

  let totalRecords = $derived(sorted.length);
  let totalPages   = $derived(Math.ceil(totalRecords / itemsPerPage));
  let modalidades  = $derived(sorted.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage));

  function handlePageChange(newPage: number) { currentPage = newPage; }
  function handleLimitChange() { currentPage = 1; }

  function openEdit(item: any) { editTarget = { ...item }; isEditOpen = true; }

  async function handleSave(payload: any) {
    loading = true;
    try {
      const fd   = new FormData();
      fd.append('data', JSON.stringify(payload));
      const res  = await fetch('?/save', { method: 'POST', body: fd });
      const json = await res.json().catch(() => null);
      if (json?.type === 'failure') {
        if (json?.status === 403 || json?.status === 401) {
          showToast('Você não tem permissão para editar esta modalidade.', 'warning');
        } else { showToast('Erro ao salvar.', 'error'); }
        loading = false; return;
      }
      showToast('Modalidade salva com sucesso.', 'success');
      isEditOpen = false;
      invalidateAll();
    } catch { showToast('Erro de conexão ao salvar.', 'error'); }
    loading = false;
  }

  async function refresh() {
    loading = true;
    await invalidateAll();
    loading = false;
  }

  function fmt(v: number) {
    return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v ?? 0);
  }
</script>

<div class="bg-white dark:bg-gray-800 shadow-md rounded-xl overflow-hidden w-full max-w-6xl mx-auto flex flex-col h-full">

  <!-- Header -->
  <div class="bg-gray-50/30 dark:bg-gray-700/30 px-4 sm:px-6 py-4 flex items-center justify-between select-none shrink-0">
    <span class="text-base font-semibold text-gray-800 dark:text-gray-200 tracking-wide">Modalidades</span>
    <button onclick={refresh}
      class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer"
      title="Atualizar">
      <RefreshCw size={16} />
    </button>
  </div>

  {#if loading}
    <div class="h-0.5 w-full bg-blue-50 dark:bg-gray-700 overflow-hidden relative z-10 shrink-0">
      <div class="h-full bg-blue-600 w-1/3 rounded absolute animate-infinite-loading"></div>
    </div>
  {/if}


  <!-- Tabela -->
  <div class="overflow-auto flex-1 min-h-0">
    <ListContainer
      data={modalidades}
      columns={[
        { label: 'Modalidade',    key: 'nome' },
        { label: 'Descrição',     key: 'descricao' },
        { label: 'Multiplicador', key: 'multiplicador',    align: 'right' },
        { label: 'Aceite',        key: 'aceite',           align: 'right' },
        { label: 'Aviso',         key: 'aviso',            align: 'right' },
        { label: 'Prêmio Max.',   key: 'premio_maximo',    align: 'right' },
        { label: 'Cot.Descarga',  key: 'cotacao_descarga', align: 'right' },
      ]}
      bind:sortField bind:sortDir
      onRowDblClick={openEdit}
    >
      {#snippet rowCells(m)}
        <TableBodyCell class="p-0 text-center w-10">
          <button onclick={() => openEdit(m)} class="p-2 text-gray-600 hover:text-blue-600 cursor-pointer"><Edit size={17} /></button>
        </TableBodyCell>
        <TableBodyCell class="py-2 px-2 font-medium text-gray-800 dark:text-gray-100 whitespace-nowrap">{m.nome}</TableBodyCell>
        <TableBodyCell class="py-2 px-2 text-gray-600 dark:text-gray-300">{m.descricao}</TableBodyCell>
        <TableBodyCell class="py-2 px-2 text-right tabular-nums text-[13px] text-gray-600 dark:text-gray-400 whitespace-nowrap">{fmt(m.multiplicador)}</TableBodyCell>
        <TableBodyCell class="py-2 px-2 text-right tabular-nums text-[13px] text-gray-600 dark:text-gray-400 whitespace-nowrap">{fmt(m.aceite)}</TableBodyCell>
        <TableBodyCell class="py-2 px-2 text-right tabular-nums text-[13px] text-gray-600 dark:text-gray-400 whitespace-nowrap">{fmt(m.aviso)}</TableBodyCell>
        <TableBodyCell class="py-2 px-2 text-right tabular-nums text-[13px] text-gray-600 dark:text-gray-400 whitespace-nowrap">{fmt(m.premio_maximo)}</TableBodyCell>
        <TableBodyCell class="py-2 px-2 text-right tabular-nums text-[13px] text-gray-600 dark:text-gray-400 whitespace-nowrap">{fmt(m.cotacao_descarga)}</TableBodyCell>
        <TableBodyCell class="w-10"></TableBodyCell>
      {/snippet}
    </ListContainer>
  </div>

  {#if totalRecords > 0}
    <nav class="w-full mt-auto p-4 bg-white border-t border-gray-100 min-h-12.5 shrink-0 rounded-b-xl">
      <div class="w-full flex flex-col md:flex-row justify-between items-center px-2 sm:px-5">
        <div class="flex items-center justify-center md:justify-start gap-2 text-xs text-gray-400 w-full md:w-auto mb-2 md:mb-0">
          <span>Linhas por página:</span>
          <GenericSelect id="page-size-modalidade" label="" compact={true} bind:value={itemsPerPage} options={pageSizeOptions.map(s=>({value:s,label:String(s)}))} valueKey="value" labelKey="label" hidePlaceholder={true} customClass="!w-20" on:change={handleLimitChange} />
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

{#if isEditOpen && editTarget}
  <ModalEdit
    modalidade={editTarget}
    onSave={handleSave}
    onClose={() => isEditOpen = false}
  />
{/if}

<style>
  @keyframes loading { 0% { left: -33%; } 100% { left: 100%; } }
  .animate-infinite-loading { animation: loading 1.5s infinite linear; }

</style>
