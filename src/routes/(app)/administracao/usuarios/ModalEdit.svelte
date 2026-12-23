<script lang="ts">
  import Save from 'lucide-svelte/icons/save';
  import X    from 'lucide-svelte/icons/x';
  import FloatField   from '$lib/components/FloatField.svelte';
  import SelectField  from '$lib/components/SelectField.svelte';
  import ModalShell   from '$lib/components/ModalShell.svelte';

  let { usuario, gerenteList = [], cobradorList = [], onSave, onClose }: {
    usuario: any | null;
    gerenteList: any[];
    cobradorList: any[];
    onSave: (dados: any) => Promise<void>;
    onClose: () => void;
  } = $props();

  const SENHA_MASK = '••••••••';

  let loading    = $state(false);
  let nome       = $state(usuario?.nome    ?? '');
  let login      = $state(usuario?.usuario ?? '');
  let senha      = $state(usuario ? SENHA_MASK : '');
  let perfil     = $state(usuario?.perfil  ?? 'O');
  let disabled   = $state(usuario?.disabled === 1 || usuario?.disabled === true);
  let gerenteId  = $state<number | null>(usuario?.gerente_id  ?? null);
  let cobradorId = $state<number | null>(usuario?.cobrador_id ?? null);

  $effect(() => {
    if (perfil !== 'G') gerenteId  = null;
    if (perfil !== 'C') cobradorId = null;
  });

  // svelte-ignore state_referenced_locally
  const title = usuario ? 'Editar Usuário' : 'Novo Usuário';

  const perfilLabel: Record<string, string> = {
    A: 'Administrador',
    G: 'Gerente',
    C: 'Cobrador',
    O: 'Operador'
  };

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (perfil === 'G' && !gerenteId) { alert('Selecione um Gerente para este usuário.'); return; }
    if (perfil === 'C' && !cobradorId) { alert('Selecione um Cobrador para este usuário.'); return; }
    if (loading) return;
    loading = true;
    await onSave({
      usuario_id:  usuario?.usuario_id ?? null,
      nome, usuario: login,
      senha:       (senha === SENHA_MASK || !senha) ? null : senha,
      perfil,
      disabled:    disabled ? 1 : 0,
      gerente_id:  perfil === 'G' ? gerenteId  : null,
      cobrador_id: perfil === 'C' ? cobradorId : null
    });
    loading = false;
  }

  function handleClear() {
    nome = ''; login = ''; senha = ''; perfil = 'O';
    disabled = false; gerenteId = null; cobradorId = null;
  }

  const perfilOptions = $derived(
    Object.entries(perfilLabel).map(([v, l]) => ({ v, l }))
  );
</script>

<ModalShell {title} {loading} {onClose} maxWidth="max-w-md">
  <form onsubmit={handleSubmit} class="px-5 pb-4 pt-4 space-y-6 overflow-y-auto flex-1">

    <FloatField label="Nome "    bind:value={nome}  required />
    <FloatField label="Usuário " bind:value={login} required />
    <FloatField
      label={usuario ? 'Senha' : 'Senha'}
      bind:value={senha}
      type="password"
      required={!usuario}
    />

    <SelectField
      label="Perfil"
      bind:value={perfil}
      options={perfilOptions}
      valueKey="v" labelKey="l"
    />

    {#if perfil === 'G'}
      {#if gerenteList.length === 0}
        <p class="text-sm text-yellow-600 italic pt-1">Lista não carregada. Verifique a conexão com a API.</p>
      {:else}
        <SelectField
          label="Gerente"
          bind:value={gerenteId}
          options={[{ gerente_id: null, nome: '-- Selecione --' }, ...gerenteList]}
          valueKey="gerente_id" labelKey="nome"
        />
      {/if}
    {/if}

    {#if perfil === 'C'}
      {#if cobradorList.length === 0}
        <p class="text-sm text-yellow-600 italic pt-1">Lista não carregada. Verifique a conexão com a API.</p>
      {:else}
        <SelectField
          label="Cobrador"
          bind:value={cobradorId}
          options={[{ cobrador_id: null, nome: '-- Selecione --' }, ...cobradorList]}
          valueKey="cobrador_id" labelKey="nome"
        />
      {/if}
    {/if}

    <div class="flex items-center gap-2">
      <input type="checkbox" bind:checked={disabled} id="disabled"
        class="rounded text-blue-600 focus:ring-blue-500 cursor-pointer" />
      <label for="disabled" class="text-sm text-gray-600 cursor-pointer">Desativado</label>
    </div>

    <div class="pt-4 flex items-center justify-end gap-2 border-t border-gray-100">
      <button type="submit" disabled={loading}
        class="px-4 py-2.5 sm:py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-base sm:text-sm rounded-lg uppercase flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors disabled:opacity-50">
        <Save size={14} /> Salvar
      </button>
      <button type="button" onclick={handleClear}
        class="px-4 py-2.5 sm:py-1.5 bg-red-600 hover:bg-red-700 text-white font-medium text-base sm:text-sm rounded-lg uppercase flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors">
        <X size={14} /> Limpar
      </button>
    </div>

  </form>
</ModalShell>
