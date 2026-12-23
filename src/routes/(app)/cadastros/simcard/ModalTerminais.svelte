<script lang="ts">
  import X  from 'lucide-svelte/icons/x';


  let { simcard_id, iccid, onClose }: {
    simcard_id: number;
    iccid:      string;
    onClose:    () => void;
  } = $props();

  let loading   = $state(true);
  let terminais = $state<any[]>([]);

  $effect(() => {
    fetch(`/api/simcard/terminais?simcard_id=${simcard_id}`)
      .then(r => r.json())
      .then(d => { terminais = d; loading = false; })
      .catch(() => { loading = false; });
  });
</script>

<div class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
  <div class="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl overflow-y-auto max-h-[90vh]">

    <div class="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
      <div>
        <h3 class="text-sm font-semibold text-gray-800 dark:text-gray-100">Terminais</h3>
        <p class="text-sm text-gray-400">SimCard {simcard_id} — {iccid}</p>
      </div>
      <button onclick={onClose} class="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 cursor-pointer">
        <X size={17} />
      </button>
    </div>

    {#if loading}
      <div class="h-0.5 w-full bg-blue-50 overflow-hidden relative">
        <div class="h-full bg-blue-600 w-1/3 rounded absolute animate-loading"></div>
      </div>
    {/if}

    <div class="overflow-auto max-h-[60vh]">
      <div class="overflow-x-auto">
        <table class="w-full text-base border-collapse min-w-[500px]">
          <thead>
            <tr class="border-b border-gray-100 dark:border-gray-700/50 select-none">
              <th class="py-2 px-3 text-right font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">Terminal ID</th>
              <th class="py-2 px-3 text-right font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">Nº Série</th>
              <th class="py-2 px-3 text-left font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">Vendedor</th>
              <th class="py-2 px-3 text-right font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">SimCard</th>
              <th class="py-2 px-3 text-center font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">Status</th>
            </tr>
          </thead>
          <tbody class="text-gray-700 dark:text-gray-300">
            {#if terminais.length === 0 && !loading}
              <tr>
                <td colspan="5" class="py-10 text-center text-gray-400">Nenhum terminal associado.</td>
              </tr>
            {:else}
              {#each terminais as t}
                <tr class="border-b border-gray-100 dark:border-gray-700/40 hover:bg-gray-50/60 dark:hover:bg-gray-700/40 transition-colors">
                  <td class="py-2 px-3 text-right tabular-nums text-base text-gray-600 dark:text-gray-400">{t.terminal_id}</td>
                  <td class="py-2 px-3 text-right font-mono tabular-nums text-base text-gray-600 dark:text-gray-400">{t.serial_number}</td>
                  <td class="py-2 px-3">{t.nome_vendedor ?? ''}</td>
                  <td class="py-2 px-3 text-right tabular-nums text-base text-gray-600 dark:text-gray-400">{t.simcard_id}</td>
                  <td class="py-2 px-3 text-center">{t.status ?? ''}</td>
                </tr>
              {/each}
            {/if}
          </tbody>
        </table>
      </div>
    </div>

  </div>
</div>

<style>
  @keyframes loading { 0% { left: -33%; } 100% { left: 100%; } }
  .animate-loading { animation: loading 1.5s infinite linear; }
</style>
