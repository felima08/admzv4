<script lang="ts">
  import { toasts, dismissToast } from '$lib/stores/toast';
  import X             from 'lucide-svelte/icons/x';
  import CheckCircle2  from 'lucide-svelte/icons/check-circle-2';
  import XCircle       from 'lucide-svelte/icons/x-circle';
  import TriangleAlert from 'lucide-svelte/icons/triangle-alert';
  import Info          from 'lucide-svelte/icons/info';

  const icons = {
    success: CheckCircle2,
    error:   XCircle,
    warning: TriangleAlert,
    info:    Info
  };

  const config: Record<string, { border: string; icon: string; label: string; progress: string }> = {
    success: { border: 'border-l-green-500',  icon: 'text-green-500',  label: 'Sucesso',  progress: 'bg-green-500'  },
    error:   { border: 'border-l-red-500',    icon: 'text-red-500',    label: 'Erro',     progress: 'bg-red-500'    },
    warning: { border: 'border-l-amber-500',  icon: 'text-amber-500',  label: 'Atenção',  progress: 'bg-amber-500'  },
    info:    { border: 'border-l-blue-500',   icon: 'text-blue-500',   label: 'Info',     progress: 'bg-blue-500'   }
  };
</script>

<div class="fixed bottom-5 right-5 z-200 flex flex-col gap-2 items-end pointer-events-none w-80 max-w-[calc(100vw-2.5rem)]">
  {#each $toasts as toast (toast.id)}
    <div
      class="pointer-events-auto w-full rounded-lg border-l-4 shadow-2xl overflow-hidden
             bg-white dark:bg-gray-800
             border border-gray-100 dark:border-gray-700
             {config[toast.type].border}
             toast-in"
    >
      <div class="flex items-start gap-3 px-4 py-3">
        <svelte:component
          this={icons[toast.type]}
          size={20}
          class="shrink-0 mt-0.5 {config[toast.type].icon}"
        />
        <div class="flex-1 min-w-0">
          <p class="text-[10px] font-bold uppercase tracking-widest mb-0.5 {config[toast.type].icon}">
            {config[toast.type].label}
          </p>
          <p class="text-sm text-gray-700 dark:text-gray-200 leading-snug">{toast.message}</p>
        </div>
        <button
          onclick={() => dismissToast(toast.id)}
          class="shrink-0 mt-0.5 rounded p-0.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100
                 dark:hover:text-gray-200 dark:hover:bg-gray-700 cursor-pointer transition-colors"
        >
          <X size={14} />
        </button>
      </div>
      <div class="h-0.5 {config[toast.type].progress} progress-bar" />
    </div>
  {/each}
</div>

<style>
  .toast-in {
    animation: toast-slide 0.28s cubic-bezier(0.34, 1.4, 0.64, 1);
  }
  @keyframes toast-slide {
    from { opacity: 0; transform: translateX(1.5rem) scale(0.96); }
    to   { opacity: 1; transform: translateX(0) scale(1); }
  }

  .progress-bar {
    animation: shrink 3.5s linear forwards;
    transform-origin: left;
  }
  @keyframes shrink {
    from { transform: scaleX(1); }
    to   { transform: scaleX(0); }
  }
</style>
