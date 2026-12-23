<script lang="ts">
  let {
    label,
    value     = $bindable(''),
    type      = 'text',
    inputmode,
  }: {
    label:      string;
    value?:     string;
    type?:      string;
    inputmode?: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url';
  } = $props();

  let focused = $state(false);

  const hasValue = $derived(value !== '' && value != null);
  const floated  = $derived(hasValue || focused);
</script>

<div class="relative">
  <input {type} {inputmode} bind:value
    placeholder=" "
    class="w-full bg-transparent border-0 border-b pl-0 pt-5 pb-1 text-sm text-gray-900 focus:outline-none focus:ring-0 transition-colors duration-150
           {focused ? 'border-blue-500' : 'border-gray-300'}"
    onfocus={() => (focused = true)}
    onblur={() => (focused = false)}
  />
  <label class="absolute left-0 pointer-events-none transition-all duration-200 leading-none
                {floated ? '-top-1 text-[11px]' : 'top-6 text-sm'}
                {focused ? 'text-blue-600' : 'text-gray-700'}">
    {label}
  </label>
</div>
