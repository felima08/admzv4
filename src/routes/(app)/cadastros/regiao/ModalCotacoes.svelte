<script lang="ts">
  import Plus      from 'lucide-svelte/icons/plus';
  import Trash2    from 'lucide-svelte/icons/trash-2';
  import Save      from 'lucide-svelte/icons/save';
  import RotateCcw from 'lucide-svelte/icons/rotate-ccw';
  import ModalShell  from '$lib/components/ModalShell.svelte';
  import SelectField from '$lib/components/SelectField.svelte';
  import FloatField  from '$lib/components/FloatField.svelte';
  import { showToast } from '$lib/stores/toast';

  let { regiao_id, regiaoNome, onClose }: {
    regiao_id:  number;
    regiaoNome: string;
    onClose:    () => void;
  } = $props();

  let loading     = $state(false);
  let loadingMods = $state(false);
  let cotacoes    = $state<any[]>([]);
  let modalidades = $state<any[]>([]);
  let showForm    = $state(false);

  let formModId = $state<number | null>(null);
  let formMult  = $state<string | number>('');
  let pendentes = $state<Array<{ modalidade_id: number; descricao: string; multiplicador: number }>>([]);

  
  let formMods = $derived.by(() => {
    const assocIds = new Set(cotacoes.map((c: any)  => Number(c.modalidade_id)));
    const pendIds  = new Set(pendentes.map((p: any) => Number(p.modalidade_id)));
    return modalidades
      .filter((m: any) => !assocIds.has(Number(m.modalidade_id)) && !pendIds.has(Number(m.modalidade_id)))
      .map((m: any) => ({ ...m, modalidade_id: Number(m.modalidade_id) }));
  });

  
  $effect(() => {
    if (formMods.length === 0) {
      formModId = null;
    } else if (!formMods.some((m: any) => m.modalidade_id === formModId)) {
      formModId = formMods[0].modalidade_id;
    }
  });

  const numFmt = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function fmt(v: number) { return numFmt.format(v ?? 0); }

  async function loadCotacoes() {
    loading = true;
    try {
      const res  = await fetch(`/bff/regiao/cotacoes?regiao_id=${regiao_id}&not_assoc=0`);
      const data = await res.json().catch(() => []);
      cotacoes   = Array.isArray(data) ? data : [];
    } catch {
      showToast('Não foi possível carregar as cotações.', 'error');
    } finally { loading = false; }
  }

  async function loadModalidades() {
    loadingMods = true;
    try {
      const res  = await fetch('/bff/modalidades');
      const data = await res.json().catch(() => []);
      modalidades = Array.isArray(data) ? data : [];
    } catch {
      modalidades = [];
    } finally { loadingMods = false; }
  }

  $effect(() => {
    (async () => {
      await loadCotacoes();
      await loadModalidades();
    })();
  });

  function openForm() {
    pendentes = [];
    formMult  = '';
    showForm  = true;
  }

  function cancelForm() { showForm = false; }

  function addPendente() {
    const mult = Number(formMult);
    if (!formModId || mult <= 0) return;
    const mod = formMods.find((m: any) => m.modalidade_id === formModId);
    if (!mod) return;
    pendentes = [...pendentes, { modalidade_id: formModId, descricao: mod.descricao, multiplicador: mult }];
    formMult  = '';
  }

  function removePendente(idx: number) {
    pendentes = pendentes.filter((_, i) => i !== idx);
  }

  function clearForm() {
    pendentes = [];
    formMult  = '';
  }

  async function saveCotacoes() {
    if (pendentes.length === 0) return;
    if (loading) return;
    loading = true;
    try {
      const items = pendentes.map(p => ({ modalidade_id: p.modalidade_id, multiplicador: p.multiplicador }));
      const res   = await fetch(`/bff/regiao/cotacoes?action=save&regiao_id=${regiao_id}`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(items)
      });
      const result = await res.json().catch(() => ({ success: false }));
      if (!result.success) { showToast('Erro ao salvar cotações.', 'error'); return; }
      showToast('Cotações salvas com sucesso.', 'success');
      showForm = false;
      await loadCotacoes();
    } catch {
      showToast('Falha de conexão ao salvar.', 'error');
    } finally { loading = false; }
  }

  async function deleteCotacao(item: any) {
    loading = true;
    try {
      const res = await fetch(`/bff/regiao/cotacoes?action=delete&regiao_id=${regiao_id}`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ modalidade_id: item.modalidade_id })
      });
      const result = await res.json().catch(() => ({ success: false }));
      if (!result.success) { showToast('Erro ao excluir cotação.', 'error'); return; }
      showToast('Cotação excluída.', 'success');
      await loadCotacoes();
    } catch {
      showToast('Falha de conexão ao excluir.', 'error');
    } finally { loading = false; }
  }
</script>

<ModalShell title="Cotação Diferenciada" {loading} {onClose}>

  <div class="px-4 py-2 bg-gray-50 border-b border-gray-100 flex items-center justify-between shrink-0">
    <span class="text-sm text-gray-500">{regiaoNome}</span>
    {#if !showForm}
      <button onclick={openForm}
        class="flex items-center gap-1 text-base text-blue-600 hover:text-blue-700 cursor-pointer font-medium">
        <Plus size={13} /> Nova cotação
      </button>
    {/if}
  </div>

  {#if !showForm}
    <!-- Lista de cotações existentes -->
    <div class="overflow-auto flex-1 min-h-0">
      <table class="w-full text-base border-collapse">
        <thead>
          <tr class="border-b border-gray-100 select-none">
            <th class="py-2 px-4 text-left font-medium text-gray-500">Descrição</th>
            <th class="py-2 px-3 text-right font-medium text-gray-500 w-32">Multiplicador</th>
            <th class="py-2 px-3 w-10"></th>
          </tr>
        </thead>
        <tbody class="text-gray-700">
          {#if cotacoes.length === 0 && !loading}
            <tr>
              <td colspan="3" class="py-10 text-center text-gray-400">Nenhuma cotação diferenciada.</td>
            </tr>
          {:else}
            {#each cotacoes as c}
              <tr class="border-b border-gray-100 hover:bg-gray-50/60 transition-colors">
                <td class="py-2 px-4 text-gray-700">{c.descricao}</td>
                <td class="py-2 px-3 text-right tabular-nums text-sm text-gray-600 w-32">{fmt(c.multiplicador)}</td>
                <td class="py-1 px-3 text-right w-10">
                  <button onclick={() => deleteCotacao(c)} disabled={loading}
                    class="p-1 text-red-400 hover:text-red-600 disabled:opacity-40 cursor-pointer transition-colors">
                    <Trash2 size={17} />
                  </button>
                </td>
              </tr>
            {/each} 
          {/if}
        </tbody>
      </table>
    </div>

  {:else}
    
    <div class="flex flex-col flex-1 min-h-0 overflow-auto">

      {#if loadingMods}
        <div class="flex-1 flex items-center justify-center text-sm text-gray-400">
          Carregando modalidades...
        </div>

      {:else if formMods.length === 0}
        <div class="flex-1 flex items-center justify-center px-4">
          <p class="text-sm text-gray-400 text-center">Todas as modalidades já possuem cotação diferenciada.</p>
        </div>

      {:else}
        <div class="p-4 space-y-5">

          <SelectField
            label="Quadra / Modalidade"
            bind:value={formModId}
            options={formMods}
            valueKey="modalidade_id"
            labelKey="descricao"
          />

          <div class="flex gap-2 items-end">
            <div class="flex-1">
              <FloatField label="Multiplicador" bind:value={formMult} type="number" />
            </div>
            <button type="button" onclick={addPendente}
              disabled={!formModId || Number(formMult) <= 0}
              class="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-40 cursor-pointer transition-colors shrink-0">
              <Plus size={15} />
            </button>
          </div>

          {#if pendentes.length > 0}
            <div class="border border-gray-200 rounded-lg overflow-hidden">
              {#each pendentes as p, i}
                <div class="flex items-center justify-between px-3 py-3 text-base border-b last:border-0 border-gray-100 bg-gray-50/50">
                  <span class="text-gray-700 truncate pr-2">{p.descricao}</span>
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="tabular-nums text-gray-500">{fmt(p.multiplicador)}</span>
                    <button type="button" onclick={() => removePendente(i)}
                      class="p-1 text-red-400 hover:text-red-600 cursor-pointer transition-colors">
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              {/each}
            </div>
          {/if}

        </div>
      {/if}

      <!-- Footer fixo -->
      <div class="mt-auto px-4 py-3 flex items-center justify-between border-t border-gray-100 shrink-0">
        <button type="button" onclick={saveCotacoes} disabled={loading || pendentes.length === 0}
          class="px-4 py-2.5 sm:py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-base sm:text-sm rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors disabled:opacity-50">
          <Save size={13} /> Salvar
        </button>
        <div class="flex gap-2">
          
          <button type="button" onclick={clearForm} disabled={loading || pendentes.length === 0}
            class="px-3 py-2.5 sm:py-1.5 bg-red-600 hover:bg-red-700 text-white font-medium text-base sm:text-sm rounded-lg uppercase flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors disabled:opacity-50">
            <RotateCcw size={12} /> Limpar
          </button>
        </div>
      </div>

    </div>
  {/if}

</ModalShell>
