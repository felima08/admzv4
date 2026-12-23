<script lang="ts">
    import '../app.css';
    import Header from '$lib/components/Header.svelte';
    import Sidebar from '$lib/components/Sidebar.svelte';
    import Toast from '$lib/components/ui/Toast/Toast.svelte';
    import { isSidebarOpen } from '$lib/stores/store';
    import { page } from '$app/state';

    // 1. Definimos o tipo exato do objeto data vindo do +layout.server.ts
    type LayoutProps = {
        data: {
            user: {
                name?: string;
                usuario_id: number | null;
                perfil: string | null;
            } | null;
            allowedAcessoIds: number[] | null;
        };
        children: any;
    };

    // 2. Aplicamos o tipo na desestruturação das props
    let { data, children }: LayoutProps = $props();

    let user = $derived(
        data.user
            ? { ...data.user, name: data.user.name || 'Admin' }
            : null
    );

    // 3. O TypeScript agora reconhece data.allowedAcessoIds perfeitamente
    let allowedAcessoIds = $derived(data.allowedAcessoIds ?? null);

    let isLoginPage = $derived(page.url.pathname === '/login');
</script>

<svelte:body class:overflow-hidden={$isSidebarOpen} />

<Toast />

<div class="flex h-dvh flex-col overflow-hidden bg-[#f4f4f4]">

    <Header
        {user}
        title="Administração Geral"
        {allowedAcessoIds}
    />

    <div class="flex flex-1 relative min-h-0">

        {#if !isLoginPage && user}
    <Sidebar allowedAcessoIds={data.allowedAcessoIds} />
{/if}

        <main
            class="flex-1 transition-all duration-200 min-w-0 max-w-full
                   overflow-x-hidden overflow-y-auto
                   pt-2 pb-6 px-2 sm:px-4"
        >
            {@render children()}
        </main>

    </div>
</div>