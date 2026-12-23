<script lang="ts">
  import Save from 'lucide-svelte/icons/save';
  import Trash2 from 'lucide-svelte/icons/trash-2';
  import RotateCcw from 'lucide-svelte/icons/rotate-ccw';

  import FloatField  from '$lib/components/FloatField.svelte';
  import ModalShell  from '$lib/components/ModalShell.svelte';

  let { regiao, onSave, onDelete, onClose }: {
    regiao:   any | null;
    onSave:   (dados: any) => Promise<void>;
    onDelete: (item: any) => Promise<void>;
    onClose:  () => void;
  } = $props();

  let loading = $state(false);

  let form = $state({
    regiao_id: regiao?.regiao_id ?? null,
    descricao: regiao?.descricao ?? '',
  });

  const title = regiao ? 'Editar Região' : 'Nova Região';

  function handleClear() {
    form.descricao = '';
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

    <FloatField label="Nome " bind:value={form.descricao} maxlength={60} required />

    <div class="pt-4 flex items-center justify-between border-t border-gray-100">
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
