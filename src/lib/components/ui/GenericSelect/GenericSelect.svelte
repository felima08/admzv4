<script lang="ts">
  import { createEventDispatcher, onMount, tick } from "svelte";
  import ChevronDown from 'lucide-svelte/icons/chevron-down';
  import ChevronUp   from 'lucide-svelte/icons/chevron-up';

  const dispatch = createEventDispatcher();

  export let options: any[] = [];
  export let value: string | number | null = null;
  export let valueKey: string = "value";
  export let labelKey: string = "label";
  export let placeholder: string = "";
  export let disabled: boolean = false;
  export let id: string;
  export let label: string = "";
  export let selectedTextColorClass: string = "text-gray-900 dark:text-white";

  export let customClass: string = "";
  export let hidePlaceholder: boolean = false;
  export let compact: boolean = false;

  $: combinedClass = `relative w-full ${customClass} ${$$props.class || ""}`.trim();

  let isOpen = false;
  let isInternalFocused = false;
  let selectedText = placeholder;
  let containerRef: HTMLElement;
  let optionsListRef: HTMLUListElement;

  let optionsOpenDirection: "down" | "up" = "down";
  const MAX_OPTIONS_HEIGHT = 250;

  $: isLabelUp = isOpen || (value !== null && value !== undefined && value !== "");
  $: isColorActive = isOpen || isInternalFocused;

  $: {
    if (options && options.length > 0) {
      const selectedOption = options.find((o) => o && o[valueKey] === value);
      selectedText = selectedOption ? selectedOption[labelKey] : placeholder;
    } else {
      selectedText = placeholder;
    }
  }

  const baseInputClasses = `
    w-full h-10
    bg-transparent
    px-1 pt-2.5 pb-1
    text-base text-gray-700 dark:text-gray-100
    border-0 border-b-2
    outline-none focus:ring-0
    transition-colors duration-200
    disabled:opacity-50
  `;

  $: inputClasses = `
    ${baseInputClasses}
    ${isColorActive ? "border-blue-900 dark:border-blue-400" : "border-gray-400 dark:border-gray-500"}
  `;

  $: labelClasses = `
    absolute left-1 transition-all duration-200 pointer-events-none text-base
    ${isLabelUp ? "top-[-1rem] text-[0.8rem]" : "top-1/2 -translate-y-1/2"}
    ${isColorActive ? "text-blue-900 dark:text-blue-400 font-semibold" : "text-gray-600 dark:text-gray-400"}
  `;

  async function toggleOpen() {
    if (disabled) return;
    isOpen = !isOpen;
    if (isOpen) {
      await tick();
      if (containerRef) {
        const rect = containerRef.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;
        if (spaceBelow < MAX_OPTIONS_HEIGHT && spaceAbove > MAX_OPTIONS_HEIGHT) {
          optionsOpenDirection = "up";
        } else if (spaceBelow < 150 && spaceAbove > spaceBelow) {
          optionsOpenDirection = "up";
        } else {
          optionsOpenDirection = "down";
        }
      }
    }
  }

  function selectOption(optionValue: string | number | null) {
    value = optionValue;
    isOpen = false;
    dispatch("change", value);
  }

  onMount(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef && !containerRef.contains(event.target as Node)) {
        isOpen = false;
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  });
</script>

<div class={combinedClass} bind:this={containerRef}>
  <button
    type="button"
    {id}
    on:click={toggleOpen}
    on:focus={() => {
      isInternalFocused = true;
      dispatch("focus");
    }}
    on:blur={() => {
      isInternalFocused = false;
      dispatch("blur");
    }}
    {disabled}
    style={compact ? "height:1.75rem;padding:0 2rem 0 0.25rem;font-size:0.875rem;display:flex;align-items:center;" : ""}
    class="{inputClasses} text-left truncate pr-8"
    aria-expanded={isOpen}
    aria-labelledby={id}
  >
    <span class={value === null || value === undefined || value === "" ? "text-gray-400 dark:text-gray-500" : selectedTextColorClass}>
      {selectedText}
    </span>
  </button>

  <label for={id} class={labelClasses}>
    {label}
  </label>

  <div class="absolute right-2 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500 pointer-events-none flex items-center justify-center">
    {#if isOpen}
      <ChevronUp class="h-4 w-4" />
    {:else}
      <ChevronDown class="h-4 w-4" />
    {/if}
  </div>

  {#if isOpen}
    <ul
      bind:this={optionsListRef}
      class="absolute z-[60] w-full bg-white dark:bg-gray-700 shadow-xl rounded-md overflow-auto max-h-60 border-gray-300 dark:border-gray-600 border 
      {optionsOpenDirection === 'up' ? 'bottom-full mb-1' : 'top-full mt-1'}"
    >
      {#if !hidePlaceholder}
        <li
          on:click={() => selectOption(null)}
          class="p-2 cursor-pointer text-sm text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-600
          {value === null || value === undefined || value === '' ? 'bg-gray-100 dark:bg-gray-600 font-medium' : ''}"
        >
          {placeholder}
        </li>
      {/if}

      {#if options && options.length > 0}
        {#each options as option (option[valueKey])}
          {#if option}
            <li
              on:click={() => selectOption(option[valueKey])}
              class="p-2 cursor-pointer text-sm text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-600 
              {value === option[valueKey] ? 'bg-gray-100 dark:bg-gray-600 font-medium' : ''}"
            >
              {option[labelKey]}
            </li>
          {/if}
        {/each}
      {/if}
    </ul>
  {/if}
</div>