
<script lang="ts">
    import Save from "lucide-svelte/icons/save";
    import X from "lucide-svelte/icons/x";
    import ModalShell from "$lib/components/ModalShell.svelte";
    import SelectField from "$lib/components/SelectField.svelte";

   let {
    vendedor,
    equipamentos = [],
    terminaisAssociados = [],
    onSave,
    onClose,
}: {
    vendedor: any;
    equipamentos: any[];
    terminaisAssociados: any[];
    onSave: (payload: {
        vendedor_id: number;
        terminais: number[];
    }) => Promise<void> | void;
    onClose: () => void;
} = $props();

    let terminalSelecionado = $state("");
    let loading = $state(false);
    let terminaisSelecionados = $state<number[]>([]);

    // Carrega os terminais que já pertencem ao vendedor.
    $effect(() => {
        const vendedorId = Number(vendedor?.vendedor_id);

        terminaisSelecionados = terminaisAssociados
            .filter(
                (terminal: any) =>
                    Number(terminal.vendedor_id) === vendedorId
            )
            .map((terminal: any) => Number(terminal.terminal_id));
    });

    // Remove do select os terminais que já estão na lista.
    const equipamentosDisponiveis = $derived(
        equipamentos.filter(
            (equipamento: any) =>
                !terminaisSelecionados.includes(
                    Number(equipamento.terminal_id)
                )
        )
    );

    // Recupera os dados para exibição da lista.
    // Se o equipamento não estiver na lista geral, utiliza os dados da associação.
    const terminaisExibidos = $derived(
        terminaisSelecionados.map((terminalId) => {
            const equipamento = equipamentos.find(
                (item: any) =>
                    Number(item.terminal_id) === terminalId
            );

            const associado = terminaisAssociados.find(
                (item: any) =>
                    Number(item.vendedor_id) === Number(vendedor?.vendedor_id) &&
                    Number(item.terminal_id) === terminalId
            );

            return {
                terminal_id: terminalId,
                serial_number:
                    equipamento?.serial_number ??
                    associado?.serial_number ??
                    "-",
            };
        })
    );

    function adicionarTerminal() {
        const terminalId = Number(terminalSelecionado);

        if (!terminalId || terminaisSelecionados.includes(terminalId)) {
            return;
        }

        terminaisSelecionados = [
            ...terminaisSelecionados,
            terminalId,
        ];

        terminalSelecionado = "";
    }

    function removerTerminal(terminalId: number) {
        terminaisSelecionados = terminaisSelecionados.filter(
            (id) => id !== terminalId
        );
    }

    function limpar() {
        terminalSelecionado = "";
        terminaisSelecionados = [];
    }

    async function salvar() {
        if (loading) return;

        loading = true;

        try {
            await onSave({
            vendedor_id: Number(vendedor.vendedor_id),
            terminais: [...terminaisSelecionados],
        });
        } finally {
            loading = false;
        }
    }
</script>

<ModalShell
    title="Associar POS"
    {loading}
    {onClose}
    maxWidth="max-w-sm"
    maxHeight="max-h-[85vh]"
>
    <div class="flex flex-col flex-1 min-h-0">

        <!-- Identificação do vendedor -->
        <section class="px-4 pt-4 pb-3 shrink-0">
            <label class="block text-xs text-gray-400 mb-1">
                Vendedor
            </label>

            <div class="border-b border-dotted border-gray-300 pb-2 text-sm text-gray-800">
                {vendedor?.vendedor_id ?? "-"} - {vendedor?.nome ?? "-"}
            </div>
        </section>

        <!-- Seleção do terminal -->
        <section class="px-4 pt-3 pb-2 shrink-0">
            <SelectField
                label="Terminal"
                bind:value={terminalSelecionado}
                options={equipamentosDisponiveis.map((equipamento: any) => ({
                    terminal_id: String(equipamento.terminal_id),
                    descricao: `${equipamento.terminal_id} - ${equipamento.serial_number || "-"}`
                }))}
                valueKey="terminal_id"
                labelKey="descricao"
                onchange={adicionarTerminal}
            />
        </section>

        <!-- Lista de terminais -->
        <section class="flex-1 min-h-0 overflow-y-auto px-4 py-3">
            <div class="space-y-1">
                {#each terminaisExibidos as terminal (terminal.terminal_id)}
                    <div class="flex min-h-[47px] items-center gap-3 px-5">
                        <button
                            type="button"
                            onclick={() => removerTerminal(terminal.terminal_id)}
                            disabled={loading}
                            title="Remover terminal"
                            class="shrink-0 text-red-500 hover:text-red-700 disabled:opacity-50 cursor-pointer"
                        >
                            <X size={19} strokeWidth={2} />
                        </button>

                        <span class="text-sm text-gray-700">
                            {terminal.terminal_id} - {terminal.serial_number}
                        </span>
                    </div>
                {:else}
                    <p class="py-8 text-center text-sm text-gray-400">
                        Nenhum terminal associado.
                    </p>
                {/each}
            </div>
        </section>

        <!-- Botões inferiores -->
        <footer class="shrink-0 space-y-1.5 border-t border-gray-100 px-4 pt-3 pb-4">
            <button
                type="button"
                onclick={salvar}
                disabled={loading}
                class="flex w-full items-center justify-center gap-2 rounded-md bg-blue-600 py-2.5 text-sm cursor-pointer font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
                <Save size={17} />
                {loading ? "Salvando..." : "Salvar"}
            </button>

            <button
                type="button"
                onclick={limpar}
                disabled={loading}
                class="flex w-full items-center justify-center gap-2 rounded-md bg-red-600 py-2.5 text-sm cursor-pointer font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
                <X size={17} />
                Limpar
            </button>
        </footer>

    </div>
</ModalShell>
