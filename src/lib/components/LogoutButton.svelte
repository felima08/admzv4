<script lang="ts">
    import LogOut from 'lucide-svelte/icons/log-out';

    let showLogoutModal = $state(false);
    let isProcessing = $state(false);

    function openModal() {
        if (!isProcessing) showLogoutModal = true;
    }

    function closeModal() {
        if (!isProcessing) showLogoutModal = false;
    }

   
    function portal(node: HTMLElement) {
        document.body.appendChild(node);
        return {
            destroy() {
                node.remove();
            }
        };
    }

    function confirmLogout() {
        if (isProcessing) return;
        isProcessing = true;
        showLogoutModal = false;

        console.log("🚀 [LOGOUT] Forçando saída imediata...");

        window.location.href = '/logout';
    }
</script>

<button
    onclick={openModal}
    disabled={isProcessing}
    class="flex h-10 w-10 items-center justify-center rounded hover:bg-gray-800 transition-colors disabled:opacity-50 cursor-pointer"
    title="Sair"
>
    <LogOut size={18} strokeWidth={1.5} />
</button>

{#if showLogoutModal}
    <div use:portal class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999]">
        <div class="bg-white dark:bg-[#1e1e1e] border border-gray-200 dark:border-neutral-800 p-6 rounded-md shadow-xl max-w-sm w-full mx-4 text-black dark:text-white">
            <h3 class="text-base font-bold uppercase tracking-wide mb-2 text-red-500 flex items-center gap-2">
                <LogOut size={18} /> Confirmar Saída
            </h3>
            <p class="text-sm text-gray-600 dark:text-gray-300 mb-6">
                Tem certeza que deseja encerrar sua sessão e sair do sistema?
            </p>

            <div class="flex justify-end gap-3 text-xs font-bold uppercase">
                <button
                    onclick={confirmLogout}
                    disabled={isProcessing}
                    class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition-colors cursor-pointer disabled:opacity-50"
                >
                    {#if isProcessing} Saindo... {:else} Sim, Sair {/if}
                </button>
                <button
                    onclick={closeModal}
                    disabled={isProcessing}
                    class="px-4 py-2 bg-gray-100 dark:bg-neutral-800 hover:bg-gray-200 dark:hover:bg-neutral-700 rounded transition-colors cursor-pointer disabled:opacity-50"
                >
                    Cancelar
                </button>
            </div>
        </div>
    </div>
{/if}
