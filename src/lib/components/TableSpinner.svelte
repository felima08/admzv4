<script lang="ts">
  let { visible = true }: { visible?: boolean } = $props();
</script>

<div class="absolute inset-0 z-20 flex items-center justify-center bg-white/70 dark:bg-gray-800/70 backdrop-blur-[1px] transition-opacity duration-150
  {visible ? 'opacity-100' : 'opacity-0 pointer-events-none'}">
  <div class="w-10 h-10 border-4 border-gray-200 dark:border-gray-600 border-t-blue-500 rounded-full animate-spin"></div>
</div>
