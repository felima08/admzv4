<script lang="ts">
  import Save      from 'lucide-svelte/icons/save';
  import Trash2    from 'lucide-svelte/icons/trash-2';
  import RotateCcw from 'lucide-svelte/icons/rotate-ccw';
  import FloatField   from '$lib/components/FloatField.svelte';
  import SelectField  from '$lib/components/SelectField.svelte';
  import ModalShell   from '$lib/components/ModalShell.svelte';

  let { cobrador, regioes, contas, onSave, onDelete, onClose }: {
    cobrador: any | null;
    regioes:  any[];
    contas:   any[];
    onSave:   (dados: any) => Promise<void>;
    onDelete: (item: any) => Promise<void>;
    onClose:  () => void;
  } = $props();

  const isEdit = !!cobrador?.cobrador_id;
  const title  = isEdit ? `Editar Cobrador #${cobrador.cobrador_id}` : 'Novo Cobrador';

  let loading = $state(false);

  let form = $state({
    cobrador_id:      cobrador?.cobrador_id      ?? null,
    nome:             cobrador?.nome             ?? '',
    current_password: cobrador?.current_password ?? '',
    telefone:         cobrador?.telefone         ?? '',
    horario_limite:   cobrador?.horario_limite   ? cobrador.horario_limite.slice(0, 5) : '',
    regiao_id:        cobrador?.regiao_id        ?? (regioes[0]?.regiao_id ?? ''),
    conta_id:         cobrador?.conta_id         ?? '',
    comissao:         cobrador != null ? (cobrador.comissao ?? 0) / 100 : 0,
    rota_restrita:    !!(cobrador?.rota_restrita)
  });

  function handleClear() {
    form.nome             = '';
    form.current_password = '';
    form.telefone         = '';
    form.horario_limite   = '';
    form.regiao_id        = regioes[0]?.regiao_id ?? '';
    form.conta_id         = '';
    form.comissao         = 0;
    form.rota_restrita    = false;
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (loading) return;
    loading = true;
    await onSave({ ...form, rota_restrita: form.rota_restrita ? 1 : 0 });
    loading = false;
  }

  
</script>

<ModalShell {title} {loading} {onClose}>
  <form onsubmit={handleSubmit} class="px-5 pb-4 pt-4 space-y-6 overflow-y-auto flex-1">

    <FloatField label="Nome "         bind:value={form.nome}       maxlength={20} required />
    <FloatField label="Senha "  bind:value={form.current_password} maxlength={4}  required type="password" />
    <FloatField label="Telefone"     bind:value={form.telefone}    maxlength={15} />
    <FloatField label="Hora Limite"  bind:value={form.horario_limite}   type="time" />
    <FloatField label="Comissão %"   bind:value={form.comissao}         type="number" />

    <SelectField
      label="Região"
      bind:value={form.regiao_id}
      options={regioes}
      valueKey="regiao_id"
      labelKey="descricao"
    />

    <SelectField
      label="Conta Caixa"
      bind:value={form.conta_id}
      options={[{ conta_id: '', descricao: 'Sem Conta' }, ...contas]}
      valueKey="conta_id"
      labelKey="descricao"
    />

    <div class="flex items-center gap-2">
      <input type="checkbox" bind:checked={form.rota_restrita}
        class="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer" />
      <span class="text-sm text-gray-700">Rota Restrita</span>
    </div>

   
    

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
