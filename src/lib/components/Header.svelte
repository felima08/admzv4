<script lang="ts">
    import { isSidebarOpen } from "$lib/stores/store";
    import Menu         from 'lucide-svelte/icons/menu';
    import Home         from 'lucide-svelte/icons/home';
    import ExternalLink from 'lucide-svelte/icons/external-link';
    import LogoutButton from "./LogoutButton.svelte";
    import NavBarTop    from "./NavBarTop.svelte";

    let { user = null, title = "Administração Geral", allowedAcessoIds = null }: {
        user?: any;
        title?: string;
        allowedAcessoIds?: number[] | null;
    } = $props();

    function toggleSidebar() {
        isSidebarOpen.update((v) => !v);
    }
</script>

<header class="fixed top-0 left-0 right-0 h-14 bg-[#1a1a1a] text-white shadow-md z-40">
    <div class="flex items-center h-full px-4 gap-4">

        <!-- Hamburguer: visível apenas abaixo de 1500px -->
        {#if user}
            <button onclick={toggleSidebar} class="wide:hidden hover:text-gray-300 p-1 transition duration-150 cursor-pointer shrink-0">
                <Menu size={20} />
            </button>
        {/if}

        <!-- Logo / título -->
        <div class="flex items-center gap-2 shrink-0">
            {#if user}
                <a href="/" class="hover:text-gray-400 transition-colors">
                    <Home size={18} />
                </a>
                <div class="h-4 w-[1px] bg-gray-700 mx-1"></div>
            {/if}

            <h1 class="text-lg font-medium tracking-wide ">{title}</h1>

            {#if user}
                <a href="/" target="_blank" rel="noopener noreferrer"
                   class="text-gray-500 hover:text-gray-300 transition-colors cursor-pointer"
                   title="Abrir em nova aba">
                    <ExternalLink size={14} />
                </a>
            {/if}
        </div>

        <!-- Nav + Logout: sempre à direita -->
        <div class="ml-auto flex items-stretch h-full shrink-0">
            {#if user}
                <div class="hidden wide:flex items-stretch h-full overflow-visible">
                    <NavBarTop {allowedAcessoIds} />
                </div>
                <div class="flex items-center pl-2">
                    <LogoutButton />
                </div>
            {/if}
        </div>

    </div>
</header>

<div class="h-12"></div>
