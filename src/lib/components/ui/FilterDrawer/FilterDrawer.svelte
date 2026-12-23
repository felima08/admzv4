<script lang="ts">
  import X from 'lucide-svelte/icons/x';
  import type { Snippet } from 'svelte';

  let {
    isVisible = $bindable(false),
    title = "Filtros",
    isProcessing = false,
    children,
    onApply,
    onClear,
    onClose
  }: {
    isVisible: boolean;
    title?: string;
    isProcessing?: boolean;
    children?: Snippet;
    onApply: () => void;
    onClear: () => void;
    onClose?: () => void;
  } = $props();

  function closeDrawer() {
    isVisible = false;
    onClose?.();
  }
</script>

<!-- Backdrop sutil sobre a página inteira -->
<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class="fixed inset-0 z-40 bg-black/25 transition-opacity duration-300
    {isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}"
  onclick={closeDrawer}
></div>

<!-- Painel deslizante da direita da viewport, abaixo da navbar -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class="fixed top-14 bottom-0 w-72 z-50 flex flex-col
    bg-white dark:bg-gray-800 shadow-2xl border-l border-gray-200 dark:border-gray-700"
  style="right: {isVisible ? '0px' : '-300px'}; transition: right 300ms cubic-bezier(0.4,0,0.2,1)"
  onkeydown={(e) => { if (e.key === 'Enter' && !isProcessing) { e.preventDefault(); onApply(); } }}
>
  <div class="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700 shrink-0">
    <h3 class="text-sm font-semibold text-gray-800 dark:text-white">{title}</h3>
    <button
      onclick={closeDrawer}
      class="p-1 text-gray-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition cursor-pointer"
    >
      <X size={16} />
    </button>
  </div>

  <div class="p-4 space-y-4 overflow-y-auto flex-1">
    {#if children}
      {@render children()}
    {/if}

    <!-- Botões aqui DENTRO da div de conteúdo -->
    <div class="flex justify-start gap-2 pt-4">
      <button
        onclick={onApply}
        disabled={isProcessing}
        class="px-4 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 cursor-pointer"
      >
        Buscar
      </button>
      <button
        onclick={onClear}
        disabled={isProcessing}
        class="px-4 py-1.5 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition disabled:opacity-50 cursor-pointer"
      >
        Limpar
      </button>
    </div>
  </div>
</div>