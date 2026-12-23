<script lang="ts">
  import X        from 'lucide-svelte/icons/x';
  import Download from 'lucide-svelte/icons/download';

  let { data }: { data: any } = $props();

  let downloading  = $state<string | null>(null);
  let comTutorial  = $state(true);

  function fechar() { history.back(); }

  async function baixar(item: any) {
    downloading = item.descricao;
    try {
      const appRes = await fetch('/api/software/app', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });

      if (!appRes.ok) {
        alert('Erro ao baixar o software. O arquivo pode não estar disponível.');
        downloading = null;
        return;
      }

      const appBlob = await appRes.blob();
      triggerDownload(appBlob, item.app ?? 'software.zip');

      if (comTutorial) {
        const tutRes = await fetch('/api/software/tutorial', { method: 'POST' });
        if (tutRes.ok) {
          const tutBlob = await tutRes.blob();
          triggerDownload(tutBlob, 'INSTRUCOES_DE_USO.pdf');
        }
      }
    } catch {
      alert('Erro de conexão ao tentar baixar.');
    }
    downloading = null;
  }

  function triggerDownload(blob: Blob, filename: string) {
    const a   = document.createElement('a');
    a.href    = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }
</script>


<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="fixed inset-0 z-40 bg-black/40" onclick={fechar} role="presentation"></div>


<div class="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
  <div class="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md max-h-[85vh] flex flex-col pointer-events-auto overflow-hidden">

    
    <div class="flex items-center justify-between px-5 py-3.5 border-b border-gray-200 dark:border-gray-700 shrink-0">
      <h2 class="text-sm font-semibold text-gray-800 dark:text-gray-100">Softwares</h2>
      <button onclick={fechar} class="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 cursor-pointer">
        <X size={17} />
      </button>
    </div>

    
    <div class="px-5 py-3 border-b border-gray-100 dark:border-gray-700 shrink-0 flex items-center gap-3">
      <button
        type="button"
        onclick={() => comTutorial = !comTutorial}
        class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors
               {comTutorial ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'}">
        <span class="inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform
                     {comTutorial ? 'translate-x-4' : 'translate-x-0.5'}"></span>
      </button>
      <span class="text-xs text-gray-600 dark:text-gray-400">Baixar manual de instalação</span>
    </div>

    
    <div class="flex-1 overflow-y-auto min-h-0">
      {#if data.softwares.length === 0}
        <p class="py-10 text-center text-gray-400 text-sm">Nenhum software disponível.</p>
      {:else}
        <ul class="divide-y divide-gray-100 dark:divide-gray-700/50">
          {#each data.softwares as item}
            <li class="flex items-center justify-between px-5 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
              <span class="text-sm text-gray-800 dark:text-gray-100">{item.descricao}</span>
              <button
                onclick={() => baixar(item)}
                disabled={!!downloading}
                class="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-xs font-medium rounded-lg cursor-pointer transition-colors shrink-0 ml-4">
                {#if downloading === item.descricao}
                  <span class="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                {:else}
                  <Download size={13} />
                {/if}
                Baixar
              </button>
            </li>
          {/each}
        </ul>
      {/if}
    </div>

  </div>
</div>
