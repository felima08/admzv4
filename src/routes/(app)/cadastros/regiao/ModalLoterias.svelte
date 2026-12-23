<script lang="ts">
  import Plus  from 'lucide-svelte/icons/plus';
  import Trash2 from 'lucide-svelte/icons/trash-2';
  import Check from 'lucide-svelte/icons/check';
  import Ban   from 'lucide-svelte/icons/ban';
  import ModalShell from '$lib/components/ModalShell.svelte';
  import { showToast } from '$lib/stores/toast';

  let { regiao_id, regiaoNome, onClose }: {
    regiao_id:  number;
    regiaoNome: string;
    onClose:    () => void;
  } = $props();

  let loading     = $state(false);
  let loterias    = $state<any[]>([]);
  let disponiveis = $state<any[]>([]);
  let showAdd     = $state(false);
  let selected    = $state<Set<number>>(new Set());

  let modalTitle = $derived(showAdd ? 'Loterias Não Associadas' : 'Loterias Associadas');

  async function loadAssoc() {
    loading = true;
    try {
      const res  = await fetch(`/bff/regiao/loterias?regiao_id=${regiao_id}&not_assoc=0`);
      const data = await res.json().catch(() => []);
      loterias   = Array.isArray(data) ? data : [];
    } catch {
      showToast('Não foi possível carregar as loterias associadas.', 'error');
    } finally { loading = false; }
  }

  async function loadDisponiveis() {
    loading = true;
    try {
      const res   = await fetch(`/bff/regiao/loterias?regiao_id=${regiao_id}&not_assoc=1`);
      const data  = await res.json().catch(() => []);
      disponiveis = Array.isArray(data) ? data : [];
    } catch {
      showToast('Não foi possível carregar loterias disponíveis.', 'error');
    } finally { loading = false; }
  }

  $effect(() => { loadAssoc(); });

  function openAdd() {
    selected = new Set();
    loadDisponiveis();
    showAdd = true;
  }

  function cancelAdd() { showAdd = false; }

  function toggleSelect(id: number) {
    const s = new Set(selected);
    s.has(id) ? s.delete(id) : s.add(id);
    selected = s;
  }

  function isAllSelected() {
    return disponiveis.length > 0 && disponiveis.every(l => selected.has(l.loteria_id));
  }

  function masterToggle() {
    selected = isAllSelected()
      ? new Set()
      : new Set(disponiveis.map(l => l.loteria_id));
  }

  async function saveAssoc() {
    if (selected.size === 0) return;
    loading = true;
    try {
      const res = await fetch(`/bff/regiao/loterias?action=save&regiao_id=${regiao_id}`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify([...selected])
      });
      const result = await res.json().catch(() => ({ success: false }));
      if (!result.success) { showToast('Erro ao associar loterias.', 'error'); return; }
      showToast('Loterias associadas com sucesso.', 'success');
      showAdd = false;
      await loadAssoc();
    } catch {
      showToast('Falha de conexão ao associar.', 'error');
    } finally { loading = false; }
  }

  async function deleteLoteria(item: any) {
    loading = true;
    try {
      const res = await fetch(`/bff/regiao/loterias?action=delete&regiao_id=${regiao_id}`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ loteria_id: item.loteria_id })
      });
      const result = await res.json().catch(() => ({ success: true }));
      if (!result.success) { showToast('Erro ao desassociar loteria.', 'error'); return; }
      showToast('Loteria desassociada.', 'success');
      await loadAssoc();
    } catch {
      showToast('Falha de conexão ao desassociar.', 'error');
    } finally { loading = false; }
  }
</script>

<ModalShell title={modalTitle} {loading} {onClose} maxHeight="max-h-[80vh]">

  
  <div class="px-4 py-2 bg-gray-50 border-b border-gray-100 flex items-center justify-between shrink-0">
    <span class="text-[15px] text-gray-500">{regiaoNome}</span>
    {#if !showAdd}
      <button onclick={openAdd} title="Associar loterias"
        class="p-1.5 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg cursor-pointer transition-colors">
        <Plus size={18} />
      </button>
    {:else}
      <div class="flex items-center gap-1">
        <button onclick={saveAssoc} disabled={loading || selected.size === 0} title="Confirmar seleção"
          class="relative p-1.5 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg cursor-pointer transition-colors disabled:opacity-40">
          <Check size={18} />
          {#if selected.size > 0}
            <span class="absolute -top-2 -right-2 bg-gray-900 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-bold leading-none">{selected.size}</span>
          {/if}
        </button>
        <button onclick={cancelAdd} title="Cancelar"
          class="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors">
          <Ban size={18} />
        </button>
      </div>
    {/if}
  </div>

  
  <div class="overflow-auto flex-1 min-h-0">
    {#if !showAdd}
      <table class="w-full text-[14px] border-collapse">
        <tbody class="text-gray-700">
          {#if loterias.length === 0 && !loading}
            <tr>
              <td colspan="2" class="py-10 text-center text-gray-400">Nenhuma loteria associada.</td>
            </tr>
          {:else}
            {#each loterias as l}
              <tr class="border-b border-gray-100 hover:bg-gray-50/60 transition-colors">
                <td class="py-2 px-4 text-gray-700">{l.descricao}</td>
                <td class="py-1 px-3 text-right w-10">
                  <button onclick={() => deleteLoteria(l)} disabled={loading}
                    class="p-1 text-red-400 hover:text-red-600 disabled:opacity-40 cursor-pointer transition-colors">
                    <Trash2 size={17} />
                  </button>
                </td>
              </tr>
            {/each}
          {/if}
        </tbody>
      </table>
    {:else}
      <table class="w-full text-[15px] border-collapse">
        <thead>
          <tr class="border-b border-gray-100 select-none">
            <th class="py-2 px-3 w-9 text-center">
              <input type="checkbox" checked={isAllSelected()} onchange={masterToggle}
                class="rounded text-blue-600 cursor-pointer" />
            </th>
            <th class="py-2 px-2 text-left font-medium text-gray-500">Todos</th>
          </tr>
        </thead>
        <tbody class="text-gray-700">
          {#if disponiveis.length === 0 && !loading}
            <tr>
              <td colspan="2" class="py-10 text-center text-gray-400">Todas as loterias já estão associadas.</td>
            </tr>
          {:else}
            {#each disponiveis as l}
              <tr onclick={() => toggleSelect(l.loteria_id)}
                class="border-b border-gray-100 hover:bg-blue-50/40 transition-colors cursor-pointer
                       {selected.has(l.loteria_id) ? 'bg-blue-50/60' : ''}">
                <td class="py-2 px-3 w-9 text-center">
                  <input type="checkbox" checked={selected.has(l.loteria_id)}
                    onchange={() => toggleSelect(l.loteria_id)}
                    onclick={(e) => e.stopPropagation()}
                    class="rounded text-blue-600 cursor-pointer" />
                </td>
                <td class="py-2 px-2">{l.descricao}</td>
              </tr>
            {/each}
          {/if}
        </tbody>
      </table>
    {/if}
  </div>

</ModalShell>
