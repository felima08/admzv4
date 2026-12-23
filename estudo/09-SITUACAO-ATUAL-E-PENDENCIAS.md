# 9 — Situação atual e pendências (outubro/2026)

## O que está pronto

| Grupo | Tela | Situação |
|---|---|---|
| — | `/home` (dashboard) | Visual pronto, **dados fixos no código** (aguardando endpoint) |
| Cadastros | Hosts | ✅ Somente leitura |
| | Modalidades | ✅ Edita campos numéricos (legado) |
| | Loterias | ✅ CRUD (grid de cards) |
| | Operadoras | ✅ CRUD |
| | Região | ✅ CRUD + sub-modais Loterias e Cotações (cotações: salvar pendente no backend) |
| | SIM Cards | ✅ CRUD + sub-modal Terminais |
| Terminais | Fabricantes, Modelos, Equipamentos | ✅ CRUD |
| | Software | ✅ Download |
| Empresa | Gerente, Cobrador | ✅ CRUD |
| | Vendedor | 🟡 Front pronto; backend novo publicado, **conexão em andamento** |
| Administração | Usuários | ✅ CRUD + modal de permissões |

**58 telas** ainda mostram "Em desenvolvimento": todas de Movimento, Financeiro,
Conta Corrente e Relatórios, mais 5 de Empresa e 6 de Administração.

---

## Em andamento agora

### Conectar o Vendedor ao backend novo — detalhes em [13-VENDEDOR-CONEXAO.md](13-VENDEDOR-CONEXAO.md)
- ✅ `grid-list`, `combo-list`, `Read`, `terminais-associados` e **Create (`POST /Vendedor`)** funcionando
- ✅ `nome_gerente` e `nome_regiao` confirmados no grid
- ❌ Grid não devolve `cobrador_id`, `nome_cobrador` nem quantidade de terminais (pedido ao chefe)
- ❌ Rotas de comissão por loteria dão 405 com id preenchido (pedido ao chefe)
- ⚠️ Valores em R$: API recebe em centavos e devolve em reais → tirar o `÷100` do modal
- ⏳ Trocar o `save` legado (`/Vendedor/save`) pelo `apiSave` e tirar o embrulho do payload

### Componentização (exercício em [COMPONENTIZAR-VENDEDOR.md](../COMPONENTIZAR-VENDEDOR.md))
- ✅ `getPaging` criado e aplicado em Vendedor, Gerente e Cobrador
- ⏳ `getFilters` (filtros) — em andamento
- ⏳ `save` do Vendedor — depende do backend

---

## Esperando o backend (chefe)

| # | Problema | Efeito no front |
|---|---|---|
| 1 | `grid-list` dá 500 para ROLE_OPERATOR (`Controller.php:177`) | Não dá para testar com usuário não-admin |
| 2 | ~~`terminais-associados` dava 500~~ | ✅ Corrigido em nov/2026 |
| 3 | `grid-list` de Vendedor sem `cobrador_id`, `nome_cobrador` e qtd. de terminais | Colunas Cobrador/Terminais vazias; filtro e select de cobrador |
| 4 | `GET /Vendedor/{id}/comissao-loteria` e `PATCH .../adicionar-loteria-comissao/{id}` dão 405 | Bloqueia Comissão por Loteria |
| 5 | `PATCH /Regiao/:id/adicionar-modalidades` dá 405 | Não salva cotações da região |
| 6 | Endpoint do dashboard | `/home` com dados reais |
| 7 | Endpoints das 58 telas novas | Começar Movimento, Financeiro, etc. |
| 8 | Atualizar o PHP dos servidores (falha "php2shell", out/2026) | Segurança |

---

## Problemas conhecidos no front

| Prioridade | Problema | Onde |
|---|---|---|
| 🔴 antes de produção | `NODE_TLS_REJECT_UNAUTHORIZED = '0'` | `api.ts`, `phpApi.ts`, `login/+server.ts` |
| 🔴 antes de produção | `csrf: { checkOrigin: false }` | `svelte.config.js` |
| 🔴 | Sem proteção de rota por permissão (só o menu esconde) | `(app)/+layout.server.ts` |
| 🟡 | Token vencido → telas vazias, sem mandar para o login | `hooks.server.ts` + `api.ts` |
| 🟡 | `apiSave` não confere `success: false` → mostra "salvo com sucesso" | `api.ts` e as telas |
| 🟡 | Software e Terminais do SIM Card usam `/api/` (não funcionam em dev) | `software/+page.svelte`, `simcard/ModalTerminais.svelte` |
| 🟡 | URL com `.` pula a verificação de login | `hooks.server.ts` |
| 🔵 | 46 `console.log` de debug | vários (lista no CHECKLIST) |
| 🔵 | Arquivos sem uso: `api/regiao/*`, `api/usuario/permissoes`, `ModalAcesso.svelte`, `usuarios/acesso/+server.ts`, `getMenuFilter` | — |
| 🔵 | `$app/stores` (forma antiga) em várias telas; o novo é `$app/state` | telas |
| 🔵 | Ícones repetidos em Conta Corrente e Relatórios | `navItems.ts` |

## Documentação desatualizada (cuidado ao ler)

| Arquivo | O que está errado |
|---|---|
| README / RESUMO | Dizem que **Loterias** é legado. Hoje usa `apiSave` (REST). Só Modalidade e o save do Vendedor são legado |
| README | Descreve o modal de permissões pelo PHP (`ModalAcesso`, bitmask). O atual é o `ModalPermissoes`, pelo devel |
| README | Mostra uma pasta `logout/` que não existe (o logout é no hook) |
| BFF.md | Diz que o BFF chama o PHP; ele chama o devel (`API_BASE`). Não lista o `bff/modalidades` |
| RESUMO | Marca "Comissão por Modalidade" como feita; é só um stub |

Próximo: [10-COMO-EXPLICAR-O-PROJETO.md](10-COMO-EXPLICAR-O-PROJETO.md)
