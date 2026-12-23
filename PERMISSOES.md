# Sistema de Permissões — admzv4-front

Documentação do sistema de permissões.
Separado do README.md principal para não poluí-lo.

---

## Visão geral

O sistema usa o backend devel para controlar o que cada usuário pode ver e fazer.
O PHP foi desacoplado do sidebar — agora todas as permissões vêm do devel.

| Mecanismo | Onde roda | Controla | Status |
|---|---|---|---|
| **Devel backend** | `admzdevel.bicbr.net:10802` | Quais menus aparecem + quais endpoints retornam dados | **Em uso** |
| **PHP** (phpApi.ts) | `admz.bicbr.net/php` | ~~Sidebar~~ (desacoplado) + Modal legado (`ModalAcesso`) | Legado |

---

## Como funciona (devel)

### Campo `data` no login

O login retorna todos os `acesso_id` do usuário logado. O login salva apenas os IDs em CSV no cookie `user_permissions` (bem abaixo de 4KB):

```
user_permissions = "1000,1010,1020,..."
```

### Fluxo do sidebar

1. Login → `result.data` → extrai acesso_ids → salva cookie `user_permissions` (CSV)
2. `(app)/+layout.server.ts` → lê cookie → passa `allowedAcessoIds: number[] | null`
3. `Sidebar.svelte` → cada item tem `acesso_id` → `isAllowed(id)` filtra o que mostra
4. Admin (`ROLE_ADMIN` / `ROLE_ADMIN_MASTER`) → `allowedAcessoIds = null` → vê tudo

---

## Mapeamento completo acesso_id × tela

Obtido do endpoint de login do devel (campo `data` com conta admin).

### Cadastros (1000)

| acesso_id | Descrição | view_id | Rota frontend |
|---|---|---|---|
| 1000 | Cadastros (grupo) | — | — |
| 1010 | Operadoras | operadora | `/cadastros/operadoras` |
| 1020 | SIM Cards | simcard | `/cadastros/simcard` |
| 1030 | Hosts | hosts | `/cadastros/hosts` |
| 1040 | Modalidades | modalidade | `/cadastros/modalidade` |
| 1050 | Loterias | loterias | `/cadastros/loterias` |
| 1060 | Regiões | regiao | `/cadastros/regiao` |

### Terminais (2000)

| acesso_id | Descrição | view_id | Rota frontend |
|---|---|---|---|
| 2000 | Terminais (grupo) | — | — |
| 2010 | Fabricantes | fabricante | `/terminais/fabricantes` |
| 2020 | Modelos | modelo | `/terminais/modelos` |
| 2030 | Software | software | `/terminais/software` |
| 2040 | Equipamentos | equipamento | `/terminais/equipamentos` |

### Empresa (3000)

| acesso_id | Descrição | view_id | Rota frontend |
|---|---|---|---|
| 3000 | Empresa (grupo) | — | — |
| 3010 | Gerente | gerente | `/empresa/gerente` |
| 3020 | Cobrador | cobrador | `/empresa/cobrador` |
| 3030 | Vendedor | vendedor | `/empresa/vendedor` |
| 3035 | Comissão por Loteria | comissaoloteriavendedor | `/empresa/comissaoloteria` |
| 3036 | Comissão por Modalidade | comissaomodalidade | `/empresa/comissaomodalidade` |
| 3040 | Terminal → Vendedor | terminalvendedor | `/empresa/terminalvendedor` |
| 3080 | Recados Vendedor | recados | `/empresa/recadosvendedor` |
| 3090 | Cotadas | cotadas | `/empresa/cotadas` |

### Movimento (4000)

| acesso_id | Descrição | view_id | Rota frontend |
|---|---|---|---|
| 4000 | Movimento (grupo) | — | — |
| 4010 | Administração Diária | administracaodiaria | `/movimento/administracaodiaria` |
| 4012 | Liberar Crédito | liberarcredito | `/movimento/liberarcredito` |
| 4020 | Movimento Sintético | movimentosintetico | `/movimento/movimentosintetico` |
| 4030 | Avisos | avisos | `/movimento/avisos` |
| 4040 | Descarga | descarga | `/movimento/descarga` |
| 4060 | Apuração | apuracao | `/movimento/apuracao` |
| 4080 | Exportação de Dados | exportacaodedados | `/movimento/exportacaodedados` |

### Financeiro (5000)

| acesso_id | Descrição | view_id | Rota frontend |
|---|---|---|---|
| 5000 | Financeiro (grupo) | — | — |
| 5010 | Despesas Fixas | despesasfixas | `/financeiro/despesasfixas` |
| 5020 | Lançamento - Vendedor | lancamentovendedor | `/financeiro/lancamentovendedor` |
| 5030 | Liberar Comissões | liberarcomissoes | `/financeiro/liberarcomissoes` |
| 5040 | Processar Lançamentos | processarlancamentos | `/financeiro/processarlancamentos` |
| 5050 | Saída Vendedor | saidasvendedor | `/financeiro/saidasvendedor` |
| 5060 | Listagem de Lançamentos | listagemdelancamentos | `/financeiro/listagemdelancamentos` |
| 5068 | Acerto de Cobrança | acertodecobranca | `/financeiro/acertodecobranca` |
| 5080 | Consulta Deve | consultadeve | `/financeiro/consultadeve` |
| 5090 | Resumo Diário | resumodiario | `/financeiro/resumodiario` |
| 5100 | Fluxo Caixa - Vendedor | fluxocaixavendedor | `/financeiro/fluxocaixavendedor` |
| 5110 | Fluxo Caixa - Período | fluxocaixaperiodo | `/financeiro/fluxocaixaperiodo` |
| 5120 | Folha Cobrança | folhacobranca | `/financeiro/folhacobranca` |

### Conta Corrente (6000)

| acesso_id | Descrição | view_id | Rota frontend |
|---|---|---|---|
| 6000 | Conta Corrente (grupo) | — | — |
| 6001 | Despesas Fixas - Gerente | despesasfixasgerente | `/conta-corrente/despesasfixasgerente` |
| 6002 | Despesas Fixas - Banca | despesasfixasbanca | `/conta-corrente/despesasfixasbanca` |
| 6010 | Lançamento - Gerente | lancamentogerente | `/conta-corrente/lancamentogerente` |
| 6020 | Saída Gerente | saidasgerente | `/conta-corrente/saidasgerente` |
| 6030 | Débito Gerente | debitogerente | `/conta-corrente/debitogerente` |
| 6035 | Folha Gerente | folhagerente | `/conta-corrente/folhagerente` |
| 6040 | Resumo Gerente | resumogerente | `/conta-corrente/resumogerente` |
| 6050 | Sobre Lucro | sobrelucrogerente | `/conta-corrente/sobrelucrogerente` |
| 6052 | Lançamentos Diversos | lancamentosdiversos | `/conta-corrente/lancamentosdiversos` |
| 6060 | Caixa Geral | caixageral | `/conta-corrente/caixageral` |
| 6070 | Lançamento Descarga | lancamentodescarga | `/conta-corrente/lancamentodescarga` |



### Relatórios (8000)

| acesso_id | Descrição | view_id | Rota frontend |
|---|---|---|---|
| 8000 | Relatórios (grupo) | relatorios | — |
| 8010 | PDV sem Produção | pdvsemproducao | `/relatorios/pdvsemproducao` |
| 8020 | Prêmios | premios | `/relatorios/premios` |
| 8030 | Nível de Apostas | nivelaposta | `/relatorios/nivelaposta` |
| 8040 | Listagem de Vendedores | listagemdevendedor | `/relatorios/listagemdevendedor` |
| 8042 | Listagem Comissão Retida | listagemdecomissaoretida | `/relatorios/listagemdecomissaoretida` |
| 8050 | Venda Diária | vendadiaria | `/relatorios/vendadiaria` |
| 8060 | Venda por Loteria | vendaporloteria | `/relatorios/vendaporloteria` |
| 8070 | Analítico de Vendas | analiticodevendas | `/relatorios/analiticodevendas` |
| 8080 | Movimento Vendedor | movimentovendedor | `/relatorios/movimentovendedor` |
| 8090 | Acumulado de Vendas | acumuladodevendas | `/relatorios/acumuladodevendas` |
| 8100 | Folhinha | folhinha | `/relatorios/folhinha` |
| 8110 | Folha Cobrança s/ Vendas | folhacobrancavendas | `/relatorios/folhacobrancavendas` |
| 8200 | Comissões | reportcomissoes | `/relatorios/reportcomissoes` |
| 8210 | Relatório Descarga | relatoriodescarga | `/relatorios/relatoriodescarga` |
| 8220 | Relatório Despesa | relatoriodespesa | `/relatorios/relatoriodespesa` |
| 8230 | Último Movimento | ultimomovimento | `/relatorios/ultimomovimento` |
| 8240 | Ranking Cancelados | cancelados | `/relatorios/cancelados` |

### Administração (9000)

| acesso_id | Descrição | view_id | Rota frontend |
|---|---|---|---|
| 9000 | Administração (grupo) | — | — |
| 9010 | Parâmetros | parametros | `/administracao/parametros` |
| 9015 | Central de Descarga | centraldescarga | `/administracao/centraldescarga` |
| 9020 | Tipos de Lançamentos | tiposdedespesa | `/administracao/tiposlancamentos` |
| 9030 | Formas de Pagamento | formasdepagamento | `/administracao/formaspagamento` |
| 9040 | Usuários | usuario | `/administracao/usuarios` |
| 9060 | Trocar Senha | senha | `/administracao/trocarsenha` |
| 9070 | Registro de Atividades | registrodeatividades | `/administracao/registroatividades` |

---

## Endpoints de permissão

### Ler permissões do usuário
```
GET /Usuario/:id/ler-permissoes-usuario
Authorization: Bearer <token>
```

**Retorno:** Árvore completa de todos os acesso_ids. Itens com `permissions` = concedido.

```json
{
  "success": true,
  "data": [
    { "acesso_id": 1000, "descricao": "Cadastros",  "tipo": "A", "parent_id": 0,    "permissions": "{ACCESS}" },
    { "acesso_id": 1010, "descricao": "Operadoras", "tipo": "C", "parent_id": 1000, "permissions": "{CREATE,READ,UPDATE,DELETE}" },
    { "acesso_id": 1020, "descricao": "SIM Cards",  "tipo": "C", "parent_id": 1000 }
  ]
}
```

**Comportamento real observado (devel):**
- Para `ROLE_ADMIN` (uid=1): retorna **HTTP 403**. Admin tem acesso total implícito, o endpoint não é aplicável para ele.
- Para outros perfis: retorna HTTP 200 com a árvore **completa** de todos os acesso_ids, onde itens com permissão têm o campo `permissions` preenchido e os demais vêm sem o campo.
- O body começa com debug PHP (`string(N) "..."`) antes do JSON real. O frontend extrai o JSON ignorando tudo antes do primeiro `{`.

### Salvar permissões do usuário
```
PATCH /Usuario/:id/salvar-permissoes-usuario
Authorization: Bearer <token>
Content-Type: application/json

Body: array com APENAS os itens concedidos
```

```json
[
  { "acesso_id": 1000, "perms": "{ACCESS}" },
  { "acesso_id": 1010, "perms": "{CREATE,READ,UPDATE,DELETE}" }
]
```

---

## Tipos de permissão

- `tipo: "A"` → acesso simples (grupo ou ação) → salvar com `perms: "{ACCESS}"`
- `tipo: "C"` → tela CRUD completa → salvar com `perms: "{CREATE,READ,UPDATE,DELETE}"` (ou subconjunto)

---

## Como o modal de permissões foi implementado (processo completo)

### Rota SvelteKit

**Arquivo:** `src/routes/(app)/administracao/usuarios/permissoes/+server.ts`
**URL:** `GET|PATCH /administracao/usuarios/permissoes?usuario_id=X`

> **Importante:** Rotas em `src/routes/api/` são interceptadas pelo Vite proxy em dev — o browser nunca chega ao SvelteKit. Para fetch autenticado browser → PHP, usar `src/routes/bff/...`. Para rotas que só são chamadas server-side (como esta, chamada pelo próprio `+page.server.ts` ou pelo layout), pode usar qualquer prefixo.

### Fluxo do GET (carregar árvore)

1. Decodifica o JWT do cookie `session_id` para obter o `uid` do admin logado
2. Faz chamada ao devel: `GET /Usuario/{uid_admin}/ler-permissoes-usuario` → retorna 403 para admin
3. Faz chamada ao devel: `GET /Usuario/{uid_alvo}/ler-permissoes-usuario` → retorna 76–80 itens
4. O body começa com debug PHP (`string(N) "..."`) — extrai a partir do primeiro `{`
5. Usa o array do usuário alvo como base da árvore (fullItems vazio por causa do 403)
6. Retorna a árvore completa com `permissions` preenchido para itens concedidos, `null` para os demais

### Fluxo do PATCH (salvar)

1. Recebe do browser: array de `{ acesso_id, perms }` — **somente os itens marcados**
2. `ModalPermissoes.buildPayload()` constrói esse array: pai marcado → `{ACCESS}`, filho tipo C → `{CREATE,READ,UPDATE,DELETE}`
3. Envia `PATCH /Usuario/{uid_alvo}/salvar-permissoes-usuario` com esse array no body
4. Retorna o resultado do devel

### Debug PHP no body da resposta

O backend devel retorna um prefixo de debug antes do JSON:
```
string(2) "42"
{"success":true,"data":[...]}
```
O `fetchPermissoes` localiza o primeiro `{` no texto e descarta tudo antes:
```ts
const jsonStart = text.indexOf('{');
if (jsonStart > 0) text = text.slice(jsonStart);
```

### Por que admin dá 403

O `ROLE_ADMIN` tem acesso total implícito. O endpoint `ler-permissoes-usuario` retorna 403 para ele porque admin não tem registros na tabela de permissões. Para montar a árvore completa, usamos a chamada com o usuário alvo — que sempre retorna todos os 76–80 itens disponíveis.

---

## Bug conhecido no backend (pendente fix do chefe)

**Sintoma:** ROLE_OPERATOR com permissões salvas recebe HTTP 500 ao acessar qualquer `grid-list`. O `combo-list` funciona normalmente.

**Erro exato:**
```
Cannot access offset of type string on string
[/var/www/admz/api/src/controllers/Controller.php:177]
```

**Reprodução via Postman:**
- Login como aspas (id=42) → pegar token JWT
- `GET /Operadora/combo-list` com token aspas → ✅ HTTP 200
- `GET /Operadora/grid-list` com token aspas → ❌ HTTP 500 (erro acima)
- `GET /Operadora/grid-list` com token admin → ✅ HTTP 200

**Diagnóstico confirmado:** Testado com o body EXATO do Postman do chefe (`{CREATE, READ, UPDATE, DELETE}` com espaços, mesmo formato da coleção oficial) — PATCH retorna `success: true`, mas grid-list ainda dá 500. O formato não é o problema. O PHP em `Controller.php:177` trata o campo `permissions` como array em vez de string, independente do formato. Afeta todos os ROLE_OPERATOR em todos os `grid-list`.

```php
// Linha com bug (provavelmente):
if ($perms['READ']) { ... }

// Fix correto:
$ops = array_map('trim', explode(',', trim($perms, '{}')));
if (in_array('READ', $ops)) { ... }
```

**Estado do frontend:** tudo correto.
- Permissões salvas via PATCH ✓
- Login do aspas retorna campo `data` com os acesso_ids corretos ✓
- Cookie `user_permissions` atualizado ✓
- Backend armazena as permissões (aceita o PATCH e retorna no login) ✓

**Testes realizados no Postman:**
- ✅ `GET /Usuario/42/ler-permissoes-usuario` → retorna 76 itens corretamente
- ✅ `PATCH /Usuario/42/salvar-permissoes-usuario` → `{"success":true}` com body exato do Postman do chefe
- ✅ `GET /Operadora/combo-list` com token aspas → 200 OK
- ❌ `GET /Operadora/grid-list` com token aspas → 500 (erro acima)
- ✅ `GET /Operadora/grid-list` com token admin → 200 OK

**Observações sobre o Read User Permissions:**
- Quando usuário tem permissão → item retorna COM campo `permissions` (ex: `"{READ}"`)
- Quando usuário NÃO tem permissão → item retorna SEM campo `permissions` (apenas acesso_id, descricao, tipo, parent_id)
- O endpoint retorna 76 itens (árvore grantável completa para usuários comuns)
- Grupo Financeiro (acesso_id: 5000) NÃO está na árvore do `ler-permissoes-usuario`, mas seus filhos (5010-5110) estão com `parent_id: 5000`
- Itens `tipo: "O"` (operações específicas, ex: "Visualizar Poule" 15410) são filhos de nós tipo C — terceiro nível, não mostrado no modal atual
- Alguns itens de Administração (9010, 9015, 9040, 9060, 9070) também não estão na árvore grantável

**Backend reordena as permissões:** enviamos `{CREATE, READ, UPDATE, DELETE}`, ele armazena como `{READ,CREATE,UPDATE,DELETE}` — normal, sem impacto.

**Quem resolve:** chefe (dono do backend devel em `/var/www/admz/api/src/controllers/Controller.php:177`).

---

## O que falta implementar

### Botões de ação condicionais nas páginas
Cada página CRUD deve verificar as permissões do usuário para o `acesso_id` correspondente:
- `{CREATE,READ,UPDATE,DELETE}` → mostra botões Criar, Editar, Excluir
- Somente `{READ}` ou `{ACCESS}` → esconde botões de escrita
- Sem permissão → redirecionar ou bloquear acesso à rota
