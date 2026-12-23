<script lang="ts">
  import { goto, invalidateAll } from "$app/navigation";
  import { page } from "$app/stores";
  import RefreshCw from "lucide-svelte/icons/refresh-cw";
  import Plus from "lucide-svelte/icons/plus";
  import Search from "lucide-svelte/icons/search";
  import Edit from "lucide-svelte/icons/edit";
  import Trash2 from "lucide-svelte/icons/trash-2";
  import TriangleAlert from "lucide-svelte/icons/triangle-alert";
  import { TableBodyCell } from "flowbite-svelte";
  import { showToast } from "$lib/stores/toast";
  import Pagination from "$lib/components/ui/Pagination/Pagination.svelte";
  import GenericSelect from "$lib/components/ui/GenericSelect/GenericSelect.svelte";
  import ListContainer from "$lib/components/ListContainer.svelte";
  import FilterDrawer from "$lib/components/ui/FilterDrawer/FilterDrawer.svelte";
  import FilterField from "$lib/components/FilterField.svelte";
  import ModalEdit from "./ModalEdit.svelte";
  import ConfirmDelete from "$lib/components/ConfirmDelete.svelte";

  let { data }: { data: any } = $props();

  let loading = $state(false);
  let isDrawerOpen = $state(false);
  let editOpen = $state(false);
  let editTarget: any | null = $state(null);
  let deleteTarget: any | null = $state(null);
  let permError = $state("");

  let fNome = $state(data.filtro.nome);
  $effect(() => {
    fNome = data.filtro.nome;
  });

  let sortField = $state("");
  let sortDir = $state<"asc" | "desc">("asc");

  let filtered = $derived.by(() => {
    const arr = data.gerentes ?? [];
    const term = (data.filtro.nome ?? "").toLowerCase().trim();
    return term
      ? arr.filter((g: any) => (g.nome ?? "").toLowerCase().includes(term))
      : arr;
  });

  let sorted = $derived.by(() => {
    if (!sortField) return filtered;
    return [...filtered].sort((a: any, b: any) => {
      const av = String(a[sortField] ?? "").toLowerCase();
      const bv = String(b[sortField] ?? "").toLowerCase();
      return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  });

  const totalPages = $derived(
    Math.max(1, Math.ceil(data.total / Number(data.limit))),
  );

  function formatPercent(v: any) {
    if (v == null || v === "") return "";
    return (
      Number(v).toLocaleString("pt-BR", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 2,
      }) + "%"
    );
  }

  function formatBRL(v: any) {
    if (v == null || v === "") return "";
    return Number(v).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatTelefone(v: string) {
    if (!v) return "";
    const d = v.replace(/\D/g, "");
    if (d.length === 11)
      return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    if (d.length === 10)
      return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return v;
  }

  function buildUrl(p: number, extra?: Record<string, string>) {
    const params = new URLSearchParams($page.url.searchParams);
    params.set("page", String(p));
    if (extra)
      Object.entries(extra).forEach(([k, v]) =>
        v ? params.set(k, v) : params.delete(k),
      );
    return `?${params.toString()}`;
  }

  async function navigateTo(p: number, extra?: Record<string, string>) {
    loading = true;
    await goto(buildUrl(p, extra), {
      invalidateAll: true,
      noScroll: true,
      keepFocus: true,
    });
    loading = false;
  }

  function openEdit(item: any | null) {
    editTarget = item;
    editOpen = true;
  }

  async function applyFilter() {
    isDrawerOpen = false;
    await navigateTo(1, { nome: fNome });
  }

  async function clearFilter() {
    fNome = "";
    isDrawerOpen = false;
    await navigateTo(1, { nome: "" });
  }

  async function refresh() {
    loading = true;
    await invalidateAll();
    loading = false;
  }

  async function handleSave(payload: any) {
    loading = true;
    permError = "";
    try {
      const fd = new FormData();
      fd.append("data", JSON.stringify(payload));
      const res = await fetch("?/save", { method: "POST", body: fd });
      const json = await res.json().catch(() => null);
      if (json && json.type === "failure") {
        if (json?.status === 403 || json?.status === 401) {
          showToast(
            "Você não tem permissão para criar ou editar este gerente.",
            "warning",
          );
          editOpen = false;
        } else {
          showToast("Erro ao salvar.", "error");
        }
        loading = false;
        return;
      }
      showToast("Gerente salvo com sucesso.", "success");
      editOpen = false;
      invalidateAll();
    } catch {
      showToast("Erro de conexão ao salvar.", "error");
    }
    loading = false;
  }

  async function handleDelete(item: any) {
    loading = true;
    permError = "";
    try {
      const fd = new FormData();
      fd.append("data", JSON.stringify({ gerente_id: item.gerente_id }));
      const res = await fetch("?/delete", { method: "POST", body: fd });
      const json = await res.json().catch(() => null);
      if (json && json.type === "failure") {
        if (json?.status === 403 || json?.status === 401) {
          showToast(
            "Você não tem permissão para excluir este gerente.",
            "warning",
          );
        } else {
          showToast("Erro ao excluir.", "error");
        }
        loading = false;
        return;
      }
      showToast("Gerente excluído com sucesso.", "success");
      editOpen = false;
      invalidateAll();
    } catch {
      showToast("Erro de conexão ao excluir.", "error");
    }
    loading = false;
  }
</script>

<div
  class="bg-white dark:bg-gray-800 shadow-md border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden relative w-full max-w-6xl mx-auto flex flex-col h-full"
>
  <div
    class="bg-gray-50/30 dark:bg-gray-700/30 px-6 py-4 flex items-center justify-between shrink-0"
  >
    <span class="text-base font-semibold text-gray-800 dark:text-gray-200"
      >Gerentes</span
    >
    <div class="flex items-center gap-1.5">
      <button
        onclick={refresh}
        class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer"
        title="Atualizar"
      >
        <RefreshCw size={16} />
      </button>
      <button
        onclick={() => openEdit(null)}
        class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer"
        title="Novo Gerente"
      >
        <Plus size={18} />
      </button>
      <button
        onclick={() => (isDrawerOpen = true)}
        class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer"
        title="Filtrar"
      >
        <Search size={16} />
      </button>
    </div>
  </div>

  {#if loading}
    <div class="h-0.5 w-full bg-blue-50 overflow-hidden relative z-10 shrink-0">
      <div
        class="h-full bg-blue-600 w-1/3 rounded absolute animate-progress"
      ></div>
    </div>
  {:else}
    <div class="h-0.5 w-full bg-transparent shrink-0"></div>
  {/if}

  {#if permError}
    <p
      class="px-5 py-1.5 text-[11px] text-red-500 dark:text-red-400 flex items-center gap-1.5 shrink-0"
    >
      <TriangleAlert size={11} class="shrink-0" />
      {permError}
    </p>
  {/if}

  <div class="overflow-auto flex-1 min-h-0">
    <ListContainer
      data={sorted}
      columns={[
        { label: "ID", key: "gerente_id", align: "right" },
        { label: "Nome", key: "nome" },
        { label: "Telefone", key: "telefone" },
        { label: "Comissão", key: "comissao", align: "right" },
        { label: "Prêmio Máx.", key: "premio_maximo", align: "right" },
      ]}
      bind:sortField
      bind:sortDir
      onRowDblClick={openEdit}
    >
      {#snippet rowCells(g)}
        <TableBodyCell class="p-0 text-center w-10">
          <button
            onclick={() => openEdit(g)}
            title="Editar"
            class="p-2 text-gray-600 hover:text-blue-600 cursor-pointer"
            ><Edit size={17} /></button
          >
        </TableBodyCell>
        <TableBodyCell
          class="py-3 px-4 w-10 text-right tabular-nums text-[13px] text-gray-600 dark:text-gray-400 whitespace-nowrap"
          >{g.gerente_id}</TableBodyCell
        >
        <TableBodyCell
          class="py-3 px-2 text-gray-700 dark:text-gray-300 whitespace-nowrap"
          >{g.nome ?? ""}</TableBodyCell
        >
        <TableBodyCell
          class="py-3 px-2 tabular-nums text-[13px] text-gray-600 dark:text-gray-400 whitespace-nowrap"
          >{formatTelefone(g.telefone)}</TableBodyCell
        >
        <TableBodyCell
          class="py-3 px-2 text-right tabular-nums text-[13px] text-gray-600 dark:text-gray-400 whitespace-nowrap"
          >{formatPercent(g.comissao)}</TableBodyCell
        >
        <TableBodyCell
          class="py-3 px-2 text-right tabular-nums text-[13px] text-gray-600 dark:text-gray-400 whitespace-nowrap"
          >{formatBRL(g.premio_maximo)}</TableBodyCell
        >
        <TableBodyCell class="p-0 text-center w-10">
          <button
            onclick={() => (deleteTarget = g)}
            title="Excluir"
            class="p-2 text-red-500 hover:text-red-700 cursor-pointer"
            ><Trash2 size={17} /></button
          >
        </TableBodyCell>
      {/snippet}
    </ListContainer>
  </div>

  {#if totalPages > 0}
    <nav
      class="w-full mt-auto p-4 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700/60 shrink-0 rounded-b-xl"
    >
      <div
        class="flex flex-col md:flex-row justify-between items-center gap-2 px-1"
      >
        <div
          class="flex items-center justify-center md:justify-start gap-2 text-xs text-gray-400 dark:text-gray-500 w-full md:w-auto"
        >
          <span>Linhas por página:</span>
          <GenericSelect
            id="page-size-gerente"
            label=""
            compact={true}
            value={Number(data.limit)}
            options={[10, 25, 50, 100].map((s) => ({
              value: s,
              label: String(s),
            }))}
            valueKey="value"
            labelKey="label"
            hidePlaceholder={true}
            customClass="!w-20"
            on:change={(e) => navigateTo(1, { limit: String(e.detail) })}
          />
          <span>
            {(data.page - 1) * Number(data.limit) + 1}–{Math.min(
              data.page * Number(data.limit),
              data.total,
            )} de {data.total}
          </span>
        </div>

        <div
          class="flex justify-center w-full md:w-auto overflow-x-auto text-xs"
        >
          <Pagination
            currentPage={data.page}
            {totalPages}
            onPageChange={(p) => navigateTo(p)}
          />
        </div>
      </div>
    </nav>
  {/if}

  <FilterDrawer
    title="Filtro de Gerentes"
    bind:isVisible={isDrawerOpen}
    isProcessing={loading}
    onApply={applyFilter}
    onClear={clearFilter}
  >
    <div class="space-y-4">
      <FilterField label="Nome" bind:value={fNome} />
    </div>
  </FilterDrawer>
</div>

{#if editOpen}
  <ModalEdit
    gerente={editTarget}
    contas={data.contas}
    onSave={handleSave}
    onDelete={async (item) => {
      deleteTarget = item;
    }}
    onClose={() => (editOpen = false)}
  />
{/if}

{#if deleteTarget}
  <ConfirmDelete
    message={`Excluir Gerente ${deleteTarget.nome}?`}
    onConfirm={() => {
      handleDelete(deleteTarget);
      deleteTarget = null;
    }}
    onCancel={() => (deleteTarget = null)}
  />
{/if}
