<script lang="ts">
  import ChevronLeft  from 'lucide-svelte/icons/chevron-left';
  import ChevronRight from 'lucide-svelte/icons/chevron-right';

  let { currentPage, totalPages, onPageChange }: {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
  } = $props();

  // Gera a sequência de páginas com reticências: [1, '...', 4, 5, 6, '...', 12]
  let pages = $derived.by(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const result: (number | '...')[] = [1];

    if (currentPage > 3) result.push('...');

    const start = Math.max(2, currentPage - 1);
    const end   = Math.min(totalPages - 1, currentPage + 1);

    for (let i = start; i <= end; i++) result.push(i);

    if (currentPage < totalPages - 2) result.push('...');

    result.push(totalPages);
    return result;
  });
</script>

<div class="flex items-center gap-1">

  <!-- Anterior -->
  <button
    onclick={() => currentPage > 1 && onPageChange(currentPage - 1)}
    disabled={currentPage === 1}
    class="flex items-center gap-1 px-2.5 h-8 rounded-lg text-xs font-medium transition-colors
           border border-gray-200 dark:border-gray-700
           {currentPage === 1
             ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
             : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer'}"
  >
    <ChevronLeft size={14} />
    <span class="hidden sm:inline">Anterior</span>
  </button>

  <!-- Números -->
  {#each pages as p}
    {#if p === '...'}
      <span class="w-8 h-8 flex items-center justify-center text-xs text-gray-400 dark:text-gray-500 select-none">
        &hellip;
      </span>
    {:else}
      <button
        onclick={() => onPageChange(p)}
        class="w-8 h-8 rounded-lg text-xs font-medium transition-colors border
               {p === currentPage
                 ? 'bg-blue-600 text-white border-blue-600 shadow-sm cursor-default'
                 : 'text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer'}"
      >
        {p}
      </button>
    {/if}
  {/each}

  <!-- Próximo -->
  <button
    onclick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
    disabled={currentPage === totalPages || totalPages === 0}
    class="flex items-center gap-1 px-2.5 h-8 rounded-lg text-xs font-medium transition-colors
           border border-gray-200 dark:border-gray-700
           {currentPage === totalPages || totalPages === 0
             ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
             : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer'}"
  >
    <span class="hidden sm:inline">Próximo</span>
    <ChevronRight size={14} />
  </button>

</div>
