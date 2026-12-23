<script lang="ts">
  import { onMount } from 'svelte';
  import ChevronRight from 'lucide-svelte/icons/chevron-right';
  import ChevronDown  from 'lucide-svelte/icons/chevron-down';
  import Save         from 'lucide-svelte/icons/save';
  import X            from 'lucide-svelte/icons/x';
  import Loader       from 'lucide-svelte/icons/loader';

  let { usuario, onClose }: {
    usuario: { usuario_id: number; nome: string; perfil: string };
    onClose: () => void;
  } = $props();

  type AcessoChild = {
    acesso_id:    number;
    name:         string;
    tipo:         string;
    checked:      boolean;
    controle:     number[];
    opts:         { value: number; desc: string }[];
    showDropdown: boolean;
  };

  type AcessoParent = {
    acesso_id:     number;
    name:          string;
    expanded:      boolean;
    checked:       boolean;
    indeterminate: boolean;
    children:      AcessoChild[];
    controle?:     number[];
  };

  const DEFAULT_OPTS = [
    { value: 1, desc: 'Ler' },
    { value: 4, desc: 'Inserir / Alterar' },
    { value: 2, desc: 'Excluir' }
  ];

  let loading = $state(true);
  let saving  = $state(false);
  let erro    = $state('');
  let nodes   = $state<AcessoParent[]>([]);

  function controleFromNumber(c: number): number[] {
    const r: number[] = [];
    if (c & 1) r.push(1);
    if (c & 2) r.push(2);
    if (c & 4) r.push(4);
    return r.length ? r : [1];
  }

  function controleToNumber(c: number[]): number {
    return c.reduce((s, v) => s + v, 0) || 1;
  }

  function controleLabel(child: AcessoChild): string {
    if (!child.checked || child.controle.length === 0) return 'Ações Permitidas';
    return child.opts
      .filter(o => child.controle.includes(o.value))
      .map(o => o.desc)
      .join(', ') || 'Ações Permitidas';
  }

  function getOptsForNode(acesso_id: number, acessoOpts: any[]): { value: number; desc: string }[] {
    const special = acessoOpts.filter((o: any) => o.parent_id == acesso_id);
    if (special.length) {
      return special.map((o: any) => ({ value: Number(o.owner), desc: o.descricao }));
    }
    return DEFAULT_OPTS;
  }

  function updateParent(parent: AcessoParent) {
    const total   = parent.children.length;
    const checked = parent.children.filter(c => c.checked).length;
    parent.checked       = checked === total && total > 0;
    parent.indeterminate = checked > 0 && checked < total;
  }

  function toggleParent(parent: AcessoParent) {
    const next = !(parent.checked || parent.indeterminate);
    parent.checked = next; parent.indeterminate = false;
    parent.children.forEach(child => {
      child.checked  = next;
      child.controle = next ? [1] : [];
    });
  }

  function toggleChild(parent: AcessoParent, child: AcessoChild) {
    child.checked  = !child.checked;
    child.controle = child.checked ? [1] : [];
    updateParent(parent);
  }

  function toggleOpt(child: AcessoChild, value: number) {
    if (value === 1) return; // "Ler" sempre incluso
    if (child.controle.includes(value)) {
      child.controle = child.controle.filter(v => v !== value);
    } else {
      child.controle = [...child.controle, value];
    }
  }

  // Fecha todos os dropdowns ao clicar fora
  function closeAllDropdowns() {
    nodes.forEach(p => p.children.forEach(c => { c.showDropdown = false; }));
  }

  onMount(loadData);

  async function loadData() {
    loading = true; erro = '';
    try {
      const usuarioJson = encodeURIComponent(JSON.stringify(usuario));
      const res = await fetch(`/administracao/usuarios/acesso?usuario_id=${usuario.usuario_id}&usuario=${usuarioJson}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      const acessoOpts: any[] = data.acessoOpts || [];

      nodes = (data.tree || []).map((parent: any) => {
        const children: AcessoChild[] = (parent.submenu || []).map((child: any) => ({
          acesso_id:    child.acesso_id,
          name:         child.name,
          tipo:         child.tipo || '',
          checked:      false,
          controle:     [],
          opts:         getOptsForNode(child.acesso_id, acessoOpts),
          showDropdown: false
        }));
        return {
          acesso_id: parent.acesso_id, name: parent.name,
          expanded: false, checked: false, indeterminate: false, children
        } satisfies AcessoParent;
      });

      // Aplica acessos atuais
      (data.userAccess || []).forEach((acesso: any) => {
        for (const parent of nodes) {
          if (parent.acesso_id === acesso.acesso_id) { parent.checked = true; break; }
          const child = parent.children.find(c => c.acesso_id === acesso.acesso_id);
          if (child) {
            child.checked  = true;
            child.controle = controleFromNumber(acesso.controle);
            updateParent(parent);
            break;
          }
        }
      });

      // Grupos colapsados por padrão (igual ao Angular)
    } catch (e: any) {
      erro = e.message || 'Erro ao carregar permissões';
    } finally {
      loading = false;
    }
  }

  async function handleSave() {
    if (saving) return;
    saving = true;
    const acessos: { acesso_id: number; controle: number }[] = [];

    for (const parent of nodes) {
      const filhos = parent.children.filter(c => c.checked);
      if (filhos.length > 0) {
        if (!acessos.find(a => a.acesso_id === parent.acesso_id))
          acessos.push({ acesso_id: parent.acesso_id, controle: 1 });
        filhos.forEach(child => {
          if (!acessos.find(a => a.acesso_id === child.acesso_id))
            acessos.push({ acesso_id: child.acesso_id, controle: controleToNumber(child.controle) });
        });
      } else if (parent.checked && parent.children.length === 0) {
        acessos.push({ acesso_id: parent.acesso_id, controle: controleToNumber(parent.controle ?? []) });
      }
    }

    const payload = { acesso_id: 9050, action: 'save', data: [{ ...acessos, usuario_id: usuario.usuario_id }] };

    try {
      const res    = await fetch('/administracao/usuarios/acesso', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const result = await res.json();
      if (result.success) { onClose(); }
      else { alert(result.message || 'Erro ao salvar permissões.'); }
    } catch { alert('Erro de comunicação ao salvar.'); }
    finally { saving = false; }
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="fixed inset-0 z-40 bg-black/40" onclick={closeAllDropdowns} role="presentation"></div>

<div class="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
  <div class="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md max-h-[85vh] flex flex-col pointer-events-auto">

    <!-- Header -->
    <div class="flex items-center justify-between px-5 py-3.5 border-b border-gray-200 dark:border-gray-700 shrink-0">
      <h2 class="text-sm font-semibold text-gray-800 dark:text-gray-100">
        Acesso {usuario.nome} ({usuario.perfil})
      </h2>
      <button onclick={onClose} class="p-1 text-gray-400 hover:text-gray-600 cursor-pointer">
        <X size={17} />
      </button>
    </div>

    <!-- Corpo -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <div class="flex-1 overflow-y-auto min-h-0 py-2" onclick={closeAllDropdowns}>

      {#if loading}
        <div class="flex items-center justify-center gap-2 py-12 text-gray-400">
          <Loader size={17} class="animate-spin" /><span class="text-sm">Carregando…</span>
        </div>

      {:else if erro}
        <p class="py-8 text-center text-red-500 text-sm">{erro}</p>

      {:else if nodes.length === 0}
        <p class="py-8 text-center text-gray-400 text-sm">Nenhuma permissão disponível.</p>

      {:else}
        <ul>
          {#each nodes as parent (parent.acesso_id)}
            <li>
              <!-- Linha do pai -->
              <div class="flex items-center gap-2 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/40">
                <button
                  onclick={() => parent.expanded = !parent.expanded}
                  class="text-gray-500 hover:text-gray-700 cursor-pointer w-4 shrink-0"
                >
                  {#if parent.expanded}<ChevronDown size={16} />{:else}<ChevronRight size={16} />{/if}
                </button>

                <input
                  type="checkbox"
                  checked={parent.checked}
                  indeterminate={parent.indeterminate}
                  onchange={() => toggleParent(parent)}
                  class="w-4 h-4 accent-blue-600 cursor-pointer shrink-0"
                />
                <span
                  onclick={() => toggleParent(parent)}
                  class="text-sm font-medium text-gray-800 dark:text-gray-100 cursor-pointer select-none"
                  role="presentation"
                >
                  {parent.name}
                </span>
              </div>

              <!-- Filhos -->
              {#if parent.expanded}
                <ul>
                  {#each parent.children as child (child.acesso_id)}
                    <li class="flex items-center gap-2 pl-12 pr-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/40 border-t border-gray-50 dark:border-gray-700/30">
                      <input
                        type="checkbox"
                        checked={child.checked}
                        onchange={() => toggleChild(parent, child)}
                        class="w-4 h-4 accent-blue-600 cursor-pointer shrink-0"
                      />
                      <span
                        onclick={() => toggleChild(parent, child)}
                        class="text-sm text-gray-700 dark:text-gray-300 cursor-pointer select-none"
                        role="presentation"
                      >
                        {child.name}
                      </span>

                      <!-- Ações Permitidas -->
                      {#if child.tipo === 'C' && child.checked}
                        <div class="relative shrink-0 pl-3">
                          <div class="flex flex-col items-start">
                            <span class="text-xs leading-none text-gray-400 mb-0.5">Ações Permitidas</span>
                            <button
                              onclick={(e) => { e.stopPropagation(); closeAllDropdowns(); child.showDropdown = !child.showDropdown; }}
                              class="flex items-center gap-0.5 text-sm text-gray-700 dark:text-gray-300 cursor-pointer"
                            >
                              <span class="max-w-35 truncate">{controleLabel(child)}</span>
                              <ChevronDown size={12} class="text-gray-400 shrink-0" />
                            </button>
                          </div>

                          {#if child.showDropdown}
                            <div
                              class="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-xl z-60 py-1 min-w-42.5"
                              onclick={(e) => e.stopPropagation()}
                              role="presentation"
                            >
                              {#each child.opts as opt}
                                <label class="flex items-center gap-2.5 px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={child.controle.includes(opt.value)}
                                    disabled={opt.value === 1}
                                    onchange={() => toggleOpt(child, opt.value)}
                                    class="w-3.5 h-3.5 accent-blue-600"
                                  />
                                  <span class="text-sm text-gray-700 dark:text-gray-200">{opt.desc}</span>
                                </label>
                              {/each}
                            </div>
                          {/if}
                        </div>
                      {/if}
                    </li>
                  {/each}
                </ul>
              {/if}
            </li>
          {/each}
        </ul>
      {/if}
    </div>

    <!-- Footer -->
    <div class="shrink-0 px-4 py-3 border-t border-gray-200 dark:border-gray-700">
      <button
        onclick={handleSave}
        disabled={saving || loading}
        class="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-base font-semibold py-2.5 sm:py-1.5 rounded-lg transition-colors cursor-pointer"
      >
        {#if saving}<Loader size={15} class="animate-spin" />Salvando…{:else}<Save size={15} />Salvar{/if}
      </button>
    </div>

  </div>
</div>
