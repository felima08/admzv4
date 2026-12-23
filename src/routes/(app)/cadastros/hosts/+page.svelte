<script lang="ts">
  import X from 'lucide-svelte/icons/x';
  let { data } = $props();

  function fechar() {
    history.back();
  }
</script>


<div class="fixed inset-0 z-40 bg-black/40" onclick={fechar} role="presentation"></div>


<div class="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
  <div class="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col pointer-events-auto overflow-hidden">

    <!-- Header -->
    <div class="flex items-center justify-between px-5 py-3.5 border-b border-gray-200 dark:border-gray-700 shrink-0">
      <h2 class="text-sm font-semibold text-gray-800 dark:text-gray-100">Hosts</h2>
      <button onclick={fechar} class="p-1 text-gray-400 hover:text-gray-600 cursor-pointer">
        <X size={17} />
      </button>
    </div>

    <!-- Tabela -->
    <div class="flex-1 overflow-y-auto min-h-0">
      {#if data.hosts.length === 0}
        <p class="py-8 text-center text-gray-400 text-sm">Nenhum host encontrado.</p>
      {:else}
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-gray-100 dark:border-gray-700">
              <th class="text-left px-5 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Descrição</th>
              <th class="text-center px-5 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">IP</th>
              <th class="text-right px-5 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Porta</th>
            </tr>
          </thead>
          <tbody>
            {#each data.hosts as host}
              <tr class="border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30">
                <td class="px-5 py-3 text-gray-800 dark:text-gray-100">{host.descricao}</td>
                <td class="px-5 py-3 text-center text-gray-500 dark:text-gray-400 font-mono">{host.host_ip}</td>
                <td class="px-5 py-3 text-right text-gray-500 dark:text-gray-400 font-mono">{host.host_porta}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      {/if}
    </div>

  </div>
</div>
