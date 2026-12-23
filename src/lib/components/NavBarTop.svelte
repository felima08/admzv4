<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/stores';
  import ChevronDown  from 'lucide-svelte/icons/chevron-down';
  import FolderInput  from 'lucide-svelte/icons/folder-input';
  import Monitor      from 'lucide-svelte/icons/monitor';
  import Building2    from 'lucide-svelte/icons/building-2';
  import RefreshCcw   from 'lucide-svelte/icons/refresh-ccw';
  import DollarSign   from 'lucide-svelte/icons/dollar-sign';
  import Landmark     from 'lucide-svelte/icons/landmark';
  import FileText     from 'lucide-svelte/icons/file-text';
  import Settings     from 'lucide-svelte/icons/settings';
  import { navGroups } from '$lib/navItems';
  import type { NavGroup } from '$lib/navItems';

  let { allowedAcessoIds = null }: { allowedAcessoIds: number[] | null } = $props();

  const iconMap: Record<string, any> = {
    'Cadastros':      FolderInput,
    'Terminais':      Monitor,
    'Empresa':        Building2,
    'Movimento':      RefreshCcw,
    'Financeiro':     DollarSign,
    'Conta Corrente': Landmark,
    'Relatórios':     FileText,
    'Administração':  Settings,
  };

  function isAllowed(id: number) {
    if (allowedAcessoIds === null) return true;
    if (id === 0) return false;
    return allowedAcessoIds.includes(id);
  }

  function isGroupVisible(g: NavGroup) {
    if (allowedAcessoIds === null) return true;
    if (!isAllowed(g.acesso_id)) return false;
    return g.subItems.some(s => isAllowed(s.acesso_id));
  }

  function isGroupActive(g: NavGroup) {
    return g.subItems.some(s => $page.url.pathname.startsWith(s.path));
  }

  function isSubActive(path: string) {
    return $page.url.pathname.startsWith(path);
  }

  function navigate(path: string) {
    goto(path);
  }
</script>

<nav class="flex items-stretch h-full">
  {#each navGroups.filter(isGroupVisible) as group}
    {@const GroupIcon = iconMap[group.label]}
    <div class="relative group/nav h-full">
      <button
        class="flex items-center gap-1.5 px-3.5 h-full text-[13px] font-medium tracking-wide transition-colors cursor-pointer whitespace-nowrap
               {isGroupActive(group) ? 'text-white bg-white/15' : 'text-gray-100 hover:text-white hover:bg-white/10'}"
      >
        {#if GroupIcon}
          <GroupIcon size={15} color="white" strokeWidth={1.75} />
        {/if}
        {group.label}
        <ChevronDown size={12} class="opacity-50 mt-px" />
      </button>

      <div class="hidden group-hover/nav:block absolute top-full left-0 min-w-[200px] bg-white shadow-xl border border-gray-200 rounded-b z-[100] py-1">
        {#each group.subItems.filter(s => isAllowed(s.acesso_id)) as sub}
          <button
            onclick={() => navigate(sub.path)}
            class="w-full text-left flex items-center gap-2 px-3.5 py-2.5 text-[13px] transition-colors cursor-pointer whitespace-nowrap
                   {isSubActive(sub.path) ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-700 hover:bg-gray-50 hover:text-black'}"
          >
            {#if sub.icon}
              {@const SubIcon = sub.icon}
              <SubIcon size={15} color="black" strokeWidth={2} />
            {:else}
              <div class="w-4 h-4 shrink-0"></div>
            {/if}
            {sub.label}
          </button>
        {/each}
      </div>
    </div>
  {/each}
</nav>
