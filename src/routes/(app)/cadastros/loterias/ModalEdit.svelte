<script lang="ts">
  import Save      from 'lucide-svelte/icons/save';
  import RotateCcw from 'lucide-svelte/icons/rotate-ccw';
  import FloatField   from '$lib/components/FloatField.svelte';
  import SelectField  from '$lib/components/SelectField.svelte';
  import ModalShell   from '$lib/components/ModalShell.svelte';

  

  let { loteria, tiposAposta, onSave, onDelete, onClose }: {
    loteria: any | null;
    tiposAposta: any[];
    onSave:  (dados: any) => Promise<void>;
    onDelete: (item: any) => Promise<void>;
    onClose: () => void;
  } = $props();

  const isEdit = !!loteria?.loteria_id;
  const title  = isEdit ? `Editar Loteria #${loteria.loteria_id}` : 'Nova Loteria';

  const horarios = [
  { value: '07:00', label: '07:00' },
  { value: '08:00', label: '08:00' },
  { value: '08:45', label: '08:45' },
  { value: '09:00', label: '09:00' },
  { value: '09:45', label: '09:45' },
  { value: '10:00', label: '10:00' },
  { value: '10:50', label: '10:50' },
  { value: '11:00', label: '11:00' },
  { value: '11:40', label: '11:40' },
  { value: '12:00', label: '12:00' },
  { value: '12:25', label: '12:25' },
  { value: '12:50', label: '12:50' },
  { value: '13:00', label: '13:00' },
  { value: '13:50', label: '13:50' },
  { value: '14:00', label: '14:00' },
  { value: '14:40', label: '14:40' },
  { value: '14:45', label: '14:45' },
  { value: '15:00', label: '15:00' },
  { value: '16:00', label: '16:00' },
  { value: '16:45', label: '16:45' },
  { value: '17:00', label: '17:00' },
  { value: '17:05', label: '17:05' },
  { value: '17:50', label: '17:50' },
  { value: '18:00', label: '18:00' },
  { value: '18:40', label: '18:40' },
  { value: '18:45', label: '18:45' },
  { value: '19:00', label: '19:00' },
  { value: '19:05', label: '19:05' },
  { value: '20:00', label: '20:00' },
  { value: '20:25', label: '20:25' },
  { value: '20:40', label: '20:40' },
  { value: '20:50', label: '20:50' },
  { value: '21:00', label: '21:00' },
  { value: '21:45', label: '21:45' },
  { value: '22:00', label: '22:00' },
  { value: '23:00', label: '23:00' }
];

  let loading = $state(false);

  let form = $state({
    loteria_id:        loteria?.loteria_id      ?? null,
    descricao:         loteria?.descricao        ?? '',
    hora_limite:      (loteria?.hora_limite      ?? '').substring(0, 5),
    premio_maximo:     loteria?.premio_maximo    ?? 0,
    qtde_premios:      loteria?.qtde_premios     ?? 1,
    tipo_aposta:       loteria?.tipo_aposta      ?? (tiposAposta[0]?.tipo_aposta_id ?? 0),
    calcular_premios:  loteria?.calcular_premios === 1,
    codigo_extra:      loteria?.codigo_extra     ?? '',
   dia_01: {
  selecionado: !!loteria?.dia_01,
  horario: typeof loteria?.dia_01 === 'string'
    ? loteria.dia_01.substring(0, 5)
    : ''
},

dia_02: {
  selecionado: !!loteria?.dia_02,
  horario: typeof loteria?.dia_02 === 'string'
    ? loteria.dia_02.substring(0, 5)
    : ''
},

dia_03: {
  selecionado: !!loteria?.dia_03,
  horario: typeof loteria?.dia_03 === 'string'
    ? loteria.dia_03.substring(0, 5)
    : ''
},

dia_04: {
  selecionado: !!loteria?.dia_04,
  horario: typeof loteria?.dia_04 === 'string'
    ? loteria.dia_04.substring(0, 5)
    : ''
},

dia_05: {
  selecionado: !!loteria?.dia_05,
  horario: typeof loteria?.dia_05 === 'string'
    ? loteria.dia_05.substring(0, 5)
    : ''
},

dia_06: {
  selecionado: !!loteria?.dia_06,
  horario: typeof loteria?.dia_06 === 'string'
    ? loteria.dia_06.substring(0, 5)
    : ''
},

dia_07: {
  selecionado: !!loteria?.dia_07,
  horario: typeof loteria?.dia_07 === 'string'
    ? loteria.dia_07.substring(0, 5)
    : ''
},
  });

  function toggleDia(key: string) {
  const dia = (form as any)[key];

  dia.selecionado = !dia.selecionado;

  if (dia.selecionado && !dia.horario) {
    dia.horario = form.hora_limite;
  }
}

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (loading) return;
    loading = true;
    const hl = form.hora_limite;
    const payload = {
      loteria_id:       form.loteria_id,
      descricao:        form.descricao,
      hora_limite:      hl.length === 5 ? hl + ':00' : hl,
      premio_maximo:    Number(form.premio_maximo) || 0,
      qtde_premios:     Number(form.qtde_premios)  || 1,
      tipo_aposta:      form.tipo_aposta,
      calcular_premios: form.calcular_premios ? 1 : 0,
      codigo_extra:     form.codigo_extra,
      dia_01: form.dia_01.selecionado ? 1 : 0,
      dia_02: form.dia_02.selecionado ? 1 : 0,
      dia_03: form.dia_03.selecionado ? 1 : 0,
      dia_04: form.dia_04.selecionado ? 1 : 0,
      dia_05: form.dia_05.selecionado ? 1 : 0,
      dia_06: form.dia_06.selecionado ? 1 : 0,
      dia_07: form.dia_07.selecionado ? 1 : 0,
    };
    await onSave(payload);
    loading = false;
  }

 function handleClear() {
  form.descricao = '';
  form.hora_limite = '';
  form.premio_maximo = 0;
  form.qtde_premios = 1;
  form.tipo_aposta = tiposAposta[0]?.tipo_aposta_id ?? 0;
  form.calcular_premios = false;
  form.codigo_extra = '';

  for (const key of [
    'dia_01',
    'dia_02',
    'dia_03',
    'dia_04',
    'dia_05',
    'dia_06',
    'dia_07',
  ]) {
    const dia = (form as any)[key];

    dia.selecionado = false;
    dia.horario = '';
  }
}

 function handleEncerramentoChange() {
  const hora = form.hora_limite;

  if (!hora) return;

  for (const key of [
    'dia_01',
    'dia_02',
    'dia_03',
    'dia_04',
    'dia_05',
    'dia_06',
    'dia_07'
  ]) {
    const dia = (form as any)[key];

    if (dia.selecionado) {
      dia.horario = hora;
    }
  }
}

</script>

<ModalShell {title} {loading} {onClose} maxWidth="max-w-md">
  <form onsubmit={handleSubmit} class="px-5 pb-4 pt-4 space-y-6 overflow-y-auto flex-1">

    <FloatField label="Nome " bind:value={form.descricao} maxlength={10} required autofocus />
    

    <FloatField label="Prêmio Máx."  bind:value={form.premio_maximo} type="number" />

    <FloatField label="Qtde Prêmios" bind:value={form.qtde_premios}  type="number" />

    <FloatField label="Cód. Extra"   bind:value={form.codigo_extra} />

    
    

    {#if tiposAposta.length > 0}
      <SelectField
        label="Tipo de Aposta"
        bind:value={form.tipo_aposta}
        options={tiposAposta}
        valueKey="tipo_aposta_id"
        labelKey="descricao"
      />
    {/if}

    <FloatField label="Encerramento "  bind:value={form.hora_limite}   type="time" required oninput={handleEncerramentoChange} />

    <div class="flex items-center gap-2">
      <input type="checkbox" bind:checked={form.calcular_premios} id="calc"
        class="rounded text-blue-600 focus:ring-blue-500 cursor-pointer" />
      <label for="calc" class="text-sm text-gray-600 cursor-pointer">Calc. 7 prêmios</label>
    </div>

    <div>
  <label class="block text-xs text-gray-400 mb-3">
    Dias da Semana
  </label>

  <div class="space-y-2">
    {#each [
      ['dia_01', 'Dom'],
      ['dia_02', 'Seg'],
      ['dia_03', 'Ter'],
      ['dia_04', 'Qua'],
      ['dia_05', 'Qui'],
      ['dia_06', 'Sex'],
      ['dia_07', 'Sáb']
    ] as [key, label]}

      <div class="flex items-center gap-3">

        <!-- Dia -->
        <button
          type="button"
          onclick={() => toggleDia(key)}
          class="w-16 h-9 rounded-lg border text-xs font-medium transition-colors cursor-pointer
            {(form as any)[key].selecionado
              ? 'bg-blue-600 border-blue-600 text-white'
              : 'bg-white border-gray-200 text-gray-500 hover:border-blue-300'}"
        >
          {label}
        </button>

        <!-- Horário -->
        {#if (form as any)[key].selecionado}
          <div class="w-24">
            <SelectField
              label=""
              bind:value={(form as any)[key].horario}
              options={horarios}
              valueKey="value"
              labelKey="label"
            />
          </div>
        {:else}
          <div class="w-24 h-9 flex items-center">
            <span class="text-xs text-gray-300">
              Sem horário
            </span>
          </div>
        {/if}

      </div>

    {/each}
  </div>
</div>

    <div class="pt-4 flex items-center justify-between border-t border-gray-100">
      <button type="submit" disabled={loading}
        class="px-4 py-2.5 sm:py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-base sm:text-sm rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors disabled:opacity-50">
        <Save size={13} /> Salvar
      </button>
      <button type="button" onclick={handleClear} disabled={loading}
        class="px-4 py-2.5 sm:py-1.5 bg-red-600 hover:bg-red-700 text-white font-medium text-base sm:text-sm rounded-lg uppercase flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors disabled:opacity-50">
        <RotateCcw size={13} /> Limpar
      </button>
    </div>

  </form>
</ModalShell>
