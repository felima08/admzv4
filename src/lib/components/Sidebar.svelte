<script lang="ts">
  import { page } from "$app/stores";
  import { goto } from "$app/navigation";
  import { isSidebarOpen } from "$lib/stores/store";

  import ChevronDown from 'lucide-svelte/icons/chevron-down';
  import FolderInput from 'lucide-svelte/icons/folder-input';
  import Monitor     from 'lucide-svelte/icons/monitor';
  import Building2   from 'lucide-svelte/icons/building-2';
  import RefreshCcw  from 'lucide-svelte/icons/refresh-ccw';
  import DollarSign  from 'lucide-svelte/icons/dollar-sign';
  import Landmark    from 'lucide-svelte/icons/landmark';
  import FileText    from 'lucide-svelte/icons/file-text';
  import Settings    from 'lucide-svelte/icons/settings';

  import { navGroups } from '$lib/navItems';
  import type { NavGroup } from '$lib/navItems';

  let { allowedAcessoIds = null }: { allowedAcessoIds?: number[] | null } = $props();

  function getIds(): number[] | null {
    if (allowedAcessoIds === null || $page.data.allowedAcessoIds === null) {
      return null;
    }

    if (Array.isArray(allowedAcessoIds)) return allowedAcessoIds;
    if (Array.isArray($page.data.allowedAcessoIds)) return $page.data.allowedAcessoIds;

    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('user_permissions');
      if (stored !== null) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) return parsed;
        } catch {
          if (stored.trim() === '') return [];
          return stored.split(',').map(s => parseInt(s.trim(), 10)).filter(id => !isNaN(id));
        }
      }

      const match = document.cookie.match(/(?:^|; )user_permissions=([^;]*)/);
      if (match) {
        const permsRaw = decodeURIComponent(match[1]);
        if (permsRaw.trim() === '') return [];
        return permsRaw.split(',').map(s => parseInt(s.trim(), 10)).filter(id => !isNaN(id));
      }
    }

    return [];
  }

  let currentAllowedIds = $derived(getIds());

  function isAllowed(id: number): boolean {
    if (currentAllowedIds === null) return true;
    
    if (!id || id === 0) return false;

    if (Array.isArray(currentAllowedIds)) {
      return currentAllowedIds.includes(id);
    }

    return false;
  }

  function isGroupVisible(g: NavGroup): boolean {
    if (currentAllowedIds === null) return true;

    if (Array.isArray(currentAllowedIds) && currentAllowedIds.length === 0) {
      return false;
    }

    const hasChildAccess = g.subItems && g.subItems.length > 0 
      ? g.subItems.some(s => isAllowed(s.acesso_id))
      : isAllowed(g.acesso_id);

    return hasChildAccess;
  }

  let visibleGroups = $derived(
    navGroups.filter(isGroupVisible)
  );

  let openSubMenu = $state<string | null>(null);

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

  function toggleSubMenu(label: string) {
    openSubMenu = openSubMenu === label ? null : label;
  }

  function handleNavigation(path: string) {
    $isSidebarOpen = false;
    goto(path);
  }

  function isActive(path: string) {
    return $page.url.pathname.startsWith(path);
  }
</script>


{#if $isSidebarOpen}
  <div
    onclick={() => ($isSidebarOpen = false)}
    class="fixed inset-0 top-12 bg-black/50 z-40 transition-opacity duration-200 wide:hidden"
  ></div>
{/if}

<nav
  class="fixed left-0 bottom-0 bg-white transition-all duration-200 shadow-xl z-50 border-r border-gray-200 select-none overflow-y-auto wide:hidden"
  style="width: {$isSidebarOpen ? '280px' : '0px'}; top: 3rem;"
>
  {#if $isSidebarOpen}
    <ul class="flex flex-col py-1 divide-y divide-gray-100">

      {#each visibleGroups as item}
        {@const Icon = iconMap[item.label]}

        <li class="w-full">
          <button
            onclick={() => toggleSubMenu(item.label)}
            class="w-full text-left flex items-center px-4 py-3.5 text-gray-700 hover:bg-gray-50 cursor-pointer group transition-colors"
          >
            {#if Icon}
              <Icon
                class="w-5 h-5 mr-4 text-gray-800 group-hover:text-blue-600 transition-colors"
                strokeWidth={1.75}
              />
            {/if}

            <span
              class="text-xs font-bold tracking-wide text-gray-700 group-hover:text-black"
            >
              {item.label}
            </span>

            <ChevronDown
              class="w-4 h-4 text-gray-400 ml-auto transition-transform duration-200"
              style="transform: rotate({openSubMenu === item.label
                ? 180
                : 0}deg);"
            />
          </button>

          {#if openSubMenu === item.label}
            <ul class="bg-gray-50 border-t border-b border-gray-100 py-1">
              {#each item.subItems.filter( (sub) => isAllowed(sub.acesso_id), ) as subItem}
                <li>
                  <button
                    onclick={() => handleNavigation(subItem.path)}
                    class="w-full text-left flex items-center pl-6 pr-4 py-2.5 text-xs font-medium transition-all cursor-pointer
                    {isActive(subItem.path)
                      ? 'text-blue-600 bg-blue-50 font-semibold border-l-4 border-blue-600'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-black'}"
                  >
                    {#if subItem.icon}
                      {@const SubIcon = subItem.icon}

                      <SubIcon
                        size={17}
                        color="black"
                        strokeWidth={2}
                        class="mr-2 shrink-0"
                      />
                    {:else}
                      <div class="w-4 h-4 mr-2 shrink-0"></div>
                    {/if}

                    {subItem.label}
                  </button>
                </li>
              {/each}
            </ul>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
</nav>
