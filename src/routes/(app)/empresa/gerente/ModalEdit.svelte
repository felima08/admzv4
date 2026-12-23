<script lang="ts">
  import Save      from 'lucide-svelte/icons/save';
  import Trash2    from 'lucide-svelte/icons/trash-2';
  import RotateCcw from 'lucide-svelte/icons/rotate-ccw';
  import FloatField   from '$lib/components/FloatField.svelte';
  import SelectField  from '$lib/components/SelectField.svelte';
  import ModalShell   from '$lib/components/ModalShell.svelte';

  let { gerente, contas, onSave, onDelete, onClose }: {
    gerente:  any | null;
    contas:   any[];
    onSave:   (dados: any) => Promise<void>;
    onDelete: (item: any) => Promise<void>;
    onClose:  () => void;
  } = $props();

  const isEdit = !!gerente?.gerente_id;
  const title  = isEdit ? `Editar Gerente #${gerente.gerente_id}` : 'Novo Gerente';

  let loading = $state(false);

  let form = $state({
    gerente_id:           gerente?.gerente_id           ?? null,
    conta_id:             gerente?.conta_id             ?? '',
    nome:                 gerente?.nome                 ?? '',
    telefone:             gerente?.telefone             ?? '',
    email:                gerente?.email                ?? '',
    comissao:             gerente?.comissao             ?? 0,
    premio_maximo:        gerente?.premio_maximo        ?? '',
    sobre_liquido:        !!(gerente?.sobre_liquido),
    enviar_geral:         !!(gerente?.enviar_geral),
    cobranca_geral:       !!(gerente?.cobranca_geral),
    zerar_saldo_vendedor: !!(gerente?.zerar_saldo_vendedor),
    sobrelucro:           !!(gerente?.sobrelucro),
    comissao_sobrelucro:  gerente?.comissao_sobrelucro  ?? 0,
    origem_lucro:         gerente?.origem_lucro         ?? 0,
    periodo:              gerente?.periodo              ?? 0,
    dia_sobre_lucro:      gerente?.dia_sobre_lucro      ?? 1,
    prejuizo:             !!(gerente?.prejuizo)
  });

  const checkClass = 'w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer';

  function handleClear() {
    form.nome                 = '';
    form.telefone             = '';
    form.email                = '';
    form.conta_id             = '';
    form.comissao             = 0;
    form.premio_maximo        = '';
    form.sobre_liquido        = false;
    form.enviar_geral         = false;
    form.cobranca_geral       = false;
    form.zerar_saldo_vendedor = false;
    form.sobrelucro           = false;
    form.comissao_sobrelucro  = 0;
    form.origem_lucro         = 0;
    form.periodo              = 0;
    form.dia_sobre_lucro      = 1;
    form.prejuizo             = false;
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (loading) return;
    loading = true;
    const payload = {
      ...form,
      sobre_liquido:        form.sobre_liquido        ? 1 : 0,
      enviar_geral:         form.enviar_geral         ? 1 : 0,
      cobranca_geral:       form.cobranca_geral       ? 1 : 0,
      zerar_saldo_vendedor: form.zerar_saldo_vendedor ? 1 : 0,
      sobrelucro:           form.sobrelucro           ? 1 : 0,
      prejuizo:             form.prejuizo             ? 1 : 0
    };
    await onSave(payload);
    loading = false;
  }

</script>

<ModalShell {title} {loading} {onClose}>
  <form onsubmit={handleSubmit} class="px-5 pb-4 pt-4 space-y-6 overflow-y-auto flex-1">

    <FloatField label=" Nome "     bind:value={form.nome}    maxlength={20} required />
    <FloatField label="Telefone" bind:value={form.telefone} maxlength={20} />
    <FloatField label="E-mail"   bind:value={form.email}    type="email" />

    <SelectField
      label="Conta Caixa"
      bind:value={form.conta_id}
      options={[{ conta_id: '', descricao: 'Sem Conta' }, ...contas]}
      valueKey="conta_id"
      labelKey="descricao"
    />

    <div class="grid grid-cols-2 gap-x-4 gap-y-5">
      <FloatField label="Comissão %"    bind:value={form.comissao}      type="number" />
      <FloatField label="Prêmio Máximo" bind:value={form.premio_maximo} type="number" />
    </div>

    <div class="space-y-2">
      <label class="flex items-center gap-2.5 cursor-pointer select-none">
        <input type="checkbox" bind:checked={form.sobre_liquido} class={checkClass} />
        <span class="text-sm text-gray-700">Sobre Venda Líquida</span>
      </label>
      <label class="flex items-center gap-2.5 cursor-pointer select-none">
        <input type="checkbox" bind:checked={form.enviar_geral} class={checkClass} />
        <span class="text-sm text-gray-700">Enviar geral</span>
      </label>
      <label class="flex items-center gap-2.5 cursor-pointer select-none">
        <input type="checkbox" bind:checked={form.cobranca_geral} class={checkClass} />
        <span class="text-sm text-gray-700">Cobrança geral</span>
      </label>
      {#if form.cobranca_geral}
        <label class="flex items-center gap-2.5 cursor-pointer select-none pl-6">
          <input type="checkbox" bind:checked={form.zerar_saldo_vendedor} class={checkClass} />
          <span class="text-sm text-gray-700">Zerar saldo vendedor</span>
        </label>
      {/if}
      <label class="flex items-center gap-2.5 cursor-pointer select-none">
        <input type="checkbox" bind:checked={form.sobrelucro} class={checkClass} />
        <span class="text-sm text-gray-700">Sobrelucro</span>
      </label>
    </div>

    {#if form.sobrelucro}
      <fieldset class="border border-gray-400 rounded-lg px-3 pb-3 pt-5 mt-2 space-y-6">
        <legend class="text-sm font-semibold text-gray-500 uppercase px-1">Dados Sobrelucro</legend>

        <FloatField label="% Sobrelucro" bind:value={form.comissao_sobrelucro} type="number" />

        <SelectField
          label="Origem"
          bind:value={form.origem_lucro}
          options={[{ v: 0, l: 'VENDAS' }, { v: 1, l: 'DINHEIRO' }]}
          valueKey="v" labelKey="l"
        />

        <SelectField
          label="Período"
          bind:value={form.periodo}
          options={[{ v: 0, l: 'DIÁRIO' }, { v: 1, l: 'MENSAL' }]}
          valueKey="v" labelKey="l"
        />

        {#if form.periodo === 1}
          <FloatField label="Dia p/ Soltar" bind:value={form.dia_sobre_lucro} type="number" />
        {/if}

        <label class="flex items-center gap-2.5 cursor-pointer select-none">
          <input type="checkbox" bind:checked={form.prejuizo} class={checkClass} />
          <span class="text-sm text-gray-700">Participa Prejuízo</span>
        </label>
      </fieldset>
    {/if}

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
