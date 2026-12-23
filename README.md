# admzv4-front

Painel administrativo para gestão de loterias. Migração de um sistema Angular legado para SvelteKit + Svelte 5 Runes.

---

## Stack

| | |
|---|---|
| Framework | SvelteKit 2 + Svelte 5 (Runes) |
| Linguagem | TypeScript strict |
| Estilo | Tailwind CSS v4 + Flowbite Svelte |
| Ícones | Lucide Svelte 1.0.1 |
| Gráficos | Chart.js |
| Build | Vite 8 — `adapter-node` |

---

## Setup

```bash
npm install
npm run dev   # http://localhost:5173
```

`.env`:
```env
PHP_SERVICE_USR=suporte
PHP_SERVICE_PWD=<md5>
```

Requer acesso a dois backends:
- **Devel**: `admzdevel.bicbr.net:10802` — operações principais
- **PHP**: `admz.bicbr.net/php` — permissões de usuário (`UsuarioAcesso`)

---

## Estrutura

```
src/
├── hooks.server.ts              # Auth guard + restauração de session cookie
├── lib/
│   ├── navItems.ts              # Árvore de menu com ícones dos subitens
│   ├── server/
│   │   ├── apiSession.ts        # In-memory store: session_id → cookie_value (fix 403)
│   │   └── phpApi.ts            # Auth conta de serviço PHP, token cacheado 20min
│   └── components/
│       ├── Header.svelte
│       ├── Sidebar.svelte       # Drawer lateral (< 1500px)
│       ├── NavBarTop.svelte     # Navbar horizontal (≥ 1500px)
│       └── ui/
│           ├── FilterDrawer/    # Painel de filtros (position: absolute, dentro do card)
│           ├── GenericSelect/   # Select com floating label
│           └── Pagination/      # Janela de 5 páginas
└── routes/
    ├── login/  logout/
    ├── bff/                     # Fetch autenticado browser → backend (ver seção BFF)
    └── (app)/                   # Rotas protegidas
        ├── home/
        ├── administracao/usuarios/
        │   └── permissoes/+server.ts   # ⚠ NÃO em /api/ — interceptado pelo proxy Vite
        ├── cadastros/  terminais/  empresa/
```

---

## Request flow e o problema do proxy Vite

Todo fetch ao backend passa pelo SvelteKit server — nunca direto do browser.

```
Browser  →  POST ?/save  →  +page.server.ts  →  PUT /Entidade/{id}  →  Backend devel
Browser  →  GET /bff/…   →  +server.ts       →  PHP  →  resposta
```

### Por que não usar `/api/`

O `vite.config.ts` tem proxy `/api → backend devel`. Consequências:

1. `src/routes/api/+server.ts` **nunca executa** em dev — o Vite intercepta antes do SvelteKit
2. O `session_id` chega URL-encoded do browser (`%3D` em vez de `=`); o proxy repassa o JWT corrompido → auth silenciosa com `200 OK` body vazio

**Solução:** todo fetch autenticado iniciado pelo browser usa `/bff/`. Essas rotas ficam em `src/routes/bff/` e são processadas server-side, onde `cookies.get()` decodifica o JWT corretamente.

```ts
// src/routes/bff/regiao/loterias/+server.ts
export const GET: RequestHandler = async ({ url, cookies }) => {
    const headers = buildHeaders(cookies); // JWT decodificado
    return fetch(`${API_BASE}/Regiao/…`, { headers });
};
```

### Headers de autenticação

Toda chamada ao backend usa `buildHeaders(cookies)` de `$lib/server/api.ts`:

```ts
{
  'Customer-Id':      '000',
  'X-Requested-With': 'XMLHttpRequest',
  'Cookie':           `cookie_value=${cookies.get('cookie_value')}`,
  'Authorization':    `Bearer ${cookies.get('session_id')}`,
  'Content-Type':     'application/json',
}
```

---

## Auth e session

`hooks.server.ts` executa em toda request, nesta ordem:

1. **`/logout`** — apaga 7 cookies com `Max-Age=0` via `new Response()` mutável (não `Response.redirect()`, que é imutável e rejeita `Set-Cookie` adicionais)
2. **Restauração de `cookie_value`** via session store se o browser não o enviou
3. **Decode do JWT** em `locals.user` (sem verificar assinatura — o backend já validou)
4. **Guard** — não autenticado → `/login`; autenticado tentando `/login` → `/home`

### Session store — `apiSession.ts`

Com `use:enhance`, o `Set-Cookie` do redirect de login às vezes não é commitado no cookie jar antes da próxima requisição. Resultado: `cookies.get('cookie_value')` retorna vazio → API devel responde 403 `"Sessao invalida"`.

Solução: mapa em memória `session_id → cookie_value`. O hook injeta o cookie via `event.cookies.set()` se estiver ausente — sem nenhuma alteração nos page servers. Usa `globalThis[Symbol.for(…)]` para sobreviver ao HMR.

---

## Dois padrões de API no backend

### REST — `DaoService` (maioria das entidades)

```
GET    /Entidade/grid-list?page=1&offset=0&limit=N
POST   /Entidade                    # criar
PUT    /Entidade/{id}               # editar — id não vai no body
DELETE /Entidade/{id}
```

Detecção no `+page.server.ts`:
```ts
const isUpdate = !!payload.entidade_id;
const { entidade_id, ...body } = payload;
fetch(isUpdate ? `…/Entidade/${entidade_id}` : '…/Entidade', {
    method: isUpdate ? 'PUT' : 'POST',
    body: JSON.stringify(isUpdate ? body : payload),
});
```

### Legado — serviço próprio (Loterias, Modalidade, Vendedor)

```
POST /Entidade/create   { acesso_id, action: 'save',   data: [{…}] }
POST /Entidade/delete   { acesso_id, action: 'delete', data: [{…}] }
```

Vendedor tem estrutura aninhada própria:
```json
{
  "acesso_id": 3030, "action": "save",
  "data": [{
    "vendedor_id": N, "act": "update|insert",
    "main": {…}, "finance": {…}, "personal": {…}, "reports": {…}, "notes": {…}
  }]
}
```

**Regra prática:** se o Angular original usava `DaoService` → REST. Se o payload tinha `acesso_id` → legado.

### Escalas de comissão (armadilha comum)

| Entidade | Campo | Escala no DB | Conversão |
|---|---|---|---|
| Gerente | `comissao` | valor direto (`15` = 15%) | nenhuma |
| Cobrador | `comissao` | ×100 (`1500` = 15%) | `÷100` no init, `×100` no save |
| Vendedor | `comissao` | valor direto | nenhuma |
| Vendedor | `comissao_gerente`, `comissao_cobrador` | ×100 | `÷100` / `×100` |
| Vendedor | valores financeiros (limites, empréstimo…) | ×100 (`15000` = R$ 150,00) | `÷100` / `×100` |

---

## Permissões

Dois mecanismos paralelos de controle de acesso:

| Mecanismo | Fonte | O que controla |
|---|---|---|
| Cookie `user_permissions` (gravado no login) | Devel | Lista de `acesso_id` permitidos — filtra os itens do menu |
| `UsuarioAcesso` | PHP | Operações por rota (Ler / Inserir+Alterar / Excluir) |

### Filtragem do menu (devel)

O login salva o campo `result.data` do devel como cookie `user_permissions`. O layout lê e passa `allowedAcessoIds: number[] | null` ao Sidebar e NavBarTop.

- `null` = admin (vê tudo)
- `acesso_id: 0` em `navItems.ts` = rota sem mapeamento devel → somente admin vê

### Modal de permissões (PHP — ícone ⚙️ na listagem de usuários)

`GET /administracao/usuarios/permissoes?usuario_id=X` — 3 fetches paralelos:
1. `getAllowedMenuOpts` — árvore de menus do usuário (requer o `cookie` PHP do usuário alvo)
2. `GET /Acesso/fetchAll?foruser=false` — opções customizadas por nó
3. `GET /UsuarioAcesso/read?usuario_id=X` — acessos já concedidos

Save: `POST /UsuarioAcesso/create` com `{ acesso_id: 9050, action: 'save', data: […] }`.

**Bitmask `controle`:** `1` = ler, `2` = excluir, `4` = inserir/alterar. Ex: `5` = ler+editar, `7` = total.

Response do devel (endpoint de permissões):
```json
{ "data": [
  { "acesso_id": 1000, "tipo": "A", "parent_id": 0,    "permissions": "{ACCESS}" },
  { "acesso_id": 1010, "tipo": "C", "parent_id": 1000, "permissions": "{CREATE,READ,UPDATE,DELETE}" }
]}
```
`tipo: "A"` = grupo de menu. `tipo: "C"` = rota com operações CRUD. `permissions: null` = sem acesso.

### Mapeamento acesso_id

| Range | Módulo |
|---|---|
| 1000–1060 | Cadastros (grupos + Operadoras, SIM Cards, Hosts, Modalidades, Loterias, Regiões) |
| 2000–2040 | Terminais (Fabricantes, Modelos, Software, Equipamentos) |
| 3000–3090 | Empresa (Gerente, Cobrador, Vendedor, Terminal→Vendedor…) |
| 4000–4080 | Movimento |
| 5000–5120 | Financeiro |
| 6000–6070 | Conta Corrente |
| 8000–8240 | Relatórios |
| 9000–9070 | Administração |

Mapeamento completo em [PERMISSOES.md](PERMISSOES.md).

### Mapeamento de perfis (devel)

| Letra (frontend) | ROLE (API) |
|---|---|
| `A` | `ROLE_ADMIN` |
| `G` | `ROLE_MANAGER` |
| `C` | `ROLE_COLLECTOR` |
| `O` | `ROLE_OPERATOR` |

No save de Usuário, enviar os dois campos — `perfil` (letra) e `profile` (ROLE) — o devel persiste pelo `profile`.

---

## Menu e navegação

`navItems.ts` define a árvore de grupos e subitens. O breakpoint `wide` (1500px) determina qual componente renderiza: abaixo, `Sidebar.svelte` como drawer; acima, `NavBarTop.svelte` como navbar horizontal. Definido em `app.css`: `--breakpoint-wide: 1500px`.

### Ícones

Dois níveis:

**Grupos** — `iconMap` em `Sidebar.svelte` e `NavBarTop.svelte`, mapeando `label` do grupo para componente:
```ts
const iconMap: Record<string, any> = {
  'Cadastros': FolderInput,
  'Terminais': Monitor,
  // …
};
```

**Subitens** — campo `icon` direto no `SubItem` em `navItems.ts`:
```ts
import Phone from 'lucide-svelte/icons/phone';
{ label: 'Operadora', acesso_id: 1010, path: '/cadastros/operadoras', icon: Phone }
```

Sempre importar pelo path individual (`lucide-svelte/icons/icon-name`). O barrel export (`from 'lucide-svelte'`) ainda causa erros de tipo no svelte-check mesmo na versão 1.0.1. Manter `optimizeDeps.exclude: ['lucide-svelte']` no `vite.config.ts`.

---

## Padrões de implementação

### ListContainer — prop `align`

Coluna com `align: 'right'` inverte a ordem ícone/label no cabeçalho para o label ficar alinhado à direita, espelhando os valores numéricos da coluna. `align: 'center'` centraliza o header.

```ts
columns={[
  { label: 'ID',       key: 'entidade_id', align: 'right'  },
  { label: 'Estado',   key: 'status',      align: 'center' },
  { label: 'Nome',     key: 'nome' },  // omitido = left
]}
```

Células da coluna numérica usam sempre `tabular-nums text-[13px] text-gray-600 dark:text-gray-400` + `font-mono` para dígitos longos. ID cells usam `px-4 w-16` (ou `w-20`) para separação visual.

### animate-progress (barra de loading)

Centralizado em `app.css` — não criar `@keyframes` locais nas páginas:

```css
@keyframes progress {
  0%   { transform: translateX(-133%); }
  100% { transform: translateX(300%); }
}
.animate-progress { animation: progress 1.5s infinite linear; will-change: transform; }
```

Uso nas páginas:
```svelte
{#if loading}
  <div class="h-0.5 w-full bg-blue-50 overflow-hidden relative z-10 shrink-0">
    <div class="h-full bg-blue-600 w-1/3 rounded absolute animate-progress"></div>
  </div>
{:else}
  <div class="h-0.5 w-full bg-transparent shrink-0"></div>
{/if}
```

### Paginação

| Tipo | Quando usar | Detalhe |
|---|---|---|
| Server-side | Listas grandes ou com filtros complexos | Parâmetros na URL; `goto({ invalidateAll: true, noScroll: true, keepFocus: true })` — sem `invalidateAll` a URL muda mas o `load` não re-executa |
| Client-side | Listas pequenas (`< 500` registros) | `limit=999`, `$derived` faz `slice`, `Pagination` controla `currentPage` |

### FilterDrawer

`position: absolute`, deve ser filho do container com `relative overflow-hidden`. Não cobre a viewport inteira — desliza dentro do card da página.

### Acessibilidade mobile

Todos os modais usam tamanhos responsivos — maior no celular, compacto no PC (breakpoint `sm:` = 640px):

| Elemento | Mobile | PC (sm+) |
|---|---|---|
| Botões de ação | `py-2.5 text-base` | `py-1.5 text-sm` |
| Campos `FloatField` / `SelectField` | `text-base` | `text-sm` |
| Label flutuante (preenchida) | `text-xs` | `text-[11px]` |
| Título do modal (`ModalShell`) | `text-base` | `text-sm` |
| Opções do dropdown `SelectField` | `py-3 text-base` | `py-2 text-sm` |

`FloatField`: o asterisco (`*`) dos campos obrigatórios fica **verde** enquanto o campo está em foco, vermelho em caso de erro de validação.

### Checkboxes

Backend trafega `0/1`. Converter para `boolean` no init do form; reconverter no submit.

### Toast

```ts
import { showToast } from '$lib/stores/toast';
showToast('Mensagem.', 'success' | 'error' | 'warning' | 'info');
```

Auto-dismiss em 3,5s. O componente já prefixia "SUCESSO" / "ERRO" — não repetir no texto.

### Dark mode

Não existe. `@custom-variant dark (&:where(.dark, .dark *))` em `app.css` está presente apenas para impedir que o tema escuro do sistema operacional ative estilos Flowbite. Nenhuma classe `.dark` é adicionada ao `<html>`.

---

## Rotas implementadas

| Rota | Observação |
|---|---|
| `/home` | Dashboard com gráficos e atalhos — dados estáticos por enquanto |
| `/cadastros/hosts` | Somente leitura |
| `/cadastros/modalidade` | Edição de campos numéricos apenas (sem criar/excluir) |
| `/cadastros/loterias` | CRUD — padrão legado (`/Loterias/create`, `/Loterias/delete`) |
| `/cadastros/operadoras` | CRUD — paginação server-side |
| `/cadastros/regiao` | CRUD + sub-modais de loterias e cotações via BFF |
| `/cadastros/simcard` | CRUD — paginação server-side |
| `/terminais/fabricantes` | CRUD |
| `/terminais/modelos` | CRUD |
| `/terminais/software` | Download binário (zip + PDF) via server action |
| `/terminais/equipamentos` | CRUD — paginação server-side, badge de status, regra de vendedor |
| `/empresa/gerente` | CRUD — campos condicionais (`sobrelucro`, `cobranca_geral`) |
| `/empresa/cobrador` | CRUD — comissão armazenada ×100 no backend |
| `/empresa/vendedor` | Frontend completo — validar nomes de campo com o backend (`nome_gerente`, `nome_regiao`, `nome_cobrador`, `qtde_terminais`) |
| `/administracao/usuarios` | CRUD + modal de permissões (ícone ⚙️) |

### Status dos endpoints PHP — sub-modais de Região

| Operação | Endpoint | Status |
|---|---|---|
| Loterias associadas / disponíveis | `GET /Regiao/:id/loterias-{associadas,nao-associadas}` | ✅ |
| Adicionar loterias | `PATCH /Regiao/:id/adicionar-loterias` body: `{ "data": [id…] }` | ✅ *(retorna 500 no log, mas `success=true` — bug no `user_log` do PHP)* |
| Remover loteria | `PATCH /Regiao/:id/remover-loteria/:loteria_id` | ✅ *(idem)* |
| Cotações associadas / disponíveis | `GET /Regiao/:id/modalidades-{associadas,nao-associadas}` | ✅ |
| Adicionar / remover cotação | `PATCH /Regiao/:id/{adicionar,remover}-modalidades` | ❌ 405 — pendente no PHP |

### Stubs "Em desenvolvimento" criados

As rotas abaixo têm `+page.svelte` com tela placeholder. Navegação via menu e Acesso Rápido funcionam.

**Movimento (7):** administracaodiaria, liberarcredito, movimentosintetico, avisos, descarga, apuracao, exportacaodedados  
**Financeiro (12):** despesasfixas, lancamentovendedor, liberarcomissoes, processarlancamentos, saidasvendedor, listagemdelancamentos, acertodecobranca, consultadeve, resumodiario, fluxocaixavendedor, fluxocaixaperiodo, folhacobranca  
**Conta Corrente (11):** despesasfixasgerente, despesasfixasbanca, lancamentogerente, saidasgerente, debitogerente, folhagerente, resumogerente, sobrelucrogerente, lancamentosdiversos, caixageral, lancamentodescarga  
**Relatórios (17):** pdvsemproducao, premios, nivelaposta, listagemdevendedor, listagemdecomissaoretida, vendadiaria, vendaporloteria, analiticodevendas, movimentovendedor, acumuladodevendas, folhinha, folhacobrancavendas, reportcomissoes, relatoriodescarga, relatoriodespesa, ultimomovimento, cancelados  
**Empresa:** comissaomodalidade

### Pendentes (sem implementação)

**Empresa:** Terminal→Vendedor, Recados Vendedor, Comissão por Loteria, Cotadas  
**Administração:** Parâmetros, Central de Descarga, Formas de Pagamento, Tipos de Lançamentos, Registro de Atividades, Trocar Senha

---

## Endpoints por backend

**Devel (`admzdevel.bicbr.net:10802`):**

```
POST   /login
GET/POST/PUT/DELETE  /Usuario, /Gerente, /Cobrador, /Simcard
GET/POST/PUT/DELETE  /Fabricante, /Modelo, /Equipamento
GET/POST/PUT/DELETE  /Regiao, /Operadora
GET                  /Modalidade/grid-list  ·  POST /Modalidade/create
GET                  /Loterias/grid-list    ·  POST /Loterias/create  ·  POST /Loterias/delete
GET                  /Vendedor/grid-list    ·  POST /Vendedor/save    ·  DELETE /Vendedor/:id
GET                  /Contas/grid-list
GET                  /Software/grid-list    ·  POST /Software/getApp  ·  POST /Software/getTutorial
GET/PATCH            /Usuario/:id/ler-permissoes-usuario
GET/PATCH            /Usuario/:id/salvar-permissoes-usuario
```

> `/Usuario/read`, `/Gerente/fetchAll`, `/Cobrador/fetchAll` existem no Angular original mas retornam 403/404 no devel — não usar.
> `/TipoAposta/grid-list` retorna 405 em qualquer método — endpoint não exposto neste devel. Buscar via PHP: `GET /TipoAposta/fetchAll?foruser=false`.

**PHP (`admz.bicbr.net/php`):**

```
POST  /Authenticate/read                        # token cacheado 20min em phpApi.ts
GET   /Usuario/read                             # campo `cookie` necessário para getAllowedMenuOpts
GET   /UsuarioAcesso/getAllowedMenuOpts
GET   /Acesso/fetchAll?foruser=false
GET   /UsuarioAcesso/read?usuario_id=X
POST  /UsuarioAcesso/create
GET   /Regiao/:id/loterias-{associadas,nao-associadas}
GET   /Regiao/:id/modalidades-{associadas,nao-associadas}
PATCH /Regiao/:id/{adicionar-loterias,remover-loteria/:id}
```

---

## Segurança (pontos a revisar antes do deploy)

- `NODE_TLS_REJECT_UNAUTHORIZED=0` — certificado autoassinado no devel
- `csrf.checkOrigin: false` em `svelte.config.js`
- Cookies `session_id` / `cookie_value`: `httpOnly`, `sameSite: lax` (necessário para HTTP local + `use:enhance`)
- Cookies de permissão (`user_permissions`, `current_usr`): `sameSite: strict`
