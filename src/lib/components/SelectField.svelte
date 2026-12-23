<script lang="ts">
  import { onMount, tick } from 'svelte';
  import ChevronDown from 'lucide-svelte/icons/chevron-down';
  import ChevronUp   from 'lucide-svelte/icons/chevron-up';

  let {
    label,
    value    = $bindable<string | number | null>(null),
    options  = [],
    valueKey = 'value',
    labelKey = 'label',
    disabled = false,
    id       = Math.random().toString(36).slice(2),
    onchange,
  }: {
    label:     string;
    value?:    string | number | null;
    options:   any[];
    valueKey?: string;
    labelKey?: string;
    disabled?: boolean;
    id?:       string;
    onchange?: (val: string | number | null) => void;
  } = $props();

  let isOpen    = $state(false);
  let isFocused = $state(false);
  let dropUp    = $state(false);
  let dropLeft  = $state(0);
  let dropTop   = $state(0);
  let dropBot   = $state(0);
  let dropWidth = $state(0);

  let container: HTMLDivElement | undefined;
  let buttonEl: HTMLButtonElement | undefined;
  let listEl: HTMLElement | null = null;

  const hasValue = $derived(
    value !== null && value !== undefined && value !== ""
);

const isActive = $derived(isOpen || isFocused);
const floated = $derived(hasValue || isActive);
  const selectedLabel = $derived(
    options.find((o: any) => o[valueKey] === value)?.[labelKey] ?? ''
  );

  function calcPosition() {
    if (!buttonEl) return false;
    const r     = buttonEl.getBoundingClientRect();
    const below = window.innerHeight - r.bottom;
    const above = r.top;
    dropUp = below < 250 && above > below;
    dropLeft  = r.left;
    dropWidth = Math.max(r.width, 75);
    dropTop   = r.bottom + 4;
    dropBot   = window.innerHeight - r.top + 4;
    return true;
  }

  async function toggleOpen() {
    if (disabled) return;
    if (!isOpen) {
      if (!calcPosition()) return;
      isOpen = true;
    } else {
      isOpen = false;
    }
  }

  function select(val: string | number | null) {
    value  = val;
    isOpen = false;
    onchange?.(val);
  }

  function portal(node: HTMLElement) {
    listEl = node;
    document.body.appendChild(node);
    return {
      destroy() {
        listEl = null;
        node.remove();
      }
    };
  }

  onMount(() => {
    const onClickOutside = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!container?.contains(t) && !listEl?.contains(t)) {
        isOpen = false;
      }
    };
    const onReposition = () => { if (isOpen) calcPosition(); };

    document.addEventListener('click', onClickOutside);
    window.addEventListener('scroll', onReposition, true);
    window.addEventListener('resize', onReposition);
    return () => {
      document.removeEventListener('click', onClickOutside);
      window.removeEventListener('scroll', onReposition, true);
      window.removeEventListener('resize', onReposition);
    };
  });
</script>

<div class="relative w-full min-w-0" bind:this={container}>
  <button
    type="button"
    {id}
    bind:this={buttonEl}
    onclick={toggleOpen}
    onfocus={() => isFocused = true}
    onblur={() => isFocused = false}
    {disabled}
    aria-expanded={isOpen}
    class="w-full bg-transparent border-0 border-b pl-0 pt-6 pb-1 pr-5 text-base sm:text-sm sm:pt-5 text-gray-900 text-left truncate
           focus:outline-none focus:ring-0 transition-colors duration-150 cursor-pointer
           disabled:opacity-50 disabled:cursor-not-allowed
           {isActive ? 'border-gray-400' : 'border-gray-300'}"
  >
    {selectedLabel}
  </button>

  <label
    for={id}
    class="absolute left-0 pointer-events-none transition-all duration-200 leading-none
           {floated ? '-top-2 text-xs sm:text-[11px]' : 'top-1 sm:top-1 text-base sm:text-sm'}
           {isActive ? 'text-gray-900' : 'text-gray-400'}"
  >
    {label}
  </label>

  <div class="absolute right-0 bottom-2 pointer-events-none text-gray-400">
    {#if isOpen}<ChevronUp size={13} />{:else}<ChevronDown size={13} />{/if}
  </div>
</div>

{#if isOpen}
  <ul
  use:portal
  data-modal-dropdown
  style="position:fixed;z-index:9999;left:{dropLeft}px;width:{dropWidth}px;{dropUp ? `bottom:${dropBot}px` : `top:${dropTop}px`}"
  class="bg-white shadow-lg rounded-lg overflow-auto max-h-56 border border-gray-200"
>
    {#each options as opt (opt[valueKey])}
      <li
        onclick={(e) => { e.stopPropagation(); select(opt[valueKey]); }}
        class="px-3 py-3 sm:py-2 text-base sm:text-sm cursor-pointer
               {value === opt[valueKey]
                 ? 'bg-blue-50 text-blue-700 font-medium'
                 : 'text-gray-800 hover:bg-gray-50'}"
      >
        {opt[labelKey]}
      </li>
    {/each}
  </ul>
{/if}
