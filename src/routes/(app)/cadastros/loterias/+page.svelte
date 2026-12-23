<script lang="ts">
  import { invalidateAll } from '$app/navigation';
  import TriangleAlert from 'lucide-svelte/icons/triangle-alert';
  import Edit from 'lucide-svelte/icons/edit';
  import RefreshCw from 'lucide-svelte/icons/refresh-cw';
  import ModalEdit     from './ModalEdit.svelte';
  import ConfirmDelete from '$lib/components/ConfirmDelete.svelte';
  import TableSpinner  from '$lib/components/TableSpinner.svelte';
  import { showToast } from '$lib/stores/toast';

  let { data } = $props();

  let loterias    = $derived(data.loterias    ?? []);
  let tiposAposta = $derived(data.tiposAposta ?? []);

  let loading      = $state(false);
  let editTarget   = $state<any | null>(null);
  let isEditOpen   = $state(false);
  let deleteTarget = $state<any | null>(null);
  let permError    = $state('');

  function openEdit(item: any) { editTarget = { ...item }; isEditOpen = true; }

  async function handleSave(payload: any) {
    loading = true; permError = '';
    try {
      const fd = new FormData();
      fd.append('data', JSON.stringify(payload));
      const res  = await fetch('?/save', { method: 'POST', body: fd });
      const json = await res.json().catch(() => null);
      if (!res.ok || json?.type === 'failure' || json?.type === 'error') {
        const msg = json?.data?.message ?? json?.message ?? `HTTP ${res.status}`;
        if (res.status === 403 || res.status === 401 || json?.status === 403 || json?.status === 401) {
          showToast('Você não tem permissão para criar ou editar esta loteria.', 'warning');
          isEditOpen = false;
        } else {
          showToast(`Erro ao salvar: ${msg}`, 'error');
        }
        loading = false; return;
      }
      showToast('Loteria salva com sucesso.', 'success');
      isEditOpen = false;
      invalidateAll();
    } catch (err: any) {
      showToast(`Erro de conexão: ${err?.message ?? 'desconhecido'}`, 'error');
    }
    loading = false;
  }

  async function handleDelete(item: any) {
    loading = true; permError = '';
    try {
      const fd = new FormData();
      fd.append('data', JSON.stringify(item));
      const res  = await fetch('?/delete', { method: 'POST', body: fd });
      const json = await res.json().catch(() => null);
      if (!res.ok || json?.type === 'failure' || json?.type === 'error') {
        const msg = json?.data?.message ?? json?.message ?? `HTTP ${res.status}`;
        if (res.status === 403 || res.status === 401 || json?.status === 403 || json?.status === 401) {
          showToast('Você não tem permissão para excluir esta loteria.', 'warning');
        } else {
          showToast(`Erro ao excluir: ${msg}`, 'error');
        }
        loading = false; return;
      }
      showToast('Loteria excluída com sucesso.', 'success');
      isEditOpen = false;
      invalidateAll();
    } catch (err: any) {
      showToast(`Erro de conexão: ${err?.message ?? 'desconhecido'}`, 'error');
    }
    loading = false;
  }

  async function refresh() {
    loading = true;
    await invalidateAll();
    loading = false;
  }

  const DIAS  = ['DOM','SEG','TER','QUA','QUI','SEX','SAB'];
  const KEYS  = ['dia_01','dia_02','dia_03','dia_04','dia_05','dia_06','dia_07'];

  const currFmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

  function horaDisplay(h: string) { return h ? h.substring(0, 5) : '--:--'; }
</script>

<div class="bg-white dark:bg-gray-800 shadow-md border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden w-full max-w-5xl mx-auto flex flex-col">

  <div class="bg-gray-50/30 dark:bg-gray-700/30 px-4 sm:px-6 py-4 flex items-center justify-between select-none shrink-0">
    <span class="text-base font-semibold text-gray-800 dark:text-gray-200">Loterias</span>
    <button onclick={refresh}
      class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer"
      title="Atualizar">
      <RefreshCw size={16} />
    </button>
  </div>

  <div class="h-0.5 w-full shrink-0 {loading ? 'bg-blue-50 overflow-hidden relative' : 'bg-transparent'}">
    {#if loading}<div class="h-full bg-blue-600 w-1/3 rounded absolute animate-loading"></div>{/if}
  </div>

  {#if permError}
    <p class="px-5 py-1.5 text-[11px] text-red-500 flex items-center gap-1.5 shrink-0">
      <TriangleAlert size={11} class="shrink-0" /> {permError}
    </p>
  {/if}

  <div class="flex-1 overflow-y-auto min-h-0 p-5 relative">
    {#if loading}<TableSpinner />{/if}

    {#if loterias.length === 0}
      <p class="py-12 text-center text-gray-400 text-sm">Nenhuma loteria encontrada.</p>
    {:else}
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {#each loterias as lot (lot.loteria_id)}
          <div class="border border-gray-200 dark:border-gray-700 rounded-lg p-3 bg-white dark:bg-gray-800/50 hover:shadow-md transition-shadow">

            <div class="flex items-center justify-between mb-2">
              <span class="font-semibold text-gray-800 dark:text-gray-100 text-sm truncate pr-2">{lot.descricao}</span>
              <button onclick={() => openEdit(lot)}
                class="shrink-0 p-1.5 text-gray-400 hover:text-blue-600 cursor-pointer rounded">
                <Edit size={15} />
              </button>
            </div>

            <div class="flex justify-between text-xs mb-2.5">
              <div>
                <div class="text-gray-400 mb-0.5">Hora Limite</div>
                <div class="text-gray-700 dark:text-gray-300 font-mono tabular-nums">{horaDisplay(lot.hora_limite)}</div>
              </div>
              <div class="text-right">
                <div class="text-gray-400 mb-0.5">Prêmio Máx.</div>
                <div class="text-gray-700 dark:text-gray-300 tabular-nums">{currFmt.format(Number(lot.premio_maximo) || 0)}</div>
              </div>
            </div>

            <div class="border-t border-gray-100 dark:border-gray-700 mb-2.5"></div>

            <div class="flex justify-between">
              {#each KEYS as key, i}
                <div class="flex flex-col items-center gap-0.5">
                  <span class="text-[9px] text-gray-400">{DIAS[i]}</span>
                  <span class="text-[11px] font-bold leading-none {lot[key] === 1 ? 'text-green-500' : 'text-red-400'}">
                    {lot[key] === 1 ? '✓' : '✕'}
                  </span>
                </div>
              {/each}
            </div>

          </div>
        {/each}
      </div>
    {/if}
  </div>

</div>

{#if isEditOpen}
  <ModalEdit
    loteria={editTarget}
    {tiposAposta}
    onSave={handleSave}
    onDelete={async (item) => {
     isEditOpen = false;
    deleteTarget = item;}}
    onClose={() => isEditOpen = false}
  />
{/if}

{#if deleteTarget}
  <ConfirmDelete
    message={`Excluir a loteria "${deleteTarget.descricao}"?`}
    onConfirm={() => { handleDelete(deleteTarget); deleteTarget = null; }}
    onCancel={() => deleteTarget = null}
  />
{/if}

<style>
  @keyframes loading { 0% { left: -33%; } 100% { left: 100%; } }
  .animate-loading { animation: loading 1.5s infinite linear; }
</style>
