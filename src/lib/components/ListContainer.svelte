<script lang="ts" generics="T">
  import { Table, TableBody, TableBodyCell, TableBodyRow, TableHead } from "flowbite-svelte";
  import type { Snippet } from 'svelte';

  type Column = { label: string; key?: string; class?: string; align?: 'left' | 'right' | 'center' };

  let {
    data = [],
    columns = [],
    rowCells,
    onRowDblClick,
    sortField = $bindable(''),
    sortDir   = $bindable<'asc' | 'desc'>('asc'),
    onSortChange,
    getRowClass,
  }: {
    data: T[];
    columns: Column[];
    rowCells: Snippet<[T]>;
    onRowDblClick?: (row: T) => void;
    sortField?: string;
    sortDir?: 'asc' | 'desc';
    onSortChange?: (field: string, dir: 'asc' | 'desc') => void;
    getRowClass?: (item: T) => string;
  } = $props();

  function handleSort(key: string | undefined) {
    if (!key) return;
    const newDir = sortField === key && sortDir === 'asc' ? 'desc' : 'asc';
    sortField = key;
    sortDir   = newDir;
    onSortChange?.(key, newDir);
  }
</script>

<div class="lc-wrap w-full px-2 sm:px-8">
  <Table hoverable={true} shadow={false} striped={false} class="min-w-full text-sm text-left bg-transparent m-0 p-0 border-collapse table-auto">
    <TableHead class="sticky top-0 z-10 bg-white text-gray-300 border-b border-gray-100 select-none">
      <th class="w-10 py-3 px-2"></th>

      {#each columns as col}
        <th
          class="py-3 px-2 whitespace-nowrap group/col {col.key ? 'cursor-pointer select-none' : 'font-normal text-gray-900'} {col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''} {col.class ?? ''}"
          style:text-align={col.align === 'right' ? 'right' : col.align === 'center' ? 'center' : null}
          onclick={() => handleSort(col.key)}
        >
          {#if col.key}
            {#if col.align === 'right'}
              <span class="flex w-full justify-end items-center gap-1 font-normal text-gray-700">
                {#if sortField === col.key}
                  <span class="text-blue-500 text-[11px]">{sortDir === 'asc' ? '↑' : '↓'}</span>
                {:else}
                  <span class="text-gray-300 text-[11px] opacity-0 group-hover/col:opacity-100 transition-opacity duration-150">↕</span>
                {/if}
                {col.label}
              </span>
            {:else}
              <span class="{col.align === 'center' ? 'flex w-full justify-center' : 'inline-flex'} items-center gap-1 font-normal text-gray-700">
                {col.label}
                {#if sortField === col.key}
                  <span class="text-blue-500 text-[11px]">{sortDir === 'asc' ? '↑' : '↓'}</span>
                {:else}
                  <span class="text-gray-300 text-[11px] opacity-0 group-hover/col:opacity-100 transition-opacity duration-150">↕</span>
                {/if}
              </span>
            {/if}
          {:else}
            <span class="font-normal text-gray-900">{col.label}</span>
          {/if}
        </th>
      {/each}

      <th class="w-10 py-3 px-2"></th>
    </TableHead>

    <TableBody class="text-gray-600 dark:text-gray-400 font-normal">
      {#each data as item}
        <TableBodyRow
          class="{getRowClass ? getRowClass(item) : 'hover:bg-gray-50/60 dark:hover:bg-gray-700/40 border-b border-gray-100 dark:border-gray-700/40'} transition-colors group cursor-pointer"
          ondblclick={() => onRowDblClick?.(item)}
        >
          {@render rowCells(item)}
        </TableBodyRow>
      {:else}
        <TableBodyRow class="border-0">
          <TableBodyCell colspan={columns.length + 2} class="text-center py-12 text-sm text-gray-400 dark:text-gray-500">
            Nenhum registro encontrado.
          </TableBodyCell>
        </TableBodyRow>
      {/each}
    </TableBody>
  </Table>
</div>

<style>
  .lc-wrap :global(> div:first-child) {
    overflow: visible !important;
  }
  .lc-wrap :global(thead th) {
    background-color: white !important;
    padding-left: 0.5rem !important;
    padding-right: 0.5rem !important;
  }
  .lc-wrap :global(tbody > tr:last-child > td) {
    border-bottom: 0;
  }
</style>
