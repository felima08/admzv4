<script lang="ts">
  import SelectField from '$lib/components/SelectField.svelte';

  let {
    label,
    value    = $bindable(''),
    options  = [],
    allLabel,
  }: {
    label:     string;
    value?:    string;
    options:   { value: string; label: string }[];
    allLabel?: string;
  } = $props();

  const allOptions = $derived(
    allLabel
      ? [{ value: '', label: allLabel }, ...options]
      : options
  );
</script>

<SelectField
  {label}
  bind:value
  options={allOptions}
  valueKey="value"
  labelKey="label"
/>
