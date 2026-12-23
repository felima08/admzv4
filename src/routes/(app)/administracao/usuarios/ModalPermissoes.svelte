<script lang="ts">
  import { onMount } from 'svelte';
  import Save from 'lucide-svelte/icons/save';
  import X from 'lucide-svelte/icons/x';
  import Loader from 'lucide-svelte/icons/loader';
  import ChevronDown from 'lucide-svelte/icons/chevron-down';

  let { usuario, onClose }: {
    usuario: { usuario_id: number; nome: string; perfil: string };
    onClose: () => void;
  } = $props();

  type SubAction = { acesso_id: number; descricao: string; checked: boolean };

  type Node = {
    acesso_id:     number;
    descricao:     string;
    tipo:          string;
    checked:       boolean;
    indeterminate: boolean;
    children:      Node[];
    canWrite:      boolean;
    canDelete:     boolean;
    showDropdown:  boolean;
    collapsed:     boolean;
    subActions:    SubAction[];
  };

  let loading = $state(true);
  let saving  = $state(false);
  let erro    = $state('');
  let tree    = $state<Node[]>([]);

  function decodeHtml(s: string): string {
    return s
      .replace(/&atilde;/g,'ã').replace(/&otilde;/g,'õ').replace(/&ccedil;/g,'ç')
      .replace(/&aacute;/g,'á').replace(/&eacute;/g,'é').replace(/&iacute;/g,'í')
      .replace(/&oacute;/g,'ó').replace(/&uacute;/g,'ú').replace(/&acirc;/g,'â')
      .replace(/&ecirc;/g,'ê').replace(/&ocirc;/g,'ô').replace(/&Atilde;/g,'Ã')
      .replace(/&Otilde;/g,'Õ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
  }

  function parsePermissions(perms: string | null | undefined) {
    const p = perms || '';
    return { canWrite: p.includes('CREATE') || p.includes('UPDATE'), canDelete: p.includes('DELETE') };
  }

  function getActionLabel(child: Node): string {
    if (child.subActions.length > 0) {
      const active = child.subActions.filter(s => s.checked).map(s => s.descricao);
      return ['Ler', ...active].join(', ');
    }
    const parts: string[] = ['Ler'];
    if (child.canWrite)  parts.push('Inserir / Alterar');
    if (child.canDelete) parts.push('Excluir');
    return parts.join(', ');
  }

  function buildPerms(child: Node): string {
    if (child.tipo !== 'C') return '{ACCESS}';
    const parts = ['READ'];
    if (child.canWrite)  { parts.push('CREATE'); parts.push('UPDATE'); }
    if (child.canDelete) parts.push('DELETE');
    return `{${parts.join(', ')}}`;
  }

  const KNOWN_PARENTS: Record<number, string> = {
    1000: 'Cadastros',      2000: 'Terminais',       3000: 'Empresa',
    4000: 'Movimento',      5000: 'Financeiro',       6000: 'Conta Corrente',
    8000: 'Relatórios',     9000: 'Administração'
  };

  function buildTree(items: any[]): Node[] {
    const rootIds     = new Set(items.filter(i => !i.parent_id || i.parent_id === 0).map(i => i.acesso_id));
    const subActIds   = new Set<number>();

    const makeChild = (c: any): Node => {
      const { canWrite, canDelete } = parsePermissions(c.permissions);
      const subActionsRaw = items.filter(g => g.parent_id === c.acesso_id);
      subActionsRaw.forEach(g => subActIds.add(g.acesso_id));
      const subActions: SubAction[] = subActionsRaw.map(g => ({
        acesso_id: g.acesso_id,
        descricao: decodeHtml(g.descricao),
        checked:   !!g.permissions
      }));
      return {
        acesso_id: c.acesso_id, descricao: decodeHtml(c.descricao), tipo: c.tipo,
        checked: !!c.permissions, indeterminate: false, children: [],
        canWrite, canDelete, showDropdown: false, collapsed: false, subActions
      };
    };

    const makeRoot = (item: any): Node => {
      const children   = items.filter(i => i.parent_id === item.acesso_id).map(makeChild);
      const checkedCnt = children.filter(c => c.checked).length;
      return {
        acesso_id: item.acesso_id, descricao: decodeHtml(item.descricao), tipo: item.tipo,
        checked: (children.length > 0 && checkedCnt === children.length) || !!item.permissions,
        indeterminate: checkedCnt > 0 && checkedCnt < children.length,
        children, canWrite: false, canDelete: false, showDropdown: false, collapsed: true, subActions: []
      };
    };

    const roots  = items.filter(i => !i.parent_id || i.parent_id === 0);
    const result = roots.map(makeRoot);

    
    const orphans = items.filter(i => i.parent_id && !rootIds.has(i.parent_id) && !subActIds.has(i.acesso_id));

    const syntheticMap = new Map<number, Node>();
    for (const o of orphans) {
      const parentLabel = KNOWN_PARENTS[o.parent_id];
      if (!parentLabel) continue;
      if (!syntheticMap.has(o.parent_id)) {
        syntheticMap.set(o.parent_id, {
          acesso_id: o.parent_id, descricao: parentLabel, tipo: 'G',
          checked: false, indeterminate: false, children: [],
          canWrite: false, canDelete: false, showDropdown: false, collapsed: true, subActions: []
        });
      }
      syntheticMap.get(o.parent_id)!.children.push(makeChild(o));
    }
    for (const node of syntheticMap.values()) {
      const total = node.children.length;
      const chk   = node.children.filter(c => c.checked).length;
      node.checked       = total > 0 && chk === total;
      node.indeterminate = chk > 0 && chk < total;
    }

    return [...result, ...Array.from(syntheticMap.values())];
  }

  function syncParent(node: Node) {
    if (!node.children.length) return;
    const total   = node.children.length;
    const checked = node.children.filter(c => c.checked).length;
    node.checked       = checked === total;
    node.indeterminate = checked > 0 && checked < total;
  }

  function toggleParent(node: Node) {
    const next = node.indeterminate ? true : !node.checked;
    node.checked = next; node.indeterminate = false;
    node.children.forEach(c => { c.checked = next; });
    tree = tree;
  }

  function toggleChild(parent: Node, child: Node) {
    child.checked = !child.checked;
    if (!child.checked) { child.showDropdown = false; }
    syncParent(parent);
    tree = tree;
  }

  function closeDropdowns() {
    tree.forEach(p => p.children.forEach(c => { c.showDropdown = false; }));
    tree = tree;
  }

  function toggleDropdown(child: Node) {
    const was = child.showDropdown;
    closeDropdowns();
    child.showDropdown = !was;
    tree = tree;
  }

  function buildPayload() {
    const result: { acesso_id: number; perms: string }[] = [];
    for (const parent of tree) {
      const granted = parent.children.filter(c => c.checked);
      if (granted.length > 0 || (parent.checked && parent.children.length === 0)) {
        result.push({ acesso_id: parent.acesso_id, perms: '{ACCESS}' });
        for (const child of granted) {
          result.push({ acesso_id: child.acesso_id, perms: buildPerms(child) });
          for (const sa of child.subActions.filter(s => s.checked)) {
            result.push({ acesso_id: sa.acesso_id, perms: '{ACCESS}' });
          }
        }
      }
    }
    return result;
  }

  onMount(async () => {
    loading = true; erro = '';
    try {
      const res  = await fetch(`/administracao/usuarios/permissoes?usuario_id=${usuario.usuario_id}`);
      const text = await res.text();
      if (!res.ok) { erro = `Erro HTTP ${res.status}`; loading = false; return; }
      const payload = text && text.trim() ? JSON.parse(text) : { data: [] };
      tree = buildTree(payload.data || []);
    } catch (e: any) { erro = e.message || 'Erro ao carregar permissões.'; }
    loading = false;
  });

  async function handleSave() {
    if (saving) return;
    saving = true; erro = '';
    try {
      const res  = await fetch(`/administracao/usuarios/permissoes?usuario_id=${usuario.usuario_id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(buildPayload())
      });
      const data = await res.json();
      if (data.success !== false) { onClose(); return; }
      erro = data.message || 'Erro ao salvar.';
    } catch { erro = 'Erro ao salvar permissões.'; }
    saving = false;
  }
</script>

<div
  class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
  onclick={closeDropdowns}
  role="presentation"
>
  <div
    class="bg-white rounded-xl shadow-2xl w-full max-w-lg flex flex-col h-[68vh] sm:h-[72vh]"
    onclick={(e) => e.stopPropagation()}
    role="presentation"
  >

    <!-- Header -->
    <div class="px-5 py-4 border-b border-gray-200 flex items-center justify-between shrink-0">
      <div>
        <p class="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">Permissões de Acesso</p>
        <h3 class="text-sm font-semibold text-gray-800">{usuario.nome}</h3>
      </div>
      <button
        onclick={onClose}
        class="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 cursor-pointer transition"
      >
        <X size={18} />
      </button>
    </div>

    <!-- Body -->
    {#if loading}
      <div class="flex-1 flex items-center justify-center py-20">
        <Loader size={24} class="animate-spin text-blue-500" />
      </div>

    {:else if erro && !tree.length}
      <div class="flex-1 flex items-center justify-center py-20 text-sm text-red-500">{erro}</div>

    {:else if !tree.length}
      <div class="flex-1 flex flex-col items-center justify-center py-20 gap-2 text-gray-400">
        <span class="text-3xl">🔒</span>
        <p class="text-sm">Nenhuma permissão disponível.</p>
      </div>

    {:else}
      <div class="flex-1 overflow-y-auto divide-y divide-gray-100" onclick={closeDropdowns} role="presentation">
        {#each tree as parent}
          <div>
        
           
            <div
              class="flex items-center gap-3 px-4 py-2.5 sm:py-1.5 bg-gray-50 hover:bg-gray-100 cursor-pointer select-none"
              onclick={(e) => { e.stopPropagation(); if (parent.children.length) { const wasCollapsed = parent.collapsed; tree.forEach(p => { if (p.children.length) p.collapsed = true; }); parent.collapsed = !wasCollapsed; tree = tree; } }}
              role="presentation"
            >
              {#if parent.children.length}
                <ChevronDown
                  size={14}
                  class="text-gray-400 transition-transform duration-200 shrink-0"
                  style="transform: rotate({parent.collapsed ? 0 : 180}deg)"
                />
              {:else}
                <span class="w-3.5 shrink-0"></span>
              {/if}
              <input
                type="checkbox"
                checked={parent.checked}
                indeterminate={parent.indeterminate}
                onclick={(e) => { e.stopPropagation(); toggleParent(parent); }}
                class="w-4 h-4 rounded cursor-pointer accent-blue-600 shrink-0"
              />
              <span class="text-base font-semibold text-gray-700 uppercase tracking-wide flex-1">
                {parent.descricao}
              </span>
            </div>

           
            {#if !parent.collapsed && parent.children.length}
              <div class="divide-y divide-gray-50">
                {#each parent.children as child}
                  <div class="flex items-center gap-3 px-4 py-2 pl-20 hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={child.checked}
                      onchange={() => { toggleChild(parent, child); }}
                      class="w-4 h-4 rounded cursor-pointer accent-blue-600 shrink-0"
                    />
                    <span class="text-base text-gray-600 flex-1">{child.descricao}</span>

                    {#if child.checked && (child.tipo === 'C' || child.subActions.length > 0)}
                      <!-- svelte-ignore a11y_no_static_element_interactions -->
                      <div class="relative" onclick={(e) => e.stopPropagation()} role="presentation">
                        <button
                          type="button"
                          onclick={(e) => { e.stopPropagation(); toggleDropdown(child); }}
                          class="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 border border-blue-200
                                 rounded px-2 py-0.5 hover:bg-blue-100 cursor-pointer transition whitespace-nowrap"
                        >
                          <span>{getActionLabel(child)}</span>
                          <ChevronDown size={10} class="shrink-0" />
                        </button>

                        {#if child.showDropdown}
                     
                          <div
                            class="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-60 py-1 min-w-44"
                            onclick={(e) => e.stopPropagation()}
                            role="presentation"
                          >
                            <label class="flex items-center gap-2.5 px-3 py-2 opacity-50 cursor-not-allowed">
                              <input type="checkbox" checked disabled class="w-3.5 h-3.5 accent-blue-600" />
                              <span class="text-base text-gray-700">Ler</span>
                            </label>
                            {#if child.subActions.length > 0}
                              {#each child.subActions as sa}
                                <label class="flex items-center gap-2.5 px-3 py-2 hover:bg-gray-50 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    bind:checked={sa.checked}
                                    onchange={() => { tree = tree; }}
                                    class="w-3.5 h-3.5 accent-blue-600"
                                  />
                                  <span class="text-base text-gray-700">{sa.descricao}</span>
                                </label>
                              {/each}
                            {:else}
                              <label class="flex items-center gap-2.5 px-3 py-2 hover:bg-gray-50 cursor-pointer">
                                <input
                                  type="checkbox"
                                  bind:checked={child.canWrite}
                                  onchange={() => { tree = tree; }}
                                  class="w-3.5 h-3.5 accent-blue-600"
                                />
                                <span class="text-base text-gray-700">Inserir / Alterar</span>
                              </label>
                              <label class="flex items-center gap-2.5 px-3 py-2 hover:bg-gray-50 cursor-pointer">
                                <input
                                  type="checkbox"
                                  bind:checked={child.canDelete}
                                  onchange={() => { tree = tree; }}
                                  class="w-3.5 h-3.5 accent-blue-600"
                                />
                                <span class="text-base text-gray-700">Excluir</span>
                              </label>
                            {/if}
                          </div>
                        {/if}
                      </div>
                    {/if}
                  </div>
                {/each}
              </div>
            {/if}
          </div>
        {/each}
      </div>

      {#if erro}
        <p class="px-5 py-2 text-sm text-red-500 shrink-0">{erro}</p>
      {/if}

    
      <div class="px-5 py-3 border-t border-gray-200 shrink-0">
        <button
          type="button"
          onclick={handleSave}
          disabled={saving}
          class="w-full py-2.5 sm:py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-base font-medium rounded-lg
                 flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-50"
        >
          {#if saving}<Loader size={14} class="animate-spin" />{:else}<Save size={14} />{/if}
          Salvar Permissões
        </button>
      </div>
    {/if}

  </div>
</div>
