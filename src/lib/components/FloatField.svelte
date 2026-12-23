
<script lang="ts">
  let {
    label,
    value = $bindable<string | number>(''),
    type = 'text',
    required = false,
    maxlength,
    max,
    autofocus = false,
    placeholder,
    inputmode,
    oninput,
    min,
    suffix,
    step,
    disabled = false,
    currency = false
  }: {
    label: string;
    value?: string | number;
    type?: string;
    required?: boolean;
    maxlength?: number;
    max?: number;
    min?: number;
    suffix?: string;
    step?: number | 'any';
    autofocus?: boolean;
    placeholder?: string;
    disabled?: boolean;
    currency?: boolean;
    inputmode?: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url';
    oninput?: (e: Event & { currentTarget: HTMLInputElement }) => void;
  } = $props();

  let focused = $state(false);
  let touched = $state(false);
  let displayValue = $state('');

  const hasValue = $derived(value !== '' && value != null);
  const floated = $derived(hasValue || focused);
  const showError = $derived(touched && required && !hasValue && !focused);


function formatCurrency(value: string | number): string {
  if (value === '' || value == null) return '';

  const number = Number(value);
  if (!Number.isFinite(number)) return '';

  const cents = Math.round(Math.abs(number) * 100);
  const whole = Math.floor(cents / 100);
  const decimal = String(cents % 100).padStart(2, '0');

  const formatted =
    `${whole.toLocaleString('pt-BR')},${decimal}`;

  return `${number < 0 ? '-R$ ' : 'R$ '}${formatted}`;
}

$effect(() => {
  if (currency && !focused) {
    displayValue = formatCurrency(value);
  }
});

function handleInput(
  e: Event & { currentTarget: HTMLInputElement }
) {
  const input = e.currentTarget;

  if (currency) {
    const raw = input.value;
    const negative = raw.includes('-');

    const digits = raw.replace(/\D/g, '');

    if (!digits) {
      value = '';
      displayValue = '';
    } else {
      const cents = Number(digits);
      const amount = cents / 100;

      value = negative ? -amount : amount;
      displayValue = formatCurrency(value);
    }

    input.value = displayValue;
  } else {
    value = input.value;
  }

  oninput?.(e);
}


 
</script>

<div class="relative w-full min-w-0">
  <input
    value={currency ? displayValue : value}
    type={currency ? 'text' : type}
    {maxlength}
    {max}
    {min}
    {step}
    {disabled}
    autofocus={autofocus || undefined}
    placeholder={placeholder ?? ' '}
    inputmode={currency ? 'decimal' : inputmode}
    class="w-full bg-transparent border-0 border-b pl-0 {suffix ? 'pr-6' : 'pr-0'} pt-4 pb-1 text-base sm:text-sm text-gray-900 focus:outline-none focus:ring-0 transition-colors duration-150
      {showError ? 'border-red-400' : focused ? 'border-gray-400' : 'border-gray-300'}"
    oninput={handleInput}
    onfocus={() => (focused = true)}
    onblur={() => {
      focused = false;
      touched = true;

      if (currency) {
        displayValue = formatCurrency(value);
      }
    }}
  />

  {#if suffix && hasValue}
  <span
    class="absolute pointer-events-none text-base sm:text-sm leading-normal text-gray-400"
    style:left={`calc(${String(value ?? '').length}ch + 0.15ch)`}
    style:bottom="0.25rem"
  >
    {suffix}
  </span>
{/if}

  <!-- svelte-ignore a11y_label_has_associated_control -->
  <label
    class="absolute left-0 pointer-events-none transition-all duration-200 leading-none
      {floated ? 'top-0 text-xs sm:text-[11px]' : 'top-5 sm:top-4 text-base sm:text-sm'}
      {showError ? 'text-red-500' : focused ? 'text-gray-900' : 'text-gray-400'}"
  >
    {label}
    {#if required}
      <span>*</span>
    {/if}
  </label>
</div>
