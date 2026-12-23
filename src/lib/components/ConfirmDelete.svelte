<script lang="ts">
  import Trash2        from 'lucide-svelte/icons/trash-2';
  import TriangleAlert from 'lucide-svelte/icons/triangle-alert';

  let { message, onConfirm, onCancel }: {
    message:   string;
    onConfirm: () => void;
    onCancel:  () => void;
  } = $props();
</script>

<div class="fixed inset-0 bg-black/50 z-99 flex items-center justify-center p-4">
  <div class="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-sm">

    <div class="flex flex-col items-center pt-7 pb-2 px-6">
      <div class="w-14 h-14 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-4">
        <TriangleAlert size={28} class="text-red-600 dark:text-red-400" />
      </div>
      <p class="text-sm text-gray-600 dark:text-gray-300 text-center leading-relaxed">{message}</p>
    </div>

    <div class="px-5 py-5 flex justify-center gap-3">
      <button
        onclick={onConfirm}
        class="px-5 py-2 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center gap-1.5 cursor-pointer transition"
      >
        <Trash2 size={14} /> Excluir
      </button>
      <button
        onclick={onCancel}
        class="px-5 py-2 text-sm text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg cursor-pointer transition-colors duration-150"
      >
        Cancelar
      </button>
    </div>

  </div>
</div>
