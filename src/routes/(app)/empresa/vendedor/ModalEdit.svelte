<script lang="ts">

  import Save from "lucide-svelte/icons/save";
  import Trash2 from "lucide-svelte/icons/trash-2";
  import RotateCcw from "lucide-svelte/icons/rotate-ccw";
  import Percent from "lucide-svelte/icons/percent";
  import Wallet from "lucide-svelte/icons/wallet";
  import Monitor from "lucide-svelte/icons/monitor";
  import Contact from "lucide-svelte/icons/contact";
  import FileText from "lucide-svelte/icons/file-text";
  import NotebookPen from "lucide-svelte/icons/notebook-pen";
  import FloatField from "$lib/components/FloatField.svelte";
  import SelectField from "$lib/components/SelectField.svelte";
  import ModalShell from "$lib/components/ModalShell.svelte";
  

  let {
    vendedor,
    gerentes,
    regioes,
    cobradores,
    terminaisAssociados = [],
    equipamentos = [],
    onSave,
    onDelete,
    onClose,
}: {
    vendedor: any | null;
    gerentes: any[];
    regioes: any[];
    cobradores: any[];
    terminaisAssociados: any[];
    equipamentos: any[];
    onSave: (payload: any) => Promise<void>;
    onDelete: (item: any) => Promise<void>;
    onClose: () => void;
} = $props();

 const isEdit = $derived(!!vendedor?.vendedor_id);

 type TerminalAssociado = {
    id: number;
    vendedor_id: number;
    nome_vendedor: string;
    terminal_id: number;
    serial_number: string;
    iccid: string;
    status: string;
    update_tables: string;
};

 const vendedorTerminais = $derived(
    (terminaisAssociados as TerminalAssociado[]).filter(
        (terminal: TerminalAssociado) =>
            Number(terminal.vendedor_id) === Number(vendedor?.vendedor_id)
    )
);

const title = $derived(
  isEdit
    ? `Editar Vendedor #${vendedor.vendedor_id}`
    : "Novo Vendedor"
);

  let loading = $state(false);
  let activeSection = $state<string | null>(null);

  const sections = [
    {
      id: "commissions",
      title: "Comissões",
      icon: Percent,
    },
    {
      id: "finance",
      title: "Financeiro",
      icon: Wallet,
    },
    ...(isEdit
      ? [
          {
            id: "terminals",
            title: "Terminais",
            icon: Monitor,
          },
        ]
      : []),
    {
      id: "personal",
      title: "Pessoal",
      icon: Contact,
    },
    {
      id: "reports",
      title: "Relatórios",
      icon: FileText,
    },
    {
      id: "notes",
      title: "Anotações",
      icon: NotebookPen,
    },
  ];

  const sectionTitle = $derived(
    sections.find((section) => section.id === activeSection)?.title ?? ""
  );

  function onlyDigits(value: string | number | null | undefined) {
    return String(value ?? "").replace(/\D/g, "");
  }

  function formatCep(value: string | number | null | undefined) {
    const digits = onlyDigits(value).slice(0, 8);
    if (digits.length <= 5) return digits;
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  }

  function formatTelefone(value: string | number | null | undefined) {
    const digits = onlyDigits(value).slice(0, 10);
    if (digits.length <= 2) return digits ? `(${digits}` : "";
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}${
      digits.length > 6 ? `-${digits.slice(6)}` : ""
    }`;
  }

  function formatPercentValue(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") {
    return "";
  }

  return String(value)
    .trim()
    .replace(",", ".")
    .replace(/(\.\d*?[1-9])0+$/, "$1")
    .replace(/\.0+$/, "");
}

  function formatCelular(value: string | number | null | undefined) {
    const digits = onlyDigits(value).slice(0, 11);
    if (digits.length <= 2) return digits ? `(${digits}` : "";
    if (digits.length <= 3) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    }
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 3)} ${digits.slice(
      3,
      7
    )}${digits.length > 7 ? `-${digits.slice(7)}` : ""}`;
  }

  function initForm() {
    return {
      vendedor_id: vendedor?.vendedor_id ?? null,
      nome: vendedor?.nome ?? "",
      nome_impresso: vendedor?.nome_impresso ?? "",
      senha: String(vendedor?.senha ?? ""),
      status: vendedor?.status ?? "A",
      comissao: vendedor?.comissao ?? "",
      gerente_id: vendedor?.gerente_id ?? "",
      regiao_id: vendedor?.regiao_id ?? "",
      cobrador_id: vendedor?.cobrador_id ?? "",
      comissao_gerente: formatPercentValue(vendedor?.comissao_gerente),
      comissao_cobrador: formatPercentValue(vendedor?.comissao_cobrador),
      retencao_comissao: formatPercentValue(vendedor?.retencao_comissao),
      periodo_liberar_retencao: Number(vendedor?.periodo_liberar_retencao ?? 0),
      comissao_retida: vendedor?.comissao_retida ?? '',
      sobrelucro: vendedor?.sobrelucro ?? "",
      limite_credito: Number(vendedor?.limite_credito ?? 0),
      limite_venda: Number(vendedor?.limite_venda ?? 0),
      limite_saida: Number(vendedor?.limite_saida ?? 0),
      bonus_aposta: vendedor?.bonus_aposta ?? "",
      emprestimo: Number(vendedor?.emprestimo ?? 0),
      saldo: Number(vendedor?.saldo ?? 0),
      tolerancia: Number(vendedor?.tolerancia ?? 0),
      brinde_minimo: Number(vendedor?.brinde_minimo ?? 0),
      codigo_extra: vendedor?.codigo_extra ?? "",
       brinde: Number(vendedor?.brinde ?? 0),
     auth_premio:vendedor?.auth_premio === true || Number(vendedor?.auth_premio ?? 0) === 1,
     venda_online:vendedor?.venda_online === true || Number(vendedor?.venda_online ?? 0) === 1,
      deve_inicial: Number(vendedor?.deve_inicial ?? 0),
      qtd_resultados: Number(vendedor?.qtd_resultados ?? 0),
      qtd_movimento: Number(vendedor?.qtd_movimento ?? 0),
      qtd_folhinha: Number(vendedor?.qtd_folhinha ?? 0),
      consulta_premios: Number(vendedor?.consulta_premios ?? 0),
      reprint: vendedor?.reprint ?? false,
      nome_completo: vendedor?.nome_completo ?? "",
      endereco: vendedor?.endereco ?? "",
      bairro: vendedor?.bairro ?? "",
      cidade: vendedor?.cidade ?? "",
      cep: formatCep(vendedor?.cep),
      telefone: formatTelefone(vendedor?.telefone),
      telefone_celular: formatCelular(vendedor?.telefone_celular),
      tipo_relatorio: Number(vendedor?.tipo_relatorio ?? 0),
      follow_up: vendedor?.follow_up
        ? (() => {
            try {
              return decodeURIComponent(vendedor.follow_up);
            } catch {
              return vendedor.follow_up;
            }
          })()
        : "",
    };
  }

  let form = $state(initForm());

  $effect(() => {
    if (vendedor?.vendedor_id) {
      form = initForm();
    }
  });

  function handleClear() {
    form.vendedor_id = null;
    form.nome = "";
    form.nome_impresso = "";
    form.senha = "";
    form.status = "A";
    form.comissao = "";
    form.gerente_id = "";
    form.regiao_id = "";
    form.cobrador_id = "";
    form.comissao_gerente = "";
    form.comissao_cobrador = "";
    form.retencao_comissao = "";
    form.periodo_liberar_retencao = 0;
    form.comissao_retida = 0;
    form.sobrelucro = "";
    form.bonus_aposta = "";
    form.limite_credito = 0;
    form.limite_venda = 0;
    form.limite_saida = 0;
    form.emprestimo = 0;
    form.saldo = 0;
    form.tolerancia = 0;
    form.brinde_minimo = 0;
    form.codigo_extra = "";
    form.brinde = 0;
    form.auth_premio = false;
    form.venda_online = false;
    form.deve_inicial = 0;
    form.qtd_resultados = 0;
    form.qtd_movimento = 0;
    form.qtd_folhinha = 0;
    form.consulta_premios = 0;
    form.reprint = false;
    form.nome_completo = "";
    form.endereco = "";
    form.bairro = "";
    form.cidade = "";
    form.cep = "";
    form.telefone = "";
    form.telefone_celular = "";
    form.tipo_relatorio = 0;
    form.follow_up = "";
  }

  const mul100 = (v: number | string) => Math.round(Number(v) * 100);

  function limitPercent(
    field:
      | "comissao"
      | "comissao_gerente"
      | "comissao_cobrador"
      | "sobrelucro"
      | "bonus_aposta"
      | "retencao_comissao",
      
    e: Event
  ) {
    const input = e.currentTarget as HTMLInputElement;

    if (input.value === "") {
      form[field] = "";
      return;
    }

    let value = input.value.replace(",", ".");
    value = value.replace(/[^0-9.]/g, "");
    const parts = value.split(".");
    if (parts.length > 2) {
      value = parts[0] + "." + parts.slice(1).join("");
    }

    let numericValue = Number(value);
    if (numericValue > 100) {
      value = "100";
      numericValue = 100;
    }

    input.value = value;
    form[field] = numericValue;
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (loading) return;
    loading = true;

    try {
      const payload = {
        vendedor_id: form.vendedor_id,
        deve_inicial: mul100(form.deve_inicial),
        main: {
          nome: form.nome,
          senha: form.senha,
          status: form.status,
          comissao: Number(form.comissao || 0),
          gerente_id: form.gerente_id || null,
          regiao_id: form.regiao_id || null,
          cobrador_id: form.cobrador_id || null,
          comissao_gerente: mul100(form.comissao_gerente),
          comissao_cobrador: mul100(form.comissao_cobrador),
          brinde_minimo: mul100(form.brinde_minimo),
          codigo_extra: form.codigo_extra,
          brinde: Number(form.brinde),
          auth_premio: form.auth_premio ? 1 : 0,
          venda_online: form.venda_online ? 1 : 0,
        },
        finance: {
          sobrelucro: Number(form.sobrelucro || 0),
          limite_credito: mul100(form.limite_credito),
          limite_venda: mul100(form.limite_venda),
          limite_saida: mul100(form.limite_saida),
          bonus_aposta: Number(form.bonus_aposta || 0),
          emprestimo: mul100(form.emprestimo),
          saldo: mul100(form.saldo),
          tolerancia: Number(form.tolerancia || 0),
          periodo_liberar_retencao: Number(form.periodo_liberar_retencao),
          retencao_comissao: Number(form.retencao_comissao || 0),
          comissao_retida: Number(form.comissao_retida || 0),
        },
        personal: {
          nome_completo: form.nome_completo,
          endereco: form.endereco,
          bairro: form.bairro,
          cidade: form.cidade,
          cep: onlyDigits(form.cep),
          telefone: onlyDigits(form.telefone),
          telefone_celular: onlyDigits(form.telefone_celular),
        },
        notes: {
          follow_up: form.follow_up,
        },
        reports: {
          qtd_resultados: Number(form.qtd_resultados),
          qtd_movimento: Number(form.qtd_movimento),
          qtd_folhinha: Number(form.qtd_folhinha),
          consulta_premios: Number(form.consulta_premios),
          reprint: form.reprint ? 1 : 0,
        },
      };

      await onSave(payload);
    } finally {
      loading = false;
    }
  }
</script>

<ModalShell {title} {loading} {onClose} maxWidth="max-w-xl">
  <form
    onsubmit={handleSubmit}
    class="flex flex-col flex-1 min-h-0 overflow-hidden"
  >
    <div class="px-4 sm:px-5 py-4 sm:py-5 overflow-y-auto flex-1 min-h-0 space-y-5">
      <section class="space-y-3">
  <h3 class="text-sm font-semibold text-gray-800">Dados principais</h3>



  <!-- Código e Nome Ticket lado a lado -->
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-3">
    <FloatField
      label="Cód do Vendedor"
      bind:value={form.vendedor_id}
      disabled={isEdit}
      type="text"
      inputmode="numeric"
      required
      oninput={(e: Event) => {
        const input = e.currentTarget as HTMLInputElement;
        input.value = input.value.replace(/\D/g, "");
        form.vendedor_id = input.value ? Number(input.value) : null;
      }}
    />

    <FloatField
      label="Nome Ticket"
      bind:value={form.nome}
      maxlength={20}
      required
    />
  </div>

  <!-- Restante dos campos, um abaixo do outro -->
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-x-4 gap-y-5">
    <FloatField
      label="Senha"
      bind:value={form.senha}
      type="text"
      inputmode="numeric"
      maxlength={6}
      oninput={(e: Event) => {
        const input = e.currentTarget as HTMLInputElement;
        input.value = input.value.replace(/\D/g, "").slice(0, 6);
        form.senha = input.value;
      }}
/>

    <SelectField
      label="Gerente"
      bind:value={form.gerente_id}
      options={[{ gerente_id: "", nome: "Sem Gerente" }, ...gerentes]}
      valueKey="gerente_id"
      labelKey="nome"
    />

    <SelectField
      label="Região"
      bind:value={form.regiao_id}
      options={[{ regiao_id: "", descricao: "Sem Região" }, ...regioes]}
      valueKey="regiao_id"
      labelKey="descricao"
    />

    <SelectField
      label="Cobrador"
      bind:value={form.cobrador_id}
      options={[{ cobrador_id: "", nome: "Sem Cobrador" }, ...cobradores]}
      valueKey="cobrador_id"
      labelKey="nome"
    />

    <FloatField
      label="Comissão Vendedor:"
      bind:value={form.comissao}
      type="text"
      inputmode="decimal"
      min={0}
      max={100}
      suffix="%"
      required
      oninput={(e: Event) => limitPercent("comissao", e)}
    />

    <FloatField
    label="Código Extra"
    bind:value={form.codigo_extra}
    maxlength={10}
    inputmode="numeric"
    oninput={(e: Event) => {
    const input = e.currentTarget as HTMLInputElement;
    input.value = input.value.replace(/\D/g, "").slice(0, 10);
    form.codigo_extra = input.value;
  }}
/>

<SelectField
  label="Brinde"
  bind:value={form.brinde}
  options={[
    { value: 0, label: "Sem Brinde" },
    { value: 1, label: "Aleatório" },
    { value: 2, label: "Digitado" },
  ]}
  valueKey="value"
  labelKey="label"
/>

    {#if Number(form.brinde) !== 0}
  <FloatField
    label="Brinde Mínimo"
    bind:value={form.brinde_minimo}
    type="number"
    min={0}
  />
  {/if}

    <SelectField
      label="Estado do Vendedor"
      bind:value={form.status}
      options={[
        { value: "A", label: "Ativo" },
        { value: "B", label: "Bloqueado" },
        { value: "T", label: "Treino" },
      ]}
      valueKey="value"
      labelKey="label"
    />

    <label class="col-span-1 lg:col-span-2 flex items-center gap-2 pt-1 text-sm text-gray-700">
  <input
    type="checkbox"
    bind:checked={form.auth_premio}
    class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
  />
  Autenticar Prêmio
</label>

  </div>
</section>

      <section class="space-y-3 pt-4">
        <h3 class="text-sm font-semibold text-gray-800">Outras configurações</h3>
        <div class="flex flex-col items-start gap-2">
          {#each sections as section (section.id)}
            {@const Icon = section.icon}
            <button
              type="button"
              onclick={() => (activeSection = section.id)}
              class="flex min-h-12 w-full sm:w-60 flex-row items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white px-3 py-2 text-left hover:border-blue-300 hover:bg-blue-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors cursor-pointer"
            >
              <span class="text-sm font-medium leading-tight text-gray-800">{section.title}</span>
              <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-600">
                <Icon size={16} />
              </span>
            </button>
          {/each}
        </div>
      </section>
    </div>

    <div class="px-4 sm:px-5 py-3 flex items-center justify-between gap-3 border-t border-gray-100 shrink-0">
      <button
        type="submit"
        disabled={loading}
        class="px-4 py-2.5 sm:py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-base sm:text-sm rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors disabled:opacity-50"
      >
        <Save size={13} /> Salvar
      </button>

      <div class="flex items-center gap-2">
      
          <button
            type="button"
            onclick={handleClear}
            disabled={loading}
            class="px-4 py-2.5 sm:py-1.5 bg-red-600 hover:bg-red-700 text-white font-medium text-base sm:text-sm rounded-lg uppercase flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors disabled:opacity-50"
          >
            <RotateCcw size={13} /> Limpar
          </button>
        

       
      </div>
    </div>

    {#if activeSection}
      <ModalShell
        title={sectionTitle}
        {loading}
        onClose={() => (activeSection = null)}
        maxWidth="max-w-xl"
        maxHeight="max-h-[82vh]"
      >
        <div class="px-4 sm:px-5 py-4 space-y-5 overflow-y-auto flex-1">
          {#if activeSection === "commissions"}
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-x-3 gap-y-5">
           <FloatField
            label="Comissão Gerente"
            bind:value={form.comissao_gerente}
            type="text"
            inputmode="decimal"
            min={0}
            max={100}
            suffix="%"
            oninput={(e: Event) => limitPercent("comissao_gerente", e)}
          />

          <FloatField
            label="Comissão Cobrador"
            bind:value={form.comissao_cobrador}
            type="text"
            inputmode="decimal"
            min={0}
            max={100}
            suffix="%"
            oninput={(e: Event) => limitPercent("comissao_cobrador", e)}
          />

          <FloatField
            label="Retenção"
            bind:value={form.retencao_comissao}
            type="text"
            inputmode="decimal"
            min={0}
            max={100}
            suffix="%"
            oninput={(e: Event) => limitPercent("retencao_comissao", e)}
          />

            <SelectField
              label="Período de liberação"
              bind:value={form.periodo_liberar_retencao}
              options={[
                { value: 0, label: "NENHUM" },
                { value: 1, label: "MENSAL" },
                { value: 2, label: "QUINZENAL" },
                { value: 3, label: "SEMANAL" },
              ]}
              valueKey="value"
              labelKey="label"
            />

            <FloatField
             label="Com. Retida"
             bind:value={form.comissao_retida}
             currency
             disabled
            />
</div>

          {:else if activeSection === "finance"}
           <div class="grid grid-cols-1 lg:grid-cols-2 gap-x-4 gap-y-5">
              <FloatField
                label="% Sobre Lucro"
                bind:value={form.sobrelucro}
                type="text"
                inputmode="decimal"
                suffix="%"
                oninput={(e: Event) => limitPercent("sobrelucro", e)}
              />

              <FloatField
                label="Limite Crédito"
                bind:value={form.limite_credito}
                currency
              />

              <FloatField
                label="Lim. Venda Diária"
                bind:value={form.limite_venda}
                type="number"
              />

              <FloatField
                label="Limite Saída"
                bind:value={form.limite_saida}
                type="number"
              />

              <FloatField
                label="% Bônus"
                bind:value={form.bonus_aposta}
                type="text"
                inputmode="decimal"
                suffix="%"
                oninput={(e: Event) => limitPercent("bonus_aposta", e)}
              />

              <FloatField
                label="Empréstimo"
                bind:value={form.emprestimo}
                type="number"
              />

              <FloatField
              label="Saldo"
              bind:value={form.saldo}
              type="number"
            />

              <FloatField
                label="Deve Inicial"
                bind:value={form.deve_inicial}
                currency
              />

              <FloatField
                label="Tempo limite"
                bind:value={form.tolerancia}
                type="number"
                min={0}
                max={15}
              />
            </div>
         {:else if activeSection === "terminals"}
  <div class="overflow-x-auto">
    <table class="w-full text-sm text-left">
      <thead class="border-b border-gray-200 text-xs text-gray-500">
        <tr>
          <th class="px-3 py-3">N° Lógico</th>
          <th class="px-3 py-3">N° Série</th>
          <th class="px-3 py-3">ICCID</th>
          <th class="px-3 py-3">Estado</th>
          <th class="px-3 py-3">Tables</th>
        </tr>
      </thead>

      <tbody>
        {#each vendedorTerminais as terminal (terminal.id)}
          <tr class="border-b border-gray-100">
            <td class="px-3 py-3">{terminal.terminal_id}</td>
            <td class="px-3 py-3">{terminal.serial_number || '-'}</td>
            <td class="px-3 py-3">{terminal.iccid || '-'}</td>
            <td class="px-3 py-3">
                {equipamentos.find(
                  (equipamento: any) =>
                    Number(equipamento.terminal_id) === Number(terminal.terminal_id)
                )?.status || '-'}
              </td>
            <td class="px-3 py-3">{terminal.update_tables || '-'}</td>
          </tr>
        {:else}
          <tr>
            <td colspan="5" class="py-8 text-center text-gray-400">
              Nenhum terminal associado.
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>


{:else if activeSection === "personal"}
            <FloatField
              label="Nome"
              bind:value={form.nome_completo}
              maxlength={30}
            />

            <FloatField
              label="Endereço"
              bind:value={form.endereco}
              maxlength={50}
            />

            <FloatField
              label="Bairro"
              bind:value={form.bairro}
              maxlength={20}
            />

            <FloatField
              label="Cidade"
              bind:value={form.cidade}
              maxlength={20}
            />

            <FloatField
              label="CEP"
              bind:value={form.cep}
              maxlength={9}
              inputmode="numeric"
              oninput={(e: Event) => {
                const input = e.currentTarget as HTMLInputElement;
                form.cep = formatCep(input.value);
                input.value = form.cep;
              }}
            />

            <FloatField
              label="Tel. Fixo"
              bind:value={form.telefone}
              maxlength={14}
              inputmode="numeric"
              oninput={(e: Event) => {
                const input = e.currentTarget as HTMLInputElement;
                form.telefone = formatTelefone(input.value);
                input.value = form.telefone;
              }}
            />

            <FloatField
              label="Celular"
              bind:value={form.telefone_celular}
              maxlength={16}
              inputmode="numeric"
              oninput={(e: Event) => {
                const input = e.currentTarget as HTMLInputElement;
                form.telefone_celular = formatCelular(input.value);
                input.value = form.telefone_celular;
              }}
            />
          {:else if activeSection === "reports"}
            <FloatField
              label="Qtde. Resultados"
              bind:value={form.qtd_resultados}
              type="number"
            />

            <FloatField
              label="Qtde. Movimento"
              bind:value={form.qtd_movimento}
              type="number"
            />

            <FloatField
              label="Qtde. Folhinha"
              bind:value={form.qtd_folhinha}
              type="number"
            />

            <FloatField
              label="Lim. Consulta Prêmio"
              bind:value={form.consulta_premios}
              type="number"
            />

            <label class="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                class="w-4 h-4 accent-blue-600"
                bind:checked={form.reprint}
              />
              Reimpressão
            </label>
          {:else if activeSection === "notes"}
            <div class="relative">
              <label class="block text-sm text-gray-400 mb-1">
                Anotações para os clientes de cobrança
              </label>
              <textarea
                bind:value={form.follow_up}
                rows={8}
                class="w-full text-sm text-gray-800 border border-gray-200 rounded-lg px-3 py-2 resize-none focus:outline-none focus:border-gray-400"
                placeholder="Anotações sobre o vendedor..."
              ></textarea>
            </div>
          {/if}
        </div>
      </ModalShell>
    {/if}
  </form>
</ModalShell>
