# 7 — Componentes reutilizáveis

Ficam em [src/lib/components/](../src/lib/components/). São as "peças de Lego" das telas.
Uma tela CRUD típica é montada assim:

```
┌─ +page.svelte ─────────────────────────────────────────────┐
│ Título   [↻ atualizar] [+ novo] [🔍 filtro]                 │
│ ▬▬▬ barra de loading (animate-progress)                    │
│ ┌─ ListContainer ────────────────────────────────────────┐ │
│ │  ID ↑ │ Nome │ Telefone ...       (cabeçalho ordenável) │ │
│ │  {#snippet rowCells}  ← a tela desenha as células       │ │
│ └────────────────────────────────────────────────────────┘ │
│ Linhas por página [GenericSelect]     [Pagination]         │
│ ┌─ FilterDrawer (desliza da direita) ─┐                    │
│ │ FilterField / FilterSelect           │                    │
│ └──────────────────────────────────────┘                    │
└─────────────────────────────────────────────────────────────┘
  ModalEdit.svelte  ── usa ModalShell + FloatField + SelectField
  ConfirmDelete     ── "Excluir Gerente X?"
  Toast (global)    ── "Gerente salvo com sucesso."
```

---

## Tabela e listagem

### `ListContainer` — a tabela genérica
[ListContainer.svelte](../src/lib/components/ListContainer.svelte)

| Prop | Tipo | Para que |
|---|---|---|
| `data` | lista | As linhas (já filtradas/ordenadas pela tela) |
| `columns` | `{ label, key?, class?, align? }[]` | Cabeçalhos. Com `key`, a coluna é ordenável |
| `rowCells` | snippet | **A tela desenha as células** de cada linha |
| `bind:sortField`, `bind:sortDir` | texto | Coluna e direção da ordenação (a tela ordena) |
| `onRowDblClick` | função | Duplo clique na linha (normalmente abre o editar) |
| `getRowClass` | função | Cor da linha conforme o item (ex: vendedor bloqueado = vermelho) |
| `onSortChange` | função | Opcional, aviso de mudança de ordenação |

Detalhes: tem uma coluna vazia no começo e outra no fim (para os botões editar/excluir que a
tela coloca no snippet). Sem dados, mostra "Nenhum registro encontrado". `align: 'right'`
alinha o cabeçalho à direita, para colunas numéricas.

### `Pagination`
[ui/Pagination/Pagination.svelte](../src/lib/components/ui/Pagination/Pagination.svelte)

Props: `currentPage`, `totalPages`, `onPageChange(p)`. Mostra até 7 números; acima disso
usa reticências: `1 … 4 5 6 … 12`.

### `GenericSelect`
[ui/GenericSelect/GenericSelect.svelte](../src/lib/components/ui/GenericSelect/GenericSelect.svelte)

Select compacto, usado no "Linhas por página" e no dashboard. Avisa a mudança com
`on:change` (formato antigo de evento).

---

## Filtros

### `FilterDrawer` — o painel lateral de filtro
[ui/FilterDrawer/FilterDrawer.svelte](../src/lib/components/ui/FilterDrawer/FilterDrawer.svelte)

| Prop | Para que |
|---|---|
| `bind:isVisible` | Aberto/fechado |
| `title` | Título |
| `isProcessing` | Desabilita os botões enquanto carrega |
| `onApply`, `onClear` | Botões Aplicar e Limpar |
| `onClose` | Opcional |
| conteúdo (children) | Os campos do filtro |

Usa `position: absolute`: desliza **dentro do card da página**, que precisa ter
`relative overflow-hidden`. Ele anima com `right:` e não com `transform`, porque `transform`
quebra a posição dos dropdowns do `SelectField` lá dentro.

### `FilterField` e `FilterSelect`
- [FilterField](../src/lib/components/FilterField.svelte): texto. Props `label`, `bind:value`, `type`, `inputmode`.
- [FilterSelect](../src/lib/components/FilterSelect.svelte): seleção. Props `label`, `bind:value`,
  `options: { value, label }[]`, `allLabel` (acrescenta a opção "Todos" com valor vazio).
  Por dentro usa o `SelectField`.

---

## Formulários (modais)

### `ModalShell` — a casca de todo modal
[ModalShell.svelte](../src/lib/components/ModalShell.svelte)

Props: `title`, `onClose`, `loading`, `maxWidth` (padrão `max-w-sm`), `maxHeight`, e o
conteúdo. Cuida do fundo escuro, do botão X e de **travar a rolagem da página** atrás do
modal (inclusive no iPhone).

### `FloatField` — input com label flutuante
[FloatField.svelte](../src/lib/components/FloatField.svelte)

O label fica dentro do campo e "sobe" quando você digita ou foca.

| Prop | Para que |
|---|---|
| `label` | Texto do label |
| `bind:value` | Valor (texto ou número) |
| `type` | `text`, `number`, `email`, `password`... |
| `required` | Asterisco; vermelho se sair do campo vazio, verde quando focado |
| `maxlength`, `max`, `placeholder`, `autofocus` | Atributos comuns |
| `inputmode` | Teclado do celular: `numeric`, `decimal`, `email`... |
| `oninput` | Função ao digitar (ex: só deixar números) |

**Regra do projeto:** campo de senha ou token é `type="password"` (mascarado) e **nunca**
aparece na tabela.

### `SelectField` — select com label flutuante
[SelectField.svelte](../src/lib/components/SelectField.svelte)

Props: `label`, `bind:value`, `options` (qualquer lista de objetos), `valueKey` e `labelKey`
(quais campos usar), `disabled`, `onchange`.

```svelte
<SelectField label="Conta Caixa" bind:value={form.conta_id}
  options={[{ conta_id: '', descricao: 'Sem Conta' }, ...contas]}
  valueKey="conta_id" labelKey="descricao" />
```

A lista de opções abre num **portal** (é anexada ao `<body>`, com `position: fixed`). Assim
ela não é cortada pelo `overflow` do modal. Calcula se abre para cima ou para baixo
conforme o espaço.

### `ConfirmDelete`
[ConfirmDelete.svelte](../src/lib/components/ConfirmDelete.svelte)

Props: `message`, `onConfirm`, `onCancel`. Usado antes de qualquer exclusão.

---

## Layout e navegação

| Componente | Função |
|---|---|
| [Header](../src/lib/components/Header.svelte) | Barra do topo: botão de menu (☰), título, `NavBarTop`, `LogoutButton` |
| [Sidebar](../src/lib/components/Sidebar.svelte) | Menu lateral em gaveta, para telas **< 1500px** |
| [NavBarTop](../src/lib/components/NavBarTop.svelte) | Menu horizontal no topo, para telas **≥ 1500px** |
| [LogoutButton](../src/lib/components/LogoutButton.svelte) | Botão de sair com confirmação |
| [Toast](../src/lib/components/ui/Toast/Toast.svelte) | As notificações. Fica no `+layout.svelte`, uma vez só |
| [TableSpinner](../src/lib/components/TableSpinner.svelte) | Indicador de carregamento |

O ponto de troca entre Sidebar e NavBarTop é o breakpoint **`wide`** = 1500px, definido no
[app.css](../src/app.css) (`--breakpoint-wide: 1500px`). Nas classes: `wide:hidden`.

---

## Toast (notificações)

```ts
import { showToast } from '$lib/stores/toast';

showToast('Gerente salvo com sucesso.', 'success');   // success | error | warning | info
```

- Some sozinho em 3,5 segundos.
- O componente **já mostra** o rótulo "Sucesso", "Erro", "Atenção" ou "Info". **Não escreva**
  "SUCESSO:" ou "ERRO:" na mensagem.

---

## Convenções visuais (para manter o padrão)

| Situação | Classes |
|---|---|
| Célula numérica | `tabular-nums text-[13px] text-gray-600` (+ `font-mono` para IDs/CPF longos) |
| Coluna numérica | `align: 'right'` na definição da coluna |
| Barra de loading | `animate-progress` (já definida no `app.css`; não criar outra) |
| Botões no modal | Celular `py-2.5 text-base`, PC (`sm:`) `py-1.5 text-sm` |
| Altura da tela inteira | `h-dvh` (e não `h-screen`, que quebra no iPhone) |
| Ícones | Importar um por um: `import Plus from 'lucide-svelte/icons/plus'` |
| Dark mode | **Não existe.** As classes `dark:` ficam no código mas nunca ativam |

Próximo: [08-ANATOMIA-DE-UMA-TELA.md](08-ANATOMIA-DE-UMA-TELA.md)
