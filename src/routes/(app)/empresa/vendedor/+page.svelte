<script lang="ts">
  import { goto, invalidateAll } from '$app/navigation';
  import { page } from '$app/stores';
  import RefreshCw     from 'lucide-svelte/icons/refresh-cw';
  import Plus          from 'lucide-svelte/icons/plus';
  import Search        from 'lucide-svelte/icons/search';
  import Edit          from 'lucide-svelte/icons/edit';
  import Trash2        from 'lucide-svelte/icons/trash-2';
  import TriangleAlert from 'lucide-svelte/icons/triangle-alert';
  import {IconDeviceMobileCog} from '@tabler/icons-svelte';
  import { TableBodyCell } from 'flowbite-svelte';
  import { showToast } from '$lib/stores/toast';
  import Pagination    from '$lib/components/ui/Pagination/Pagination.svelte';
  import GenericSelect from '$lib/components/ui/GenericSelect/GenericSelect.svelte';
  import ListContainer from '$lib/components/ListContainer.svelte';
  import FilterDrawer  from '$lib/components/ui/FilterDrawer/FilterDrawer.svelte';
  import FilterField   from '$lib/components/FilterField.svelte';
  import FilterSelect  from '$lib/components/FilterSelect.svelte';
  import ModalEdit     from './ModalEdit.svelte';
  import ConfirmDelete from '$lib/components/ConfirmDelete.svelte';
  import { deserialize } from '$app/forms';
  import ModalTerminal from "./ModalTerminal.svelte";


  $effect(() => {
    console.log('TERMINAIS ASSOCIADOS:', data.terminaisAssociados);
});

$effect(() => {
    console.log('EQUIPAMENTOS:', data.equipamentos);
});

type TerminalAssociado = {
    id: number;
    vendedor_id: number;
    nome_vendedor: string;
    terminal_id: number;
    serial_number: string;
    iccid: string;
    operadora: string;
    status: string;
    update_tables: string;
};

  let { data }: { data: any } = $props();


  let terminalOpen = $state(false);
  let terminalTarget: any | null = $state(null);
  let loading      = $state(false);
  let isDrawerOpen = $state(false);
  let editOpen     = $state(false);
  let editTarget:   any | null = $state(null);
  let deleteTarget: any | null = $state(null);
  let permError = $state('');

  let fNome     = $state(data.filtro.nome);
  let fStatus   = $state(data.filtro.status);
  let fGerente  = $state(data.filtro.gerente_id);
  let fRegiao   = $state(data.filtro.regiao_id);
  let fCobrador = $state(data.filtro.cobrador_id);

  $effect(() => {
    fNome     = data.filtro.nome;
    fStatus   = data.filtro.status;
    fGerente  = data.filtro.gerente_id;
    fRegiao   = data.filtro.regiao_id;
    fCobrador = data.filtro.cobrador_id;
  });

  let sortField = $state('');
  let sortDir   = $state<'asc' | 'desc'>('asc');

  let filtered = $derived.by(() => {
    let arr = data.vendedores ?? [];
    const term      = (data.filtro.nome       ?? '').toLowerCase().trim();
    const status    = data.filtro.status      ?? '';
    const gerenteId = data.filtro.gerente_id  ?? '';
    const regiaoId  = data.filtro.regiao_id   ?? '';
    const cobId     = data.filtro.cobrador_id ?? '';
    if (term)      arr = arr.filter((v: any) => (v.nome ?? '').toLowerCase().includes(term));
    if (status)    arr = arr.filter((v: any) => v.status === status);
    if (gerenteId) arr = arr.filter((v: any) => String(v.gerente_id) === gerenteId);
    if (regiaoId)  arr = arr.filter((v: any) => String(v.regiao_id)  === regiaoId);
    if (cobId)     arr = arr.filter((v: any) => String(v.cobrador_id) === cobId);
    return arr;
  });

  let sorted = $derived.by(() => {
    if (!sortField) return filtered;
    return [...filtered].sort((a: any, b: any) => {
      const av = String(a[sortField] ?? '').toLowerCase();
      const bv = String(b[sortField] ?? '').toLowerCase();
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  });


  const terminaisPorVendedor = $derived.by(() => {
    const terminais = data.terminaisAssociados as TerminalAssociado[];

    return terminais.reduce(
        (
            acc: Record<number, TerminalAssociado[]>,
            terminal: TerminalAssociado
        ) => {
            const vendedorId = terminal.vendedor_id;

            if (!acc[vendedorId]) {
                acc[vendedorId] = [];
            }

            acc[vendedorId].push(terminal);

            return acc;
        },
        {} as Record<number, TerminalAssociado[]>
    );
});

  const totalPages = $derived(Math.max(1, Math.ceil(data.total / Number(data.limit))));

  function openTerminal(vendedor: any) {
    terminalTarget = vendedor;
    terminalOpen = true;
}

  function getRowClass(v: any): string {
    if (v.status === 'B') return 'bg-red-50 hover:bg-red-100 border-b border-gray-100';
    if (v.status === 'T') return 'bg-yellow-50 hover:bg-yellow-100 border-b border-gray-100';
    return 'hover:bg-gray-50/60 border-b border-gray-100';
  }

  function formatComissao(v: any) {
    if (v == null || v === '') return '';
    return Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + '%';
  }

  function buildUrl(p: number, extra?: Record<string, string>) {
    const params = new URLSearchParams($page.url.searchParams);
    params.set('page', String(p));
    if (extra) Object.entries(extra).forEach(([k, v]) => v ? params.set(k, v) : params.delete(k));
    return `?${params.toString()}`;
  }

  async function navigateTo(p: number, extra?: Record<string, string>) {
    loading = true;
    await goto(buildUrl(p, extra), { invalidateAll: true, noScroll: true, keepFocus: true });
    loading = false;
  }

  async function openEdit(item: any | null) {
  if (!item) {
    editTarget = null;
    editOpen = true;
    return;
  }

  const fd = new FormData();
  fd.append('vendedor_id', String(item.vendedor_id));

  const res = await fetch('?/detail', {
    method: 'POST',
    body: fd
  });

  const result = deserialize(await res.text());

  console.log('RETORNO DETAIL:', result);

  if (result.type === 'success' && result.data?.vendedor) {
  const vendedor = Array.isArray(result.data.vendedor)
    ? result.data.vendedor[0]
    : result.data.vendedor;

  if (vendedor) {
    editTarget = vendedor;
    editOpen = true;
  } else {
    showToast('Vendedor não encontrado.', 'error');
  }
} else {
  showToast('Erro ao carregar os dados do vendedor.', 'error');
}
}

  async function applyFilter() {
    isDrawerOpen = false;
    await navigateTo(1, {
      nome:        fNome,
      status:      fStatus,
      gerente_id:  fGerente,
      regiao_id:   fRegiao,
      cobrador_id: fCobrador,
    });
  }

  async function clearFilter() {
    fNome = ''; fStatus = ''; fGerente = ''; fRegiao = ''; fCobrador = '';
    isDrawerOpen = false;
    await navigateTo(1, { nome: '', status: '', gerente_id: '', regiao_id: '', cobrador_id: '' });
  }

  async function refresh() {
    loading = true;
    await invalidateAll();
    loading = false;
  
  }

  async function handleSave(payload: any) {
    loading = true; permError = '';
    try {
      const fd = new FormData();
      fd.append('data', JSON.stringify(payload));
      const res  = await fetch('?/save', { method: 'POST', body: fd });
      const json = await res.json().catch(() => null);
      if (json && json.type === 'failure') {
        if (json?.status === 403 || json?.status === 401) {
          showToast('Você não tem permissão para criar ou editar este vendedor.', 'warning');
          editOpen = false;
        } else { showToast('Erro ao salvar.', 'error'); }
        loading = false; return;
      }
      showToast('Vendedor salvo com sucesso.', 'success');
      editOpen = false;
      invalidateAll();
    } catch { showToast('Erro de conexão ao salvar.', 'error'); }
    loading = false;

    
  }

  async function handleDelete(item: any) {
    loading = true; permError = '';
    try {
      const fd = new FormData();
      fd.append('data', JSON.stringify({ vendedor_id: item.vendedor_id }));
      const res  = await fetch('?/delete', { method: 'POST', body: fd });
      const json = await res.json().catch(() => null);
      if (json && json.type === 'failure') {
        if (json?.status === 403 || json?.status === 401) {
          showToast('Você não tem permissão para excluir este vendedor.', 'warning');
        } else { showToast('Erro ao excluir.', 'error'); }
        loading = false; return;
      }
      showToast('Vendedor excluído com sucesso.', 'success');
      editOpen = false;
      invalidateAll();
    } catch { showToast('Erro de conexão ao excluir.', 'error'); }
    loading = false;
  }
</script>

<div class="bg-white dark:bg-gray-800 shadow-md border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden relative w-full max-w-6xl mx-auto flex flex-col h-full">
  <div class="bg-gray-50/30 dark:bg-gray-700/30 px-6 py-4 flex items-center justify-between shrink-0">
    <span class="text-base font-semibold text-gray-800 dark:text-gray-200">Vendedores</span>
    <div class="flex items-center gap-1.5">
      <button onclick={refresh} class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer" title="Atualizar">
        <RefreshCw size={16} />
      </button>
      <button onclick={() => openEdit(null)} class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer" title="Novo Vendedor">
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
      data={sorted}
      columns={[
    { label: 'ID', key: 'vendedor_id', class: 'text-right' },
    { label: 'Nome Impresso', key: 'nome' },
    { label: 'Gerente', key: 'nome_gerente' },
    { label: 'Região', key: 'nome_regiao' },
    { label: 'Cobrador', key: 'nome_cobrador' },
    { label: '', class: 'w-10' },
    { label: 'Terminais', key: 'qtde_terminais', align: 'center' },
    { label: 'Comissão', key: 'comissao', class: 'text-right' },
]}
      bind:sortField bind:sortDir
      onRowDblClick={openEdit}
      {getRowClass}
    >
      {#snippet rowCells(v)}
        <TableBodyCell class="p-0 text-center w-10">
          <button onclick={() => openEdit(v)} title="Editar" class="p-2 text-gray-600 hover:text-blue-600 cursor-pointer"><Edit size={17} /></button>
        </TableBodyCell>
        <TableBodyCell class="py-3 px-2 text-right tabular-nums text-[13px] text-gray-600 dark:text-gray-400 whitespace-nowrap">{v.vendedor_id}</TableBodyCell>
        <TableBodyCell class="py-3 px-2 text-gray-700 dark:text-gray-300 whitespace-nowrap font-medium">{v.nome ?? ''}</TableBodyCell>
        <TableBodyCell class="py-3 px-2 text-[13px] text-gray-600 dark:text-gray-400 whitespace-nowrap">{v.nome_gerente ?? '—'}</TableBodyCell>
        <TableBodyCell class="py-3 px-2 text-[13px] text-gray-600 dark:text-gray-400 whitespace-nowrap">{v.nome_regiao ?? '—'}</TableBodyCell>
        <TableBodyCell class="py-3 px-2 text-[13px] text-gray-600 dark:text-gray-400 whitespace-nowrap">{v.nome_cobrador ?? '—'}</TableBodyCell>

      <!-- Ícone mobile: coluna exclusiva -->
<TableBodyCell class="py-3 px-2 w-10">
    <button
        type="button"
        onclick={() => openTerminal(v)}
        title="Gerenciar terminais"
        class="flex items-center justify-center text-gray-900 hover:text-blue-600 dark:text-gray-200 cursor-pointer"
    >
        <IconDeviceMobileCog size={22} stroke={2} />
    </button>
</TableBodyCell>

<!-- Números dos terminais -->
<TableBodyCell class="py-3 px-2 text-center">
    <span class="text-[13px] text-gray-600 dark:text-gray-400">
        {terminaisPorVendedor[v.vendedor_id]
            ?.map((terminal: TerminalAssociado) => terminal.terminal_id)
            .join(', ') || 'Sem terminais'}
    </span>
</TableBodyCell>
        <TableBodyCell class="py-3 px-2 text-right tabular-nums text-[13px] text-gray-600 dark:text-gray-400 whitespace-nowrap">{formatComissao(v.comissao)}</TableBodyCell>

        <TableBodyCell class="p-0 text-center w-10">
          <button onclick={() => deleteTarget = v} title="Excluir" class="p-2 text-red-500 hover:text-red-700 cursor-pointer"><Trash2 size={15} /></button>
        </TableBodyCell>
      {/snippet}
    </ListContainer>
  </div>

  {#if totalPages > 0}
    <nav class="w-full mt-auto p-4 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700/60 shrink-0 rounded-b-xl">
      <div class="flex flex-col md:flex-row justify-between items-center gap-2 px-1">

        <div class="flex items-center justify-center md:justify-start gap-2 text-xs text-gray-400 dark:text-gray-500 w-full md:w-auto">
          <span>Linhas por página:</span>
          <GenericSelect id="page-size-vendedor" label="" compact={true} value={Number(data.limit)} options={[10,25,50,100].map(s=>({value:s,label:String(s)}))} valueKey="value" labelKey="label" hidePlaceholder={true} customClass="!w-20" on:change={(e)=>navigateTo(1,{limit:String(e.detail)})} />
          <span>
            {(data.page - 1) * Number(data.limit) + 1}–{Math.min(data.page * Number(data.limit), data.total)} de {data.total}
          </span>
        </div>

        <div class="flex justify-center w-full md:w-auto overflow-x-auto text-xs">
          <Pagination
            currentPage={data.page}
            {totalPages}
            onPageChange={(p) => navigateTo(p)}
          />
        </div>

      </div>
    </nav>
  {/if}

  <FilterDrawer
    title="Filtro de Vendedores"
    bind:isVisible={isDrawerOpen}
    isProcessing={loading}
    onApply={applyFilter}
    onClear={clearFilter}
  >
    <div class="space-y-4">
      <FilterField label="Nome" bind:value={fNome} />
      <FilterSelect
        label="Status"
        bind:value={fStatus}
        allLabel="Todos"
        options={[
          { value: 'A', label: 'Ativo' },
          { value: 'B', label: 'Bloqueado' },
          { value: 'T', label: 'Treino' },
        ]}
      />
      <FilterSelect
        label="Gerente"
        bind:value={fGerente}
        allLabel="Todos"
        options={data.gerentes.map((g: any) => ({ value: String(g.gerente_id), label: g.nome }))}
      />
      <FilterSelect
        label="Região"
        bind:value={fRegiao}
        allLabel="Todas"
        options={data.regioes.map((r: any) => ({ value: String(r.regiao_id), label: r.descricao }))}
      />
      <FilterSelect
        label="Cobrador"
        bind:value={fCobrador}
        allLabel="Todos"
        options={data.cobradores.map((c: any) => ({ value: String(c.cobrador_id), label: c.nome }))}
      />
    </div>
  </FilterDrawer>

</div>

{#if editOpen}
  <ModalEdit
    vendedor={editTarget}
    gerentes={data.gerentes}
    regioes={data.regioes}
    cobradores={data.cobradores}
    terminaisAssociados={data.terminaisAssociados}
    equipamentos={data.equipamentos}
    onSave={handleSave}
    onDelete={async (item) => { deleteTarget = item; editOpen = false; }}
    onClose={() => editOpen = false}
  />
{/if}

{#if terminalOpen && terminalTarget}
    <ModalTerminal
        vendedor={terminalTarget}
        equipamentos={data.equipamentos}
        terminaisAssociados={data.terminaisAssociados}
        onSave={async (payload) => {
    const terminaisOriginais = data.terminaisAssociados
        .filter(
            (item: any) =>
                Number(item.vendedor_id) === Number(payload.vendedor_id)
        )
        .map((item: any) => Number(item.terminal_id));

    const fd = new FormData();

    fd.set('data', JSON.stringify({
        vendedor_id: payload.vendedor_id,
        terminaisOriginais,
        terminaisSelecionados: payload.terminais
    }));

    try {
        const response = await fetch('?/salvarTerminais', {
            method: 'POST',
            body: fd
        });

        const result = deserialize(await response.text());

        if (result.type === 'failure') {
           console.error('ERRO COMPLETO:', result);
console.error('DADOS DO ERRO:', result.data);
console.error('MENSAGEM:', result.data?.message);
            const mensagem = result.data?.message;

              showToast(
                  typeof mensagem === 'string'
                      ? mensagem
                      : 'Erro ao salvar os terminais.',
                  'error'
              );
            return;
        }

        showToast('Terminais atualizados com sucesso.', 'success');

        await invalidateAll();

        terminalOpen = false;
        terminalTarget = null;

    } catch (error) {
        console.error('Erro na requisição:', error);
        showToast('Erro de conexão ao salvar os terminais.', 'error');
    }
}}
        onClose={() => {
            terminalOpen = false;
            terminalTarget = null;
        }}
    />
{/if}

{#if deleteTarget}
  <ConfirmDelete
    message={`Excluir Vendedor ${deleteTarget.nome}?`}
    onConfirm={() => { handleDelete(deleteTarget); deleteTarget = null; }}
    onCancel={() => deleteTarget = null}
  />
{/if}

