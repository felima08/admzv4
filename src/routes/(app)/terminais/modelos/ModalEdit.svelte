<script lang="ts">
  import Save      from 'lucide-svelte/icons/save';
  import Trash2    from 'lucide-svelte/icons/trash-2';
  import RotateCcw from 'lucide-svelte/icons/rotate-ccw';
  import FloatField   from '$lib/components/FloatField.svelte';
  import SelectField  from '$lib/components/SelectField.svelte';
  import ModalShell   from '$lib/components/ModalShell.svelte';

  let { modelo, fabricantes, onSave, onDelete, onClose }: {
    modelo:      any | null;
    fabricantes: any[];
    onSave:      (dados: any) => Promise<void>;
    onDelete:    (item: any) => Promise<void>;
    onClose:     () => void;
  } = $props();

  let loading = $state(false);

  let form = $state({
    pos_modelo_id:     modelo?.pos_modelo_id    ?? null,
    descricao:         modelo?.descricao        ?? '',
    pos_fabricante_id: modelo?.pos_fabricante_id ?? (fabricantes[0]?.pos_fabricante_id ?? ''),
  });

  const title = modelo ? 'Editar Modelo' : 'Novo Modelo';

  function handleClear() {
    form.descricao         = '';
    form.pos_fabricante_id = fabricantes[0]?.pos_fabricante_id ?? '';
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (loading) return;
    loading = true;
    await onSave({ ...form });
    loading = false;
  }

  
</script>

<ModalShell {title} {loading} {onClose}>
  <form onsubmit={handleSubmit} class="px-5 pb-4 pt-4 space-y-6 overflow-y-auto flex-1">

    <FloatField label="Modelo " bind:value={form.descricao} maxlength={50} required />

    <SelectField
      label="Fabricante"
      bind:value={form.pos_fabricante_id}
      options={fabricantes}
      valueKey="pos_fabricante_id"
      labelKey="nome_fabricante"
    />

    <div class="pt-4 flex items-center justify-between border-t border-white">
      <button type="submit" disabled={loading}
        class="px-4 py-2.5 sm:py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-base sm:text-sm rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors disabled:opacity-50">
        <Save size={13} /> Salvar
      </button>
      <div class="flex items-center gap-2">
        <button type="button" onclick={handleClear} disabled={loading}
          class="px-4 py-2.5 sm:py-1.5 bg-red-600 hover:bg-red-700 text-white font-medium text-base sm:text-sm rounded-lg uppercase flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors disabled:opacity-50">
          <RotateCcw size={13} /> Limpar
        </button>
      </div>
    </div>

  </form>
</ModalShell>
