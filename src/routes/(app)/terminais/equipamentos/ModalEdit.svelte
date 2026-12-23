<script lang="ts">
  import Save      from 'lucide-svelte/icons/save';
  import Trash2    from 'lucide-svelte/icons/trash-2';
  import RotateCcw from 'lucide-svelte/icons/rotate-ccw';
  import FloatField   from '$lib/components/FloatField.svelte';
  import SelectField  from '$lib/components/SelectField.svelte';
  import ModalShell   from '$lib/components/ModalShell.svelte';

  let { equipamento, modelos, simcards, onSave, onDelete, onClose }: {
    equipamento: any | null;
    modelos:     any[];
    simcards:    any[];
    onSave:      (dados: any) => Promise<void>;
    onDelete:    (item: any) => Promise<void>;
    onClose:     () => void;
  } = $props();

  const isEdit = !!equipamento?.terminal_id;
  const title  = isEdit ? `Editar Equipamento #${equipamento.terminal_id}` : 'Novo Equipamento';

  let loading = $state(false);

  let form = $state({
    terminal_id:   equipamento?.terminal_id   ?? null,
    serial_number: equipamento?.serial_number ?? '',
    pos_modelo_id: equipamento?.pos_modelo_id ?? (modelos[0]?.pos_modelo_id ?? ''),
    simcard_id:    equipamento?.simcard_id     ?? 0,
    simcard_id_2:  equipamento?.simcard_id_2   ?? 0,
    status:        equipamento?.status         ?? 'A'
  });

  const simcardList1 = $derived((() => {
    const list = [...simcards];
    if (isEdit && equipamento?.simcard_id && !list.find((s: any) => s.simcard_id === equipamento.simcard_id)) {
      list.unshift({ simcard_id: equipamento.simcard_id, iccid: equipamento.iccid });
    }
    return list;
  })());

  const simcardList2 = $derived((() => {
    const list = [...simcards];
    if (isEdit && equipamento?.simcard_id_2 && !list.find((s: any) => s.simcard_id === equipamento.simcard_id_2)) {
      list.unshift({ simcard_id: equipamento.simcard_id_2, iccid: equipamento.iccid_2 });
    }
    return list;
  })());

  const STATUS_OPTIONS = [
    { value: 'A', label: 'Ativo' },
    { value: 'B', label: 'Bloqueado' },
    { value: 'C', label: 'Cobrador' },
    { value: 'E', label: 'Estoque' },
    { value: 'R', label: 'Roubado' },
    { value: 'P', label: 'Preso' },
    { value: 'M', label: 'Manutenção' }
  ];

  function handleClear() {
    form.serial_number = '';
    form.pos_modelo_id = modelos[0]?.pos_modelo_id ?? '';
    form.simcard_id    = 0;
    form.simcard_id_2  = 0;
    form.status        = 'A';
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

    <FloatField label="Número de Série " bind:value={form.serial_number} maxlength={15} required />

    <SelectField
      label="Modelo"
      bind:value={form.pos_modelo_id}
      options={modelos}
      valueKey="pos_modelo_id"
      labelKey="descricao"
    />

    <SelectField
      label="SimCard 1"
      bind:value={form.simcard_id}
      options={[{ simcard_id: 0, iccid: 'SEM CHIP' }, ...simcardList1]}
      valueKey="simcard_id"
      labelKey="iccid"
    />

    <SelectField
      label="SimCard 2"
      bind:value={form.simcard_id_2}
      options={[{ simcard_id: 0, iccid: ' SEM CHIP ' }, ...simcardList2]}
      valueKey="simcard_id"
      labelKey="iccid"
    />

    <SelectField
      label="Estado"
      bind:value={form.status}
      options={STATUS_OPTIONS}
      valueKey="value"
      labelKey="label"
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
