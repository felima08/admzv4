<script lang="ts">
  import { invalidateAll } from '$app/navigation';
  import RefreshCw from 'lucide-svelte/icons/refresh-cw';
  import Plus from 'lucide-svelte/icons/plus';
  import Edit from 'lucide-svelte/icons/edit';
  import Trash2 from 'lucide-svelte/icons/trash-2';
  import Receipt from 'lucide-svelte/icons/receipt';
  import Eye from 'lucide-svelte/icons/eye';
  import TriangleAlert from 'lucide-svelte/icons/triangle-alert';
  import { showToast } from '$lib/stores/toast';
  import ModalEdit     from './ModalEdit.svelte';
  import ModalLoterias from './ModalLoterias.svelte';
  import TableSpinner  from '$lib/components/TableSpinner.svelte';
  import ModalCotacoes from './ModalCotacoes.svelte';
  import ConfirmDelete from '$lib/components/ConfirmDelete.svelte';

  let { data } = $props();

  let regioes = $derived(data.regioes ?? []);
  let loading = $state(false);

  let editTarget     = $state<any | null>(null);
  let isEditOpen     = $state(false);
  let loteriasTarget = $state<any | null>(null);
  let cotacoesTarget = $state<any | null>(null);
  let deleteTarget   = $state<any | null>(null);
  let permError      = $state('');

  function openCreate() { editTarget = null; isEditOpen = true; }
  function openEdit(item: any) { editTarget = { ...item }; isEditOpen = true; }

  function openLoterias(item: any) { loteriasTarget = item; }
  function openCotacoes(item: any) { cotacoesTarget = item; }

  async function handleSave(payload: any) {
    loading = true; permError = '';
    try {
      const fd = new FormData();
      fd.append('data', JSON.stringify(payload));
      const res  = await fetch('?/save', { method: 'POST', body: fd });
      const json = await res.json().catch(() => null);
      if (!res.ok || json?.type === 'failure' || json?.type === 'error') {
        if (res.status === 403 || res.status === 401 || json?.status === 403 || json?.status === 401) {
          showToast('Você não tem permissão para criar ou editar esta região.', 'warning');
          isEditOpen = false;
        } else { showToast('Erro ao salvar.', 'error'); }
        loading = false; return;
      }
      showToast('Região salva com sucesso.', 'success');
      isEditOpen = false;
      invalidateAll();
    } catch { showToast('Erro de conexão ao salvar.', 'error'); }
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
        if (res.status === 403 || res.status === 401 || json?.status === 403 || json?.status === 401) {
          showToast('Você não tem permissão para excluir esta região.', 'warning');
        } else { showToast('Erro ao excluir.', 'error'); }
        loading = false; return;
      }
      showToast('Região excluída com sucesso.', 'success');
      isEditOpen = false;
      invalidateAll();
    } catch { showToast('Erro de conexão ao excluir.', 'error'); }
    loading = false;
  }

  async function refresh() {
    loading = true;
    await invalidateAll();
    loading = false;
  }
</script>

<div class="bg-white dark:bg-gray-800 shadow-md border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden w-full max-w-5xl mx-auto flex flex-col">

  <!-- Header -->
  <div class="bg-gray-50/30 dark:bg-gray-700/30 px-4 sm:px-6 py-4 flex items-center justify-between select-none shrink-0">
    <span class="text-base font-semibold text-gray-800 dark:text-gray-200 tracking-wide">Regiões</span>
    <div class="flex items-center gap-1.5">
      <button onclick={refresh}
        class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer"
        title="Atualizar">
        <RefreshCw size={16} />
      </button>
      <button onclick={openCreate}
        class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer"
        title="Nova região">
        <Plus size={16} />
      </button>
    </div>
  </div>

  {#if loading}
    <div class="h-0.5 w-full bg-blue-50 dark:bg-gray-700 overflow-hidden relative shrink-0">
      <div class="h-full bg-blue-600 w-1/3 rounded absolute animate-loading"></div>
    </div>
  {/if}

  {#if permError}
    <p class="px-5 py-1.5 text-[11px] text-red-500 dark:text-red-400 flex items-center gap-1.5 shrink-0">
      <TriangleAlert size={11} class="shrink-0" /> {permError}
    </p>
  {/if}

  <!-- Cards -->
  <div class="p-5 relative">
    {#if regioes.length === 0}
      <p class="py-12 text-center text-gray-400 text-sm">Nenhuma região encontrada.</p>
    {:else}
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {#each regioes as r}
          <div class="border border-gray-300 dark:border-gray-600 rounded-lg pt-5 pb-3 px-3 bg-white dark:bg-gray-800/50 hover:shadow-md transition-shadow flex flex-col gap-2">

            <!-- Nome + ações -->
            <div class="flex items-start justify-between gap-1 min-h-[2rem]">
              <span class="font-medium text-gray-700 dark:text-gray-200 text-sm leading-tight break-words min-w-0">{r.descricao}</span>
              <div class="flex items-center gap-0.5 shrink-0 mt-0.5">
                <button onclick={() => openEdit(r)}
                  class="p-2 text-gray-600 hover:text-blue-600 cursor-pointer"
                  title="Editar">
                  <Edit size={17} />
                </button>
                <button onclick={() => deleteTarget = r}
                  class="p-1 text-red-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer transition-colors rounded"
                  title="Excluir">
                  <Trash2 size={17} />
                </button>
              </div>
            </div>

            <!-- Botões de sub-modal -->
            <div class="flex flex-col gap-1.5 mt-1">
              <button onclick={() => openLoterias(r)}
                class="w-full px-3 py-1.5 bg-gray-800 hover:bg-gray-900 dark:bg-gray-700 dark:hover:bg-gray-600 text-white text-xs font-medium rounded flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
                <Receipt size={13} /> Loterias
              </button>
              <button onclick={() => openCotacoes(r)}
                class="w-full px-3 py-1.5 bg-gray-800 hover:bg-gray-900 dark:bg-gray-700 dark:hover:bg-gray-600 text-white text-xs font-medium rounded flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
                <Eye size={13} /> Cotações
              </button>
            </div>

          </div>
        {/each}
      </div>
    {/if}
  </div>

</div>

{#if isEditOpen}
  <ModalEdit
    regiao={editTarget}
    onSave={handleSave}
    onDelete={async (item) => {
     isEditOpen = false;
    deleteTarget = item;}}
    onClose={() => isEditOpen = false}
  />
{/if}

{#if deleteTarget}
  <ConfirmDelete
    message={`Excluir a região "${deleteTarget.descricao}"?`}
    onConfirm={() => { handleDelete(deleteTarget); deleteTarget = null; }}
    onCancel={() => deleteTarget = null}
  />
{/if}

{#if loteriasTarget}
  <ModalLoterias
    regiao_id={loteriasTarget.regiao_id}
    regiaoNome={loteriasTarget.descricao}
    onClose={() => loteriasTarget = null}
  />
{/if}

{#if cotacoesTarget}
  <ModalCotacoes
    regiao_id={cotacoesTarget.regiao_id}
    regiaoNome={cotacoesTarget.descricao}
    onClose={() => cotacoesTarget = null}
  />
{/if}

<style>
  @keyframes loading { 0% { left: -33%; } 100% { left: 100%; } }
  .animate-loading { animation: loading 1.5s infinite linear; }
</style>
