
<script module lang="ts">
  let modalCount = 0;

  let originalHtmlOverflow = '';
  let originalBodyOverflow = '';
  let originalBodyPosition = '';
  let originalBodyTop = '';
  let originalBodyWidth = '';
  let originalScrollY = 0;

  function preventOutsideScroll(event: WheelEvent) {
    const target = event.target;

    if (!(target instanceof Element)) return;

    const allowed = target.closest(
      '[data-modal-content], [data-modal-dropdown]'
    );

    if (!allowed) {
      event.preventDefault();
    }
  }

  function preventOutsideKeyboard(event: KeyboardEvent) {
    const target = event.target;

    if (target instanceof Element) {
      const modal = target.closest('[data-modal-content]');

      if (modal) return;
    }

    const keys = [
      'ArrowUp',
      'ArrowDown',
      'PageUp',
      'PageDown',
      'Home',
      'End',
      ' '
    ];

    if (keys.includes(event.key)) {
      event.preventDefault();
    }
  }

  function lockPageScroll() {
    const html = document.documentElement;
    const body = document.body;

    originalHtmlOverflow = html.style.overflow;
    originalBodyOverflow = body.style.overflow;
    originalBodyPosition = body.style.position;
    originalBodyTop = body.style.top;
    originalBodyWidth = body.style.width;

    originalScrollY = window.scrollY;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${originalScrollY}px`;
    body.style.width = '100%';

    document.addEventListener('wheel', preventOutsideScroll, {
      passive: false
    });

    document.addEventListener('keydown', preventOutsideKeyboard);
  }

  function unlockPageScroll() {
    const html = document.documentElement;
    const body = document.body;

    document.removeEventListener('wheel', preventOutsideScroll);
    document.removeEventListener('keydown', preventOutsideKeyboard);

    html.style.overflow = originalHtmlOverflow;

    body.style.overflow = originalBodyOverflow;
    body.style.position = originalBodyPosition;
    body.style.top = originalBodyTop;
    body.style.width = originalBodyWidth;

    window.scrollTo(0, originalScrollY);
  }
</script>

<script lang="ts">
  import { onMount } from 'svelte';
  import type { Snippet } from 'svelte';
  import X from 'lucide-svelte/icons/x';

  let {
    title,
    loading = false,
    onClose,
    children,
    maxWidth = 'max-w-sm',
    maxHeight = 'max-h-[80vh] sm:max-h-[92vh]',
  }: {
    title: string;
    loading?: boolean;
    onClose: () => void;
    children: Snippet;
    maxWidth?: string;
    maxHeight?: string;
  } = $props();

  onMount(() => {
    if (modalCount === 0) {
      lockPageScroll();
    }

    modalCount += 1;

    return () => {
      modalCount -= 1;

      if (modalCount === 0) {
        unlockPageScroll();
      }
    };
  });
</script>

<div class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
  <div
    data-modal-content
    class="bg-white rounded-xl shadow-2xl w-full {maxWidth} flex flex-col {maxHeight} overflow-hidden"
  >
    <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between shrink-0">
      <h3 class="text-base sm:text-sm font-semibold text-gray-800">
        {title}
      </h3>

      <button
        onclick={onClose}
        class="p-1 text-gray-400 hover:text-gray-600 cursor-pointer"
      >
        <X size={17} />
      </button>
    </div>

    {#if loading}
      <div class="h-0.5 w-full bg-blue-50 overflow-hidden relative shrink-0">
        <div class="h-full bg-blue-600 w-1/3 rounded absolute animate-loading"></div>
      </div>
    {/if}

    {@render children()}
  </div>
</div>

<style>
  @keyframes loading {
    0% {
      left: -33%;
    }

    100% {
      left: 100%;
    }
  }

  .animate-loading {
    animation: loading 1.5s infinite linear;
  }
</style>
