<script lang="ts">
  import Chart from 'chart.js/auto';
  import { goto } from '$app/navigation';
  import Smartphone   from 'lucide-svelte/icons/smartphone';
  import User         from 'lucide-svelte/icons/user';
  import Grid3X3      from 'lucide-svelte/icons/grid-3x3';
  import UserCheck    from 'lucide-svelte/icons/user-check';
  import ArrowUpDown  from 'lucide-svelte/icons/arrow-up-down';
  import Banknote     from 'lucide-svelte/icons/banknote';
  import ShieldCheck  from 'lucide-svelte/icons/shield-check';
  import DollarSign   from 'lucide-svelte/icons/dollar-sign';
  import RefreshCw    from 'lucide-svelte/icons/refresh-cw';
  import Search       from 'lucide-svelte/icons/search';
  import TrendingDown from 'lucide-svelte/icons/trending-down';
  import ReceiptText  from 'lucide-svelte/icons/receipt-text';
  import ChartColumn   from 'lucide-svelte/icons/chart-column';
  import GenericSelect from '$lib/components/ui/GenericSelect/GenericSelect.svelte';

  let showCharts = $state(true);
  let periodoLinha = $state(0);
  let periodoPizza = $state(0);

  let stats = $state({
    qtde_poules: 2931,
    total_apostas: 27692.07,
    total_premios: 10706.42,
    total_comis: 6024.04,
    liquido: 10961.61
  });

  const menuButtons = [
    { label: 'Equipamentos',      icon: Smartphone,   path: '/terminais/equipamentos' },
    { label: 'Vendedores',        icon: User,         path: '/empresa/vendedor' },
    { label: 'Assoc Terminal',    icon: Grid3X3,      path: '/empresa/terminalvendedor' },
    { label: 'Adm Dia',          icon: UserCheck,    path: '/movimento/administracaodiaria' },
    { label: 'Descarga',          icon: ArrowUpDown,  path: '/movimento/descarga' },
    { label: 'Aviso',             icon: Banknote,     path: '/movimento/avisos' },
    { label: 'Apuração',          icon: ShieldCheck,  path: '/movimento/apuracao' },
    { label: 'Lanç. Vendedor',    icon: DollarSign,   path: '/financeiro/lancamentovendedor' },
    { label: 'Proc. Lançamentos', icon: RefreshCw,    path: '/financeiro/processarlancamentos' },
    { label: 'Consulta Deve',     icon: Search,       path: '/financeiro/consultadeve' },
    { label: 'Saída Vendedor',    icon: TrendingDown, path: '/financeiro/saidasvendedor' },
    { label: 'List. Lançamentos', icon: ReceiptText,  path: '/financeiro/listagemdelancamentos' }
  ];

  const periodOptions = [
    { value: 0, label: '5 dias' },
    { value: 1, label: '15 dias' },
    { value: 2, label: '1 mês' },
  ];

  const tabelaDados = [
    { desc: 'Grupo',             valor: 75499.48 },
    { desc: 'Centena',           valor: 60840.99 },
    { desc: 'Milhar e Centena',  valor: 55834.03 },
    { desc: 'Milhar',            valor: 12584.08 },
    { desc: 'Dezena',            valor: 8500.00 }
  ];

  let chartCanvas = $state<HTMLCanvasElement | undefined>(undefined);
  let pizzaCanvas = $state<HTMLCanvasElement | undefined>(undefined);

  $effect(() => {
    if (!chartCanvas || !pizzaCanvas) return;

    const line = new Chart(chartCanvas, {
      type: 'line',
      data: {
        labels: ['14/06', '15/06', '16/06', '17/06', '18/06', '19/06'],
        datasets: [
          { label: 'Vendas',    data: [30000, 33000, 38000, 45000, 35000, 20000], borderColor: '#0056b3', backgroundColor: 'rgba(0,86,179,0.07)', fill: true, tension: 0.4, pointRadius: 3 },
          { label: 'Prêmios',   data: [12000, 15000, 18000, 16000, 19000, 10000], borderColor: '#28a745', tension: 0.4, pointRadius: 3 },
          { label: 'Líquidos',  data: [10000, 12000, 14000, 20000, 10000, 8000],  borderColor: '#333',    tension: 0.4, pointRadius: 3 },
          { label: 'Comissões', data: [6000,  7000,  8000,  9000,  7000,  5000],  borderColor: '#dc3545', tension: 0.4, pointRadius: 3 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'top',
            labels: { boxWidth: 28, boxHeight: 2, padding: 14, font: { size: 15 }, color: '#555' }
          }
        },
        scales: { y: { grid: { color: '#eee' } }, x: { grid: { display: false } } }
      }
    });

    const pizza = new Chart(pizzaCanvas, {
      type: 'pie',
      data: {
        labels: ['Grupo', 'Milhar e Centena', 'Centena', 'Outras'],
        datasets: [{ data: [35, 25, 22, 18], backgroundColor: ['#5b84c4', '#d97d7d', '#7db37d', '#9ca3af'], borderWidth: 2, borderColor: '#fff' }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'top',
            labels: { boxWidth: 12, boxHeight: 12, padding: 10, font: { size: 15 }, color: '#555' }
          }
        }
      }
    });

    return () => {
      line.destroy();
      pizza.destroy();
    };
  });

  const money = (val: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const statCards = [
    { t: 'Qtde. Poules',    get v() { return String(stats.qtde_poules);     }, mono: false },
    { t: 'Total Apostas',   get v() { return money(stats.total_apostas);    }, mono: true  },
    { t: 'Total Prêmios',   get v() { return money(stats.total_premios);    }, mono: true  },
    { t: 'Total Comissões', get v() { return money(stats.total_comis);      }, mono: true  },
    { t: 'Líquido',         get v() { return money(stats.liquido);          }, mono: true  },
  ];
</script>


<div class="font-sans flex flex-col h-full lg:overflow-hidden">

  {#if showCharts}
    
    <div class="flex flex-col gap-2 p-2 lg:flex-1 lg:min-h-0 lg:grid lg:grid-cols-12 lg:gap-3">

      <aside class="order-last lg:order-none lg:col-span-3 lg:flex lg:flex-col lg:min-h-0">
        <div class="bg-[#1a1a1a] py-2.5 px-4 text-white text-sm font-bold uppercase tracking-wider text-center shrink-0">
          Acesso Rápido
        </div>

        <div class="grid grid-cols-2 gap-2 pt-2 sm:grid-cols-3 lg:grid-cols-2 lg:grid-rows-6 lg:flex-1 lg:min-h-0 lg:overflow-hidden">
          {#each menuButtons as btn}
            <button onclick={() => goto(btn.path)} class="flex flex-col items-center justify-center bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 active:scale-95 cursor-pointer group transition-all duration-150 py-4 lg:py-0">
              <svelte:component this={btn.icon} size={26} strokeWidth={1.5} class="text-gray-900 group-hover:text-blue-600 mb-1.5 transition-colors" />
              <span class="text-[11px] font-semibold text-gray-600 group-hover:text-gray-900 uppercase text-center tracking-tight leading-tight px-1 transition-colors">
                {btn.label}
              </span>
            </button>
          {/each}
        </div>

       <button
          onclick={() => showCharts = false}
          class="hidden lg:flex mt-2 self-end bg-[#1a1a1a] text-white p-2 rounded-full w-8 h-8 items-center justify-center shadow-md hover:scale-110 active:scale-95 cursor-pointer transition-all shrink-0"
          title="Esconder gráficos"
        >
          <ChartColumn size={15} />
        </button>
      </aside>

      <main class="order-first lg:order-none lg:col-span-9 flex flex-col gap-2 lg:min-h-0">

        
        <div class="grid grid-cols-2 gap-2 shrink-0 lg:gap-0 lg:grid-cols-5 lg:border lg:border-gray-300 lg:overflow-hidden">
          {#each statCards as card, i}
            <div class="flex flex-col border border-gray-300 lg:border-0 {i < 4 ? 'lg:border-r lg:border-gray-300' : ''} {i === 4 ? 'col-span-2 lg:col-span-1' : ''}">
              <div class="bg-[#1a1a1a] text-white py-2 px-2 text-[10px] font-bold uppercase text-center tracking-wide lg:py-2.5 lg:px-3 lg:text-xs">
                {card.t}
              </div>
              <div class="bg-white py-2.5 px-2 text-center lg:py-3 lg:px-3">
                <span class="text-sm font-bold text-slate-800 {card.mono ? 'tabular-nums' : ''} lg:text-base">
                  {card.v}
                </span>
              </div>
            </div>
          {/each}
        </div>

       
        <div class="flex flex-col gap-2 lg:grid lg:grid-cols-3 lg:flex-1 lg:min-h-0">

          
          <div class="lg:col-span-2 bg-white border border-gray-200 flex flex-col" style="min-height: 300px;">
            <div class="flex justify-center px-4 pt-5 shrink-0">
              <div class="w-28">
                <GenericSelect
                  id="periodo-linha"
                  bind:value={periodoLinha}
                  label="Período"
                  hidePlaceholder={true}
                  options={periodOptions}
                />
              </div>
            </div>

            <div class="flex-1 relative px-2 pb-2" style="min-height: 240px;">
              <canvas bind:this={chartCanvas} class="absolute inset-0"></canvas>
            </div>
          </div>

          <div class="bg-white border border-gray-200 flex flex-col lg:min-h-0">
            <div class="flex justify-center px-3 pt-5 shrink-0">
              <div class="w-28">
                <GenericSelect
                  id="periodo-pizza"
                  bind:value={periodoPizza}
                  label="Período"
                  hidePlaceholder={true}
                  options={periodOptions}
                />
              </div>
            </div>

            <div class="relative shrink-0 px-2" style="height: 200px;">
              <canvas bind:this={pizzaCanvas} class="absolute inset-0"></canvas>
            </div>

            <div class="border-t border-gray-100 lg:flex-1 lg:overflow-y-auto lg:min-h-0">
              <table class="w-full text-left">
                <thead class="bg-gray-50 border-b border-gray-100 lg:sticky lg:top-0">
                  <tr>
                    <th class="py-2 px-3 font-medium text-gray-400 uppercase text-[13px] tracking-wide">Modalidade</th>
                    <th class="py-2 px-3 font-medium text-gray-400 uppercase text-[13px] tracking-wide text-right">Vendas</th>
                  </tr>
                </thead>
                <tbody>
                  {#each tabelaDados as item}
                    <tr class="border-b border-gray-100 hover:bg-blue-50/30 transition-colors">
                      <td class="py-2.5 px-3 text-[15px] text-gray-700">{item.desc}</td>
                      <td class="py-2.5 px-3 text-right text-[13px] tabular-nums font-semibold text-slate-700">{money(item.valor)}</td>
                    </tr>
                  {/each}
                </tbody>
              </table>
            </div>

            <div class="px-3 py-2.5 border-t border-gray-200 flex justify-between items-center bg-gray-50/60 shrink-0">
              <span class="text-[13px] text-gray-500 uppercase font-semibold tracking-wide">Total</span>
              <span class="text-sm font-bold text-slate-800 tabular-nums">{money(212674.58)}</span>
            </div>
          </div>

        </div>

        <div class="lg:hidden pb-1">
          <button
            onclick={() => showCharts = false}
            class="w-full flex items-center justify-center gap-2 bg-[#1a1a1a] text-white py-2.5 rounded-lg text-xs font-semibold"
          >
            <ChartColumn size={13} />
            Ocultar gráficos
          </button>
        </div>

      </main>
    </div>

  {:else}
    <div class="flex flex-col p-3 flex-1 min-h-0">
      <div class="grid grid-cols-2 gap-3 w-full max-w-[750px] mx-auto flex-1 min-h-0 auto-rows-fr">
        {#each menuButtons as btn}
          <button onclick={() => goto(btn.path)} class="bg-white border border-gray-200 rounded-xl shadow-sm flex flex-col items-center justify-center gap-2 hover:shadow-md hover:-translate-y-0.5 transition-all group cursor-pointer">
            <svelte:component this={btn.icon} size={24} strokeWidth={1.4} class="text-gray-700 group-hover:text-blue-600 transition-colors" />
            <span class="text-[11px] font-semibold text-gray-600 uppercase text-center tracking-wide leading-tight">{btn.label}</span>
          </button>
        {/each}
      </div>
    </div>

    <button onclick={() => showCharts = true} class="flex fixed bottom-6 right-6 bg-[#1a1a1a] text-white p-3.5 rounded-full shadow-2xl hover:scale-110 transition-all cursor-pointer items-center justify-center">
      <ChartColumn size={20} />
    </button>
  {/if}

</div>
