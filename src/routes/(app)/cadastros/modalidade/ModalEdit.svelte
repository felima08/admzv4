<script lang="ts">
  import RotateCcw from 'lucide-svelte/icons/rotate-ccw';
  import Save from 'lucide-svelte/icons/save'
  import FloatField  from '$lib/components/FloatField.svelte';
  import ModalShell  from '$lib/components/ModalShell.svelte';

  let { modalidade, onSave, onClose }: {
    modalidade: any;
    onSave:  (dados: any) => Promise<void>;
    onClose: () => void;
  } = $props();

  let loading = $state(false);

  let form = $state({
    // svelte-ignore state_referenced_locally
    modalidade_id:    modalidade.modalidade_id,
    nome:             modalidade.nome,
    descricao:        modalidade.descricao,
    multiplicador:    modalidade.multiplicador    ?? 0,
    aceite:           modalidade.aceite           ?? 0,
    aviso:            modalidade.aviso            ?? 0,
    premio_maximo:    modalidade.premio_maximo    ?? 0,
    cotacao_descarga: modalidade.cotacao_descarga ?? 0,
  });

  const title = `${modalidade.nome} — ${modalidade.descricao}`;

  function handleClear() {
    form.multiplicador    = 0;
    form.aceite           = 0;
    form.aviso            = 0;
    form.premio_maximo    = 0;
    form.cotacao_descarga = 0;
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (loading) return;
    loading = true;
    await onSave({ ...form });
    loading = false;
  }
</script>

<ModalShell {title} {loading} {onClose} maxWidth="max-w-md">
  <form onsubmit={handleSubmit} class="px-5 pb-4 pt-4 space-y-5 overflow-y-auto flex-1">

    <FloatField label="Multiplicador"    type="number" bind:value={form.multiplicador}    />
    <FloatField label="Aceite"           type="number" bind:value={form.aceite}           />
    <FloatField label="Aviso"            type="number" bind:value={form.aviso}            />
    <FloatField label="Prêmio Máximo"    type="number" bind:value={form.premio_maximo}    />
    <FloatField label="Cotação Descarga" type="number" bind:value={form.cotacao_descarga} />

    <div class="pt-4 flex items-center justify-between ">
      <button type="submit" disabled={loading}
        class="px-4 py-2.5 sm:py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-base sm:text-sm rounded-lg uppercase flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors disabled:opacity-50">
        <Save size={14} /> Salvar
      </button>
      <button type="button" onclick={handleClear} disabled={loading}
        class="px-4 py-2.5 sm:py-1.5 bg-red-600 hover:bg-red-700 text-white font-medium text-base sm:text-sm rounded-lg uppercase flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors disabled:opacity-50">
        <RotateCcw size={13} /> Limpar
      </button>
    </div>

  </form>
</ModalShell>
