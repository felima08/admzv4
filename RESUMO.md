# Resumo do Projeto — admzv4-front

Painel administrativo web para gestão de loterias. Migração de um sistema Angular legado para **SvelteKit 2 + Svelte 5 Runes + TypeScript + Tailwind CSS v4**.

---

## Stack

| | |
|---|---|
| Framework | SvelteKit 2 + Svelte 5 (Runes) |
| Linguagem | TypeScript strict |
| Estilo | Tailwind CSS v4 + Flowbite Svelte |
| Ícones | Lucide Svelte 1.0.1 (imports individuais) |
| Build | Vite 8 + adapter-node |

---

## Backends

| Backend | URL | Usado para |
|---|---|---|
| Devel | `admzdevel.bicbr.net:10802` | Login, CRUD de todas as entidades |
| PHP | `admz.bicbr.net/php` | Permissões de usuário (`UsuarioAcesso`) |

---

## O que está implementado

### Cadastros
- [x] Hosts — somente leitura
- [x] Modalidades — edição de campos numéricos
- [x] Loterias — CRUD completo (grid de cards)
- [x] Operadoras — CRUD paginado server-side
- [x] Região — CRUD + sub-modais de Loterias e Cotações
- [x] SIM Cards — CRUD paginado + sub-modal de Terminais

### Terminais
- [x] Fabricantes — CRUD simples
- [x] Modelos — CRUD com select de fabricante
- [x] Software — download de binários (zip + PDF)
- [x] Equipamentos — CRUD completo, badge de status, simcards duplos

### Empresa
- [x] Gerente — CRUD com campos condicionais e sobrelucro
- [x] Cobrador — CRUD (comissão armazenada ×100)
- [x] Vendedor — frontend completo (aguardando validação dos campos com o backend)
- [ ] Terminal → Vendedor — placeholder
- [ ] Recados Vendedor — placeholder
- [ ] Comissão por Loteria — placeholder
- [x] Comissão por Modalidade — stub criado
- [ ] Cotadas — placeholder

### Administração
- [x] Usuários — CRUD + modal de permissões (⚙️)
- [ ] Parâmetros — placeholder
- [ ] Central de Descarga — placeholder
- [ ] Formas de Pagamento — placeholder
- [ ] Tipos de Lançamentos — placeholder
- [ ] Trocar Senha — placeholder
- [ ] Registro de Atividades — placeholder

### Movimento (stubs criados — "Em desenvolvimento")
- [ ] Administração Diária
- [ ] Liberar Crédito
- [ ] Movimento Sintético
- [ ] Avisos
- [ ] Descarga
- [ ] Apuração
- [ ] Exportação de Dados

### Financeiro (stubs criados — "Em desenvolvimento")
- [ ] Despesas Fixas · Lançamento Vendedor · Liberar Comissões · Processar Lançamentos
- [ ] Saída Vendedor · Listagem de Lançamentos · Acerto de Cobrança · Consulta Deve
- [ ] Resumo Diário · Fluxo Caixa Vendedor · Fluxo Caixa Período · Folha Cobrança

### Conta Corrente (stubs criados — "Em desenvolvimento")
- [ ] Desp. Fixas Gerente/Banca · Lanç. Gerente · Saída/Débito Gerente · Folha Gerente
- [ ] Resumo Gerente · Sobre Lucro · Lanç. Diversos · Caixa Geral · Lanç. Descarga

### Relatórios (stubs criados — "Em desenvolvimento")
- [ ] 17 rotas: PDV, Prêmios, Nível Apostas, Listagem Vendedores, Comissão Retida,
      Venda Diária/Loteria, Analítico, Movimento, Acumulado, Folhinha,
      Folha Cobrança Vendas, Comissões, Descarga, Despesa, Último Movimento, Cancelados

---

## Conceitos-chave

### Dois padrões de API no backend

**REST — maioria das entidades:**
```
GET    /Entidade/grid-list
POST   /Entidade           # criar
PUT    /Entidade/{id}      # editar (id não vai no body)
DELETE /Entidade/{id}
```

**Legado — Loterias, Modalidade, Vendedor:**
```
POST /Entidade/create  { acesso_id, action: 'save',   data: [{…}] }
POST /Entidade/delete  { acesso_id, action: 'delete', data: [{…}] }
```

### Por que existe a pasta `/bff/`

Quando o browser faz fetch direto ao backend, o cookie de sessão chega com caracteres URL-encoded (`%3D` em vez de `=`) e corrompido. A solução é fazer o browser chamar `/bff/`, que é processado pelo servidor SvelteKit — ele lê o cookie corretamente e repassa ao backend.

### Session store (`apiSession.ts`)

Com `use:enhance`, o `Set-Cookie` do login às vezes não chega ao próximo request, gerando 403. Um mapa em memória `session_id → cookie_value` resolve isso — o `hooks.server.ts` injeta o cookie ausente automaticamente.

### Escalas de comissão

| Entidade | Campo | No banco | Conversão |
|---|---|---|---|
| Cobrador | `comissao` | ×100 (1500 = 15%) | ÷100 ao carregar, ×100 ao salvar |
| Vendedor | `comissao_gerente`, `comissao_cobrador` | ×100 | idem |
| Vendedor | valores financeiros | ×100 (15000 = R$ 150,00) | idem |
| Gerente / Vendedor | `comissao` | direto (15 = 15%) | nenhuma |

### Breakpoints do layout

| Breakpoint | Valor | O que muda |
|---|---|---|
| `sm:` (Tailwind) | 640px | Botões e campos: mobile → PC |
| `wide:` (customizado) | 1500px | Menu: Sidebar drawer → NavBarTop horizontal |

### Acessibilidade mobile (modais)

| Elemento | Mobile | PC (sm+) |
|---|---|---|
| Botões | `py-2.5 text-base` | `py-1.5 text-sm` |
| FloatField / SelectField | `text-base` | `text-sm` |
| Título do modal | `text-base` | `text-sm` |

---

## Arquivos principais

| Arquivo | O que faz |
|---|---|
| `src/hooks.server.ts` | Guard de auth + restauração de cookie |
| `src/lib/navItems.ts` | Árvore de menu com ícones |
| `src/lib/server/apiSession.ts` | Fix do 403 pós-login |
| `src/lib/server/phpApi.ts` | Auth PHP com cache de token 20min |
| `src/lib/components/ListContainer.svelte` | Tabela genérica com sort, snippet e prop `align` (right/center) |
| `src/lib/components/FloatField.svelte` | Input com label flutuante animada |
| `src/lib/components/SelectField.svelte` | Select com label flutuante + portal |
| `src/lib/components/ModalShell.svelte` | Container padrão dos modais |
| `src/lib/components/Sidebar.svelte` | Menu lateral (< 1500px) |
| `src/lib/components/NavBarTop.svelte` | Navbar horizontal (≥ 1500px) |
| `src/routes/bff/` | Fetch autenticado browser → backend |

---

## Convenções visuais das tabelas

- Células numéricas: `tabular-nums text-[13px] text-gray-600 dark:text-gray-400`
- Dígitos longos (IDs, CPF): adicionar `font-mono`
- Colunas numéricas: `align: 'right'` no column config do ListContainer
- IDs: `px-4 w-16` na célula para separação visual da coluna seguinte
- Barra de loading: classe `animate-progress` (definida globalmente em `app.css`)

---

## Documentação de apoio

| Arquivo | Conteúdo |
|---|---|
| `CHECKLIST.md` | Lista de tudo que falta fazer com checkboxes — use para acompanhar o progresso |
| `GUIA-PAGINAS.md` | Como criar novas páginas CRUD: server, svelte, campos, paginação, exemplos |
| `README.md` | Documentação técnica completa: auth, API, padrões, endpoints |
| `PERMISSOES.md` | Mapeamento de acesso_id por módulo |

---

## Pontos de atenção antes do deploy

- `NODE_TLS_REJECT_UNAUTHORIZED=0` — remover em produção
- `csrf.checkOrigin: false` em `svelte.config.js` — revisar
- Senha de login enviada como MD5 (requisito do backend legado)
- `/TipoAposta/grid-list` não existe no devel Java — usar PHP `/TipoAposta/fetchAll?foruser=false`
