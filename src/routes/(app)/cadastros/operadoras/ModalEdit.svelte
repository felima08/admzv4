<script lang="ts">
  import Save from 'lucide-svelte/icons/save';
  import type { IOperadora } from '$lib/interfaces/operadoras.interface';
  import FloatField  from '$lib/components/FloatField.svelte';
  import ModalShell  from '$lib/components/ModalShell.svelte';
  import RotateCcw from 'lucide-svelte/icons/rotate-ccw'

  let { operadora, onSave, onClose }: {
    operadora: IOperadora | null;
    onSave:    (dados: IOperadora) => Promise<void>;
    onClose:   () => void;
  } = $props();

  const isEdit = !!operadora?.operadora_id;
  const title  = isEdit ? `Editar Operadora #${operadora!.operadora_id}` : 'Nova Operadora';

  let loading = $state(false);

  let form = $state({
    operadora_id: operadora?.operadora_id ?? null,
    descricao:    operadora?.descricao   ?? '',
    apn:          operadora?.apn         ?? '',
    usuario:      operadora?.usuario     ?? '',
    senha:        operadora?.senha       ?? '',
  });

  function handleClear() {
    form.descricao = '';
    form.apn = '';
    form.usuario = '';
    form.senha = '';
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (loading) return;
    loading = true;
    await onSave({ ...form } as IOperadora);
    loading = false;
  }
</script>

<ModalShell {title} {loading} {onClose}>
  <form onsubmit={handleSubmit} class="px-5 pb-4 pt-4 space-y-6 overflow-y-auto flex-1">

    <FloatField label="Operadora " bind:value={form.descricao} maxlength={20} required />
    <FloatField label="APN "       bind:value={form.apn}       maxlength={30} required />
    <FloatField label="Usuário"   bind:value={form.usuario}   maxlength={15} />
    <FloatField label="Senha"     bind:value={form.senha}     maxlength={6} type="password" />

    <div class="pt-4 flex items-center justify-between border-t border-white">
    
      <button type="submit" disabled={loading}
        class="px-4 py-2.5 sm:py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-base sm:text-sm rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors disabled:opacity-50">
        <Save size={13} /> Salvar
      </button>

   

    <button
    type="button"
    onclick={handleClear}
    disabled={loading} 
    class="px-4 py-2.5 sm:py-1.5 bg-red-600 hover:bg-red-700 text-white font-medium text-base sm:text-sm rounded-lg uppercase flex items-center gap-1.5 cursor-pointer shadow-sm transisiton-colors disabled:opacity-50"
    >
      <RotateCcw size={15} /> Limpar
    </button>
    </div>

  </form>
</ModalShell>
