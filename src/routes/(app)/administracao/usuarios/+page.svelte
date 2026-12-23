<script lang="ts">
  import { goto, invalidateAll } from '$app/navigation';
  import { TableBodyCell } from 'flowbite-svelte';
  import RefreshCw     from 'lucide-svelte/icons/refresh-cw';
  import Plus          from 'lucide-svelte/icons/plus';
  import Search        from 'lucide-svelte/icons/search';
  import Edit          from 'lucide-svelte/icons/edit';
  import Trash2        from 'lucide-svelte/icons/trash-2';
  import Settings      from 'lucide-svelte/icons/settings';
  import TriangleAlert from 'lucide-svelte/icons/triangle-alert';
  import ListContainer from '$lib/components/ListContainer.svelte';
  import FilterDrawer  from '$lib/components/ui/FilterDrawer/FilterDrawer.svelte';
  import FilterField   from '$lib/components/FilterField.svelte';
  import FilterSelect  from '$lib/components/FilterSelect.svelte';
  import Pagination    from '$lib/components/ui/Pagination/Pagination.svelte';
  import GenericSelect from '$lib/components/ui/GenericSelect/GenericSelect.svelte';
  import ModalEdit       from './ModalEdit.svelte';
  import ModalPermissoes from './ModalPermissoes.svelte';
  import ConfirmDelete   from '$lib/components/ConfirmDelete.svelte';
  import { showToast }   from '$lib/stores/toast';

  let { data } = $props();

  let loading      = $state(false);
  let isDrawerOpen = $state(false);
  let isModalOpen  = $state(false);
  let modalTarget  = $state<any | null>(null);
  let deleteTarget = $state<any | null>(null);
  let permError    = $state('');

 
  let itemsPerPage = $state(10);
  let currentPage  = $state(1);
  const pageSizeOptions = [10 , 25, 50, 100];
  
  
  let fUsuario    = $state(data.filtro?.usuario    || '');
  let fPerfil     = $state(data.filtro?.perfil     || '');
  let fGerenteId  = $state(data.filtro?.gerente_id || '');
  let fCobradorId = $state(data.filtro?.cobrador_id|| '');
  let fDisabled   = $state(data.filtro?.disabled   ?? '');


  let filtrados = $derived.by(() => {
    let r: any[] = data.usuarios || [];
    if (fPerfil)          r = r.filter(u => u.perfil === fPerfil);
    if (fGerenteId)       r = r.filter(u => String(u.gerente_id  ?? '') === fGerenteId);
    if (fCobradorId)      r = r.filter(u => String(u.cobrador_id ?? '') === fCobradorId);
    if (fDisabled !== '') r = r.filter(u => String(u.disabled ? '1' : '0') === fDisabled);
    return r;
  });

  let sortField = $state('');
  let sortDir   = $state<'asc' | 'desc'>('asc');

  let sorted = $derived.by(() => {
    if (!sortField) return filtrados;
    return [...filtrados].sort((a, b) => {
      const av = String(a[sortField] ?? '').toLowerCase();
      const bv = String(b[sortField] ?? '').toLowerCase();
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  });

  let totalRecords = $derived(sorted.length);
  let totalPages   = $derived(totalRecords > 0 ? Math.ceil(totalRecords / itemsPerPage) : 0);
  let listagem     = $derived(sorted.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage));

  const perfilOpcoes = [
    { value: '', label: ' TODOS ' },
    { value: 'A', label: 'Administrador' },
    { value: 'G', label: 'Gerente' },
    { value: 'C', label: 'Cobrador' },
    { value: 'O', label: 'Operador' }
  ];

  const disabledOpcoes = [
    { value: '',  label: ' TODOS ' },
    { value: '0', label: 'Não' },
    { value: '1', label: 'Sim' }
  ];


  async function fetchDados() {
    loading = true;
    const url = new URL(window.location.href);
    fUsuario ? url.searchParams.set('usuario', fUsuario) : url.searchParams.delete('usuario');
    await goto(url.toString(), { invalidateAll: true, noScroll: true, keepFocus: true });
    loading = false;
  }

  function applyFilter() {
    currentPage = 1;
    isDrawerOpen = false;
    fetchDados();
  }

  function clearFilter() {
    fUsuario = ''; fPerfil = ''; fGerenteId = ''; fCobradorId = ''; fDisabled = '';
    currentPage = 1;
    isDrawerOpen = false;
    fetchDados();
  }

  function openEdit(row: any) { modalTarget = { ...row }; isModalOpen = true; }

  
  let isAcessoOpen   = $state(false);
  let acessoUsuario  = $state<any | null>(null);

  function openAcesso(row: any) {
    acessoUsuario = { usuario_id: row.usuario_id, nome: row.nome, perfil: row.perfil };
    isAcessoOpen  = true;
  }

 
  async function handleSaveRecord(payload: any) {
    loading = true; permError = '';
    try {
      const formData = new FormData();
      formData.append('dados', JSON.stringify(payload));

      const response = await fetch('?/saveUsuario', { method: 'POST', body: formData });
      const result   = await response.json();

      if (result.type === 'success') {
        showToast('Usuário salvo com sucesso.', 'success');
        isModalOpen = false;
        invalidateAll();
      } else {
        if (result.status === 403 || result.status === 401) {
          showToast('Você não tem permissão para criar ou editar este usuário.', 'warning');
          isModalOpen = false;
        } else {
          showToast('Erro ao salvar usuário.', 'error');
        }
      }
    } catch (err) {
      console.error('Erro:', err);
      showToast('Erro de comunicação com o servidor.', 'error');
    } finally {
      loading = false;
    }
  }


  async function handleDelete(id: any) {
    loading = true; permError = '';
    try {
      const formData = new FormData();
      formData.append('id', id);
      const response = await fetch('?/deleteUsuario', { method: 'POST', body: formData });
      const result   = await response.json();
      if (result.type === 'success') {
        showToast('Usuário excluído com sucesso.', 'success');
        invalidateAll();
      } else {
        if (result.status === 403 || result.status === 401) {
          showToast('Você não tem permissão para excluir este usuário.', 'warning');
        } else {
          showToast('Erro ao excluir usuário.', 'error');
        }
      }
    } catch { showToast('Erro de comunicação ao excluir.', 'error'); }
    loading = false;
  }
</script>

<div class="bg-white dark:bg-gray-800 shadow-md border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden relative w-full max-w-5xl mx-auto flex flex-col h-full">


  <div class="bg-gray-50/30 dark:bg-gray-700/30 px-6 py-4 flex items-center justify-between shrink-0">
    <span class="text-base font-semibold text-gray-800 dark:text-gray-200">Usuários</span>
    <div class="flex items-center gap-1.5">
      <button onclick={fetchDados} class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer" title="Atualizar">
        <RefreshCw size={16} />
      </button>
      <button onclick={() => { modalTarget = null; isModalOpen = true; }} class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer" title="Novo usuário">
        <Plus size={18} />
      </button>
      <button onclick={() => isDrawerOpen = true} class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer" title="Filtrar">
        <Search size={16} />
      </button>
    </div>
  </div>

 
  {#if loading}
    <div class="h-0.5 w-full bg-blue-50 overflow-hidden relative z-10 shrink-0">
      <div class="h-full bg-blue-600 w-1/3 rounded absolute animate-progress"></div>
    </div>
  {:else}
    <div class="h-0.5 w-full bg-transparent shrink-0"></div>
  {/if}

  {#if permError}
    <p class="px-5 py-1.5 text-[11px] text-red-500 dark:text-red-400 flex items-center gap-1.5 shrink-0">
      <TriangleAlert size={11} class="shrink-0" /> {permError}
    </p>
  {/if}

  
  <div class="overflow-auto flex-1 min-h-0">
  <ListContainer
    data={listagem}
    columns={[
      { label: 'Nome',     key: 'nome' },
      { label: 'Usuário',  key: 'usuario' },
      { label: 'Perfil',   key: 'perfil' },
      { label: 'Gerente',  key: 'gerente_nome' },
      { label: 'Cobrador', key: 'cobrador_nome' },
      { label: 'Desat.',   key: 'disabled' },
      { label: '' },
      { label: '' },
    ]}
    bind:sortField
    bind:sortDir
    onRowDblClick={openEdit}
  >
    {#snippet rowCells(item)}
      <TableBodyCell class="p-0 text-center w-10">
        <button onclick={() => openEdit(item)} class="p-2 text-gray-600 hover:text-blue-600 cursor-pointer">
          <Edit size={17} />
        </button>
      </TableBodyCell>
     
      <TableBodyCell class="py-3 px-2 text-gray-700 dark:text-gray-300 font-normal whitespace-nowrap">{item.nome}</TableBodyCell>
      <TableBodyCell class="py-3 px-2 text-gray-500 dark:text-gray-400 whitespace-nowrap">{item.usuario}</TableBodyCell>
      <TableBodyCell class="py-3 px-2 text-gray-500 dark:text-gray-400 text-center font-medium">{item.perfil}</TableBodyCell>
      <TableBodyCell class="py-3 px-2 text-gray-500 dark:text-gray-400 whitespace-nowrap">{item.gerente_nome || ''}</TableBodyCell>
      <TableBodyCell class="py-3 px-2 text-gray-500 dark:text-gray-400 whitespace-nowrap">{item.cobrador_nome || ''}</TableBodyCell>
      <TableBodyCell class="py-3 px-2 text-gray-500 dark:text-gray-400 text-center">{item.disabled ? 'S' : 'N'}</TableBodyCell>

      {#if item.perfil !== 'A'}
        <TableBodyCell class="p-0 text-center w-10">
          <button onclick={() => openAcesso(item)} class="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer" title="Permissões">
            <Settings size={16} />
          </button>
        </TableBodyCell>
      {:else}
        <TableBodyCell class="p-0 w-10"></TableBodyCell>
      {/if}

      <TableBodyCell class="p-0 text-center w-10">
        <button onclick={() => deleteTarget = item} class="p-2 text-red-500 hover:text-red-700 cursor-pointer">
          <Trash2 size={17} />
        </button>
      </TableBodyCell>
    {/snippet}
  </ListContainer>
  </div>

 
  <FilterDrawer
    title="Filtro de Usuários"
    bind:isVisible={isDrawerOpen}
    isProcessing={loading}
    onApply={applyFilter}
    onClear={clearFilter}
  >
    <div class="space-y-4">
      <FilterField  label="Usuário"   bind:value={fUsuario} />
      <FilterSelect label="Perfil"    bind:value={fPerfil}    options={perfilOpcoes} />
      <FilterSelect
        label="Gerente"
        bind:value={fGerenteId}
        allLabel="TODOS"
        options={(data.gerenteList ?? []).map((g: any) => ({ value: String(g.gerente_id), label: g.nome }))}
      />
      <FilterSelect
        label="Cobrador"
        bind:value={fCobradorId}
        allLabel="TODOS"
        options={(data.cobradorList ?? []).map((c: any) => ({ value: String(c.cobrador_id), label: c.nome }))}
      />
      <FilterSelect label="Desativado" bind:value={fDisabled} options={disabledOpcoes} />
    </div>
  </FilterDrawer>

 
  {#if totalPages > 0}
    <nav class="w-full mt-auto p-4 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700/60 shrink-0 rounded-b-xl">
      <div class="flex flex-col md:flex-row justify-between items-center gap-2 px-1">

        <div class="flex items-center justify-center md:justify-start gap-2 text-xs text-gray-400 dark:text-gray-500 w-full md:w-auto">
          <span>Linhas por página:</span>
          <GenericSelect
            id="page-size-usuarios"
            label=""
            compact={true}
            bind:value={itemsPerPage}
            options={pageSizeOptions.map(s => ({ value: s, label: String(s) }))}
            valueKey="value"
            labelKey="label"
            hidePlaceholder={true}
            customClass="!w-20"
            on:change={() => { currentPage = 1; }}
          />
          <span>
            {Math.min((currentPage - 1) * itemsPerPage + 1, totalRecords)}–{Math.min(currentPage * itemsPerPage, totalRecords)} de {totalRecords}
          </span>
        </div>

        <div class="flex justify-center w-full md:w-auto overflow-x-auto text-xs">
          <Pagination
            {currentPage}
            {totalPages}
            onPageChange={(p) => { currentPage = p; }}
          />
        </div>

      </div>
    </nav>
  {/if}
</div>

{#if isModalOpen}
  <ModalEdit
    usuario={modalTarget}
    gerenteList={data.gerenteList ?? []}
    cobradorList={data.cobradorList ?? []}
    onSave={handleSaveRecord}
    onClose={() => isModalOpen = false}
  />
{/if}

{#if isAcessoOpen && acessoUsuario}
  <ModalPermissoes
    usuario={acessoUsuario}
    onClose={() => isAcessoOpen = false}
  />
{/if}

{#if deleteTarget}
  <ConfirmDelete
    message={`Tem certeza que deseja excluir o usuário ${deleteTarget.nome}?`}
    onConfirm={() => { handleDelete(deleteTarget!.usuario_id); deleteTarget = null; }}
    onCancel={() => deleteTarget = null}
  />
{/if}

<style>
:global(table)  { border-spacing: 0 !important; }
  :global(th)     { background-color: transparent !important; border-bottom: 1px solid #e5e7eb !important; }
</style>
