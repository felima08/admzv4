# admzv4-front — Documentação Detalhada

Este documento explica o projeto em detalhes, incluindo o porquê de cada decisão técnica. É voltado para quem quer entender o funcionamento completo do sistema, não apenas usá-lo.

---

## O que é este projeto?

É um painel administrativo web para gerenciamento de loterias. Ele foi construído com **SvelteKit + Svelte 5 + TypeScript + Tailwind CSS**, e é uma migração de um sistema antigo feito em Angular.

A ideia é que os funcionários usem esse painel para gerenciar terminais, vendedores, cobradores, gerentes, financeiro, relatórios e outras funções do dia a dia.

---

## Tecnologias utilizadas

| Camada | Tecnologia | Por que foi escolhida |
|---|---|---|
| Framework | SvelteKit + Svelte 5 (Runes) | SSR nativo, Form Actions, roteamento por arquivo |
| Linguagem | TypeScript (strict) | Tipagem em todo o projeto, evita erros em runtime |
| Estilização | Tailwind CSS v4 + Flowbite Svelte | Utilitários inline + componentes prontos |
| Ícones | Lucide Svelte 1.0.1 | Biblioteca de ícones SVG para Svelte |
| Gráficos | Chart.js | Gráficos de linha e rosca no dashboard |
| Build | Vite 8 | Bundler rápido com HMR |
| Deploy | `@sveltejs/adapter-node` | Gera um servidor Node.js standalone |

---

## Pré-requisitos

- Node.js 18+
- npm 9+
- Acesso à API backend devel (`admzdevel.bicbr.net:10802`) — operações principais do sistema
- Acesso à API PHP (`admz.bicbr.net/php`) — necessário apenas para o módulo de permissões de usuário

---

## Instalação e execução

```bash
npm install          # instala as dependências
npm run dev          # inicia o servidor de desenvolvimento em http://localhost:5173
npm run build        # gera o build de produção na pasta /build
node build           # executa o build de produção
npm run check        # verifica tipos TypeScript
```

---

## Variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
PHP_SERVICE_USR=suporte
PHP_SERVICE_PWD=<hash_md5_da_senha>
```

Essas credenciais são usadas exclusivamente para autenticar no backend PHP e gerenciar permissões de usuário (`UsuarioAcesso`). São diferentes das credenciais de login do sistema — aquelas são digitadas pelo usuário na tela de login.

---

## Estrutura de arquivos

```
src/
├── app.html                    # Template HTML base da aplicação
├── app.css                     # Configurações globais do Tailwind (breakpoints, fontes, cores)
├── app.d.ts                    # Tipos globais do TypeScript (locals do SvelteKit, etc.)
├── hooks.server.ts             # Roda em TODA requisição antes de qualquer rota (guard, auth)
│
├── lib/
│   ├── api.ts                  # Função utilitária que monta os headers para chamadas ao backend
│   ├── navItems.ts             # Definição da árvore de menu: grupos, subitens e ícones
│   ├── stores/
│   │   ├── store.ts            # Estado global reativo: controla se o sidebar está aberto
│   │   └── toast.ts            # Sistema de notificações (toast) global
│   ├── interfaces/             # Tipos TypeScript: IUsuario, IOperadora, ISimcard, etc.
│   ├── server/                 # Código que roda APENAS no servidor (nunca no browser)
│   │   ├── apiSession.ts       # Store em memória: session_id → cookie_value (explicado abaixo)
│   │   └── phpApi.ts           # Autenticação PHP com conta de serviço + cache de 20 minutos
│   └── components/
│       ├── Header.svelte       # Barra superior com logo, menu horizontal e botão de logout
│       ├── Sidebar.svelte      # Menu lateral deslizante (usado em telas menores)
│       ├── NavBarTop.svelte    # Navbar horizontal com dropdowns (usado em telas maiores)
│       ├── ListContainer.svelte# Componente genérico de tabela (usa snippets do Svelte 5)
│       ├── LogoutButton.svelte # Botão de logout com modal de confirmação
│       └── ui/
│           ├── FilterDrawer/   # Painel de filtros deslizante (fica dentro do card da página)
│           ├── GenericSelect/  # Dropdown customizado com label flutuante animada
│           └── Pagination/     # Paginação com janela de 5 páginas + ellipsis
│
└── routes/
    ├── login/                  # Tela de login (autentica no devel + PHP)
    ├── logout/                 # Limpa cookies e redireciona para /login
    ├── bff/                    # "Backend for Frontend" — fetch autenticado do browser (ver seção)
    └── (app)/                  # Grupo de rotas protegidas — requerem sessão ativa
        ├── +layout.server.ts   # Carrega permissões do usuário para o menu
        ├── +layout.svelte      # Layout raiz: Header + Sidebar + área de conteúdo
        ├── home/               # Dashboard com gráficos, cards e atalhos
        ├── administracao/
        │   └── usuarios/
        │       ├── +page.svelte        # Lista de usuários com filtros
        │       ├── +page.server.ts     # load (busca dados) + actions (save, delete)
        │       ├── ModalEdit.svelte    # Modal de criação e edição de usuário
        │       ├── ModalAcesso.svelte  # Modal de permissões (ícone de engrenagem)
        │       └── permissoes/
        │           └── +server.ts      # API route interna para permissões (PHP)
        ├── cadastros/
        │   ├── hosts/          # Somente leitura
        │   ├── loterias/       # CRUD com grid de cards
        │   ├── modalidade/     # Edição de valores numéricos
        │   ├── regiao/         # CRUD + sub-modais (Loterias e Cotações)
        │   ├── simcard/        # CRUD paginado + sub-modal de Terminais
        │   └── operadoras/     # CRUD paginado com filtros
        ├── empresa/
        │   ├── gerente/        # CRUD com campos condicionais e sobrelucro
        │   ├── cobrador/       # CRUD com comissão ×100
        │   ├── vendedor/       # CRUD com 7 abas e payload aninhado (aguarda backend)
        │   └── ...             # placeholders (terminalvendedor, recadosvendedor, etc.)
        └── terminais/
            ├── fabricantes/    # CRUD simples
            ├── modelos/        # CRUD com select de fabricante
            ├── software/       # Download de arquivos binários (zip + PDF)
            └── equipamentos/   # CRUD completo com status badge e simcards duplos
```

---

## Como o SvelteKit funciona neste projeto

### O papel do servidor

Em SvelteKit, cada página pode ter um arquivo `+page.server.ts` que roda exclusivamente no servidor Node.js. Isso é diferente de um React SPA tradicional onde tudo rodaria no browser.

**Por que isso importa aqui?** Porque as chamadas ao backend precisam de cookies de sessão para autenticar. Se o browser fizesse as chamadas direto, os cookies de sessão ficariam expostos ao JavaScript da página — o que seria um risco de segurança. Com o SvelteKit server no meio, o browser só vê o HTML já renderizado e os dados formatados.

### Função `load`

Cada `+page.server.ts` tem uma função `load` que roda quando o usuário acessa a rota. Ela busca os dados necessários no backend e os passa para o `+page.svelte` via `data`:

```ts
// +page.server.ts
export const load: PageServerLoad = async ({ cookies, url }) => {
    const res = await fetch(`${API_BASE}/Simcard/grid-list`, {
        headers: buildHeaders(cookies)
    });
    const data = await res.json();
    return { simcards: data.data, total: data.total };
};
```

```svelte
<!-- +page.svelte -->
<script>
    let { data } = $props(); // recebe o que o load retornou
    // data.simcards, data.total
</script>
```

### Form Actions

Operações de escrita (criar, editar, excluir) usam **Form Actions** do SvelteKit. Isso significa que ao clicar em "Salvar", o browser envia um `POST` para a mesma página com `?/save`, e o servidor processa e redireciona:

```ts
// +page.server.ts
export const actions = {
    save: async ({ request, cookies }) => {
        const formData = await request.formData();
        // processa e chama a API...
        return { success: true };
    },
    delete: async ({ request, cookies }) => { /* ... */ }
};
```

```svelte
<!-- +page.svelte -->
<form method="POST" action="?/save" use:enhance>
    <input name="nome" />
    <button type="submit">Salvar</button>
</form>
```

O `use:enhance` do SvelteKit faz o submit via JavaScript (sem recarregar a página inteira) e chama `invalidateAll()` para atualizar os dados da `load` após salvar.

---

## O layout da aplicação

### Breakpoint `wide:` (1500px)

O projeto define um breakpoint customizado chamado `wide` em `app.css`:

```css
--breakpoint-wide: 1500px;
```

Isso é o que controla qual menu aparece:
- **Abaixo de 1500px**: aparece o botão hamburguer (☰) no header, e clicar nele abre o `Sidebar.svelte` como um drawer deslizante pela esquerda
- **Acima de 1500px**: o hamburguer some (`wide:hidden`) e a `NavBarTop.svelte` aparece com dropdowns horizontais (`hidden wide:flex`)

O motivo de 1500px é que o menu horizontal tem muitos grupos (Cadastros, Terminais, Empresa, Movimento, Financeiro, Conta Corrente, Relatórios, Administração) e precisa de bastante espaço.

### Layout fixo com scroll interno

O `+layout.svelte` usa `h-screen overflow-hidden` no container raiz para fixar o layout na viewport. O scroll acontece apenas dentro da `<main>`, que tem `overflow-y-auto`. Cada página usa `h-full flex-col` para que a paginação fique sempre visível na parte inferior sem precisar rolar até ela.

---

## Os dois backends

Este projeto se comunica com **dois backends diferentes**, e é importante entender a diferença:

| Backend | URL | Usado para |
|---|---|---|
| Devel | `admzdevel.bicbr.net:10802` | Login, CRUD de todas as entidades principais |
| PHP (produção) | `admz.bicbr.net/php` | Exclusivamente para permissões de usuário (`UsuarioAcesso`) |

O motivo de ter dois backends é que as permissões de usuário ficam num servidor separado (PHP). O frontend precisa falar com os dois.

---

## As rotas `/bff/` — o que são e por que existem

### O problema

Quando uma página carrega, o SvelteKit busca os dados no backend pelo servidor — funciona perfeitamente porque o servidor tem acesso correto aos cookies de sessão.

O problema aparece quando o **browser** precisa buscar dados depois que a página já carregou. Exemplo: você está na tela de Região, clica num card pra ver as loterias associadas — o browser tenta chamar o backend diretamente.

Quando o browser faz isso, o cookie de sessão chega com os caracteres trocados (o browser codifica a `=` como `%3D`, o `+` como `%2B`, etc.). O backend recebe o token corrompido, não reconhece a sessão e responde com `200 OK` porém sem dados — como se o usuário não estivesse logado, sem dar nenhum erro visível.

Além disso, o `vite.config.ts` tem um proxy configurado que intercepta qualquer chamada do browser para `/api/*` e manda direto ao backend sem passar pelo SvelteKit. Então rotas em `src/routes/api/` nunca executam em desenvolvimento — o Vite as engole antes.

### A solução: passar pelo servidor do SvelteKit

Em vez do browser chamar o backend diretamente, ele chama uma rota em `/bff/`. Essa rota é processada pelo servidor SvelteKit, que lê o cookie corretamente, monta os headers de autenticação e faz a chamada ao backend no lugar do browser.

```
SEM BFF:  Browser ──────────────────→ Backend     (cookie chega corrompido → falha silenciosa)
COM BFF:  Browser → SvelteKit server → Backend    (SvelteKit lê o cookie certo → funciona)
```

O código de uma rota BFF é simples — ela só faz a ponte:

```ts
// src/routes/bff/regiao/loterias/+server.ts
export const GET: RequestHandler = async ({ url, cookies }) => {
    const headers = buildHeaders(cookies); // cookies lidos corretamente no servidor
    const res = await fetch(`${API_BASE}/Regiao/loterias-associadas`, { headers });
    return new Response(await res.text(), { status: res.status });
};
```

### Quando usar BFF vs outros padrões

| Situação | O que usar |
|---|---|
| Dados carregados quando a página abre | Função `load` no `+page.server.ts` |
| Salvar ou excluir um registro | Form Action (`?/save`, `?/delete`) no `+page.server.ts` |
| Sub-modal que busca dados após a página já estar aberta | Rota BFF em `src/routes/bff/` |

No projeto, as rotas BFF são usadas apenas nos sub-modais de Loterias e Cotações dentro da tela de Região, que precisam buscar dados frescos do backend depois que o usuário clica no card.

---

## Autenticação e cookies

### O fluxo de login

1. Usuário digita usuário e senha
2. Senha é hasheada com MD5 antes de enviar (requisito do backend)
3. Backend devel retorna um JWT no `session_id` e um `cookie_value` para autenticação
4. O SvelteKit salva ambos como cookies `httpOnly` (não acessíveis pelo JavaScript da página)
5. Também tenta autenticar no PHP — se falhar, não bloqueia o login
6. Salva as permissões do devel no cookie `user_permissions`

### Headers de autenticação

Todo `+page.server.ts` e BFF route usa a função `buildHeaders(cookies)` de `$lib/api.ts`:

```ts
{
  'Customer-Id':      '000',
  'X-Requested-With': 'XMLHttpRequest',
  'Cookie':           `cookie_value=${cookies.get('cookie_value') || ''}`,
  'Content-Type':     'application/json',
  'Authorization':    `Bearer ${cookies.get('session_id') || ''}`
}
```

O backend devel precisa de **dois** mecanismos de autenticação simultâneos: o `Authorization: Bearer` com o JWT e o `Cookie: cookie_value`. Ambos são necessários.

### O `hooks.server.ts` — o guardião de todas as rotas

Este arquivo roda **antes de qualquer rota**, em toda requisição. A ordem de execução é:

1. **Logout**: se a rota for `/logout`, apaga todos os 7 cookies e redireciona para `/login`
   - Usa `new Response()` mutável (não `Response.redirect()`) porque o redirect imutável do browser não aceita cabeçalhos `Set-Cookie` adicionais
   - Cookies apagados: `session_id`, `cookie_value`, `user_permissions`, `current_usr`, `php_cookie_value`, `php_id`, `php_token`

2. **Restauração do cookie**: se `session_id` existe mas `cookie_value` não (problema de timing — explicado abaixo), busca no session store e injeta via `event.cookies.set()`

3. **Decode do JWT**: lê o `session_id`, decodifica o payload (base64) sem verificar a assinatura (o backend já validou), extrai `uid` e `uprofile`, e salva em `event.locals.user`

4. **Proteção de rotas**: se não tem sessão → redireciona para `/login`; se já está autenticado e tenta acessar `/login` → redireciona para `/home`

### Session store (`apiSession.ts`) — por que existe

**O problema:** quando o usuário faz login, o SvelteKit executa um `redirect(302)`. Com `use:enhance` (que faz o submit via JavaScript), às vezes o `Set-Cookie` do redirect não é salvo no cookie jar do browser antes da próxima requisição de dados já disparar. Resultado: `cookies.get('cookie_value')` retorna vazio no servidor → API devel responde 403 `"Sessao invalida"`.

**A solução:** um mapa em memória no servidor que guarda `session_id → cookie_value`. O hook restaura automaticamente o cookie se o browser não o enviou.

```
Login       → setSession(token, cookieValue)    # salva no mapa
Requisição  → getSession(session_id)            # recupera se cookie ausente
             → event.cookies.set(cookie_value)  # injeta para o handler atual
Logout      → deleteSession(session_id)         # remove do mapa
```

O mapa usa `globalThis[Symbol.for('javaSession')]` para sobreviver ao HMR do Vite (que recarrega os módulos durante desenvolvimento) sem perder as sessões ativas.

---

## Os dois padrões de API do backend

Ao migrar do Angular, identificamos que o backend devel tem **dois padrões de API diferentes**, dependendo de qual serviço Angular a entidade usava originalmente.

### Padrão REST — `DaoService` (maioria das entidades)

Usado por: Usuário, Operadora, SIM Card, Região, Fabricante, Modelo, Equipamento, Gerente, Cobrador, Vendedor (exclusão), etc.

```
Listar:  GET    /Entidade/grid-list?page=1&offset=0&limit=25
Criar:   POST   /Entidade           body: { campos... }
Editar:  PUT    /Entidade/{id}      body: { campos sem o id }  ← id NÃO vai no body do PUT
Excluir: DELETE /Entidade/{id}
```

O `+page.server.ts` detecta se é criação ou edição pelo campo de ID:

```ts
const isUpdate = !!payload.entidade_id;
const url = isUpdate
    ? `${API_BASE}/Entidade/${payload.entidade_id}`
    : `${API_BASE}/Entidade`;
const method = isUpdate ? 'PUT' : 'POST';

// Remove o id do body no PUT (a API não aceita id no body)
const { entidade_id, ...bodyData } = payload;
fetch(url, { method, body: JSON.stringify(isUpdate ? bodyData : payload) });
```

### Padrão legado — serviço próprio (Loterias, Modalidade, Vendedor)

Algumas entidades têm seu próprio serviço Angular com `acesso_id` no payload:

```
Salvar:  POST /Entidade/create  { acesso_id: N, action: 'save',   data: [{...}] }
Excluir: POST /Entidade/delete  { acesso_id: N, action: 'delete', data: [{...}] }
```

Vendedor é ainda mais específico — tem estrutura aninhada com 5 objetos internos:

```json
{
  "acesso_id": 3030,
  "action": "save",
  "data": [{
    "vendedor_id": 123,
    "act": "update",
    "deve_inicial": 0,
    "main":     { "nome": "...", "status": "A", ... },
    "finance":  { "limite_credito": 150000, "comissao_gerente": 1500, ... },
    "personal": { "cpf": "...", "email": "...", ... },
    "reports":  { "tipo_relatorio": 1 },
    "notes":    { "follow_up": "..." }
  }]
}
```

**Como identificar qual padrão usar:** se o Angular original usava `DaoService` → padrão REST. Se usava um serviço com `acesso_id` no payload → padrão legado.

---

## Escalas de comissão — uma armadilha comum

Diferentes entidades armazenam valores de forma diferente no banco de dados. Se ignorar isso, os valores ficarão errados.

| Entidade | Campo | Como o DB armazena | O que o usuário vê | Conversão |
|---|---|---|---|---|
| Gerente | `comissao` | valor direto (`15` = 15%) | 15 | nenhuma |
| Gerente | `premio_maximo` | valor BRL direto | R$ 1.000,00 | nenhuma |
| Cobrador | `comissao` | ×100 (`1500` = 15%) | 15 | `÷100` ao carregar, `×100` ao salvar |
| Vendedor | `comissao` | valor direto (`15` = 15%) | 15 | nenhuma |
| Vendedor | `comissao_gerente` | ×100 (`1500` = 15%) | 15 | `÷100` / `×100` |
| Vendedor | `comissao_cobrador` | ×100 | 15 | `÷100` / `×100` |
| Vendedor | `limite_credito`, `limite_venda`, etc. | ×100 (`15000` = R$ 150,00) | 150,00 | `÷100` / `×100` |

O motivo histórico da escala ×100 é que o sistema antigo armazenava esses valores como inteiros para evitar problemas de ponto flutuante.

---

## Paginação: server-side vs client-side

O projeto usa dois tipos de paginação dependendo do tamanho da lista:

### Server-side (listas grandes)
Usado em: SimCard, Operadoras, Equipamentos, Vendedor, etc.

- A URL contém os parâmetros: `?page=2&limit=25&filter=...`
- Ao mudar de página ou filtro, chama `goto(novaUrl, { invalidateAll: true, noScroll: true, keepFocus: true })`
- O `invalidateAll: true` é obrigatório — sem ele, a URL muda mas a função `load` não re-executa e os dados ficam desatualizados
- O servidor faz a paginação e retorna apenas os registros daquela página

### Client-side (listas pequenas)
Usado em: Fabricantes, Modelos, Usuários, etc.

- Carrega tudo de uma vez com `limit=999`
- Um `$derived` calcula o slice correto: `data.slice((currentPage-1)*limit, currentPage*limit)`
- O componente `Pagination` controla apenas a variável `currentPage`
- Mais simples, mas não escala para listas grandes

---

## Sistema de permissões

O controle de acesso funciona em duas camadas:

### Camada 1 — Filtragem do menu (backend devel)

No login, o backend devel retorna uma lista de `acesso_id` que o usuário tem permissão de ver. Esse array é salvo no cookie `user_permissions`.

O `Sidebar.svelte` e `NavBarTop.svelte` usam essa lista para mostrar ou esconder cada item do menu:

```ts
function isAllowed(id: number): boolean {
    if (allowedAcessoIds === null) return true; // admin vê tudo
    if (id === 0) return false; // sem mapeamento = somente admin
    return allowedAcessoIds.includes(id);
}
```

- Admin (`ROLE_ADMIN`): recebe `null` → vê tudo
- Demais perfis: vêem apenas os grupos e subitens cujo `acesso_id` está na lista

### Camada 2 — Modal de permissões (backend PHP)

O ícone de engrenagem ⚙️ na listagem de usuários abre um modal onde o administrador configura **o que cada usuário pode fazer** em cada tela (Ler, Inserir/Alterar, Excluir).

Essas permissões ficam no backend PHP (`UsuarioAcesso`), não no devel.

**Fluxo de carregamento:**

1. Frontend chama `GET /administracao/usuarios/permissoes?usuario_id=X`
2. O servidor autentica no PHP com a conta de serviço (`suporte`) — o token fica cacheado 20 minutos para não precisar autenticar a cada abertura do modal
3. Busca o usuário PHP para obter o campo `cookie` (necessário para `getAllowedMenuOpts`)
4. Executa 3 chamadas em paralelo:
   - `getAllowedMenuOpts` — árvore de menus que o usuário pode ver
   - `GET /Acesso/fetchAll?foruser=false` — opções customizadas por nó
   - `GET /UsuarioAcesso/read?usuario_id=X` — permissões já concedidas
5. Retorna tudo para o frontend montar a árvore interativa

**Bitmask de controle:**

O campo `controle` é uma combinação de bits:

| Bit | Valor | Significado |
|---|---|---|
| 0 | `1` | Ler (sempre incluso) |
| 1 | `2` | Excluir |
| 2 | `4` | Inserir e Alterar |

Exemplos: `1` = só leitura, `5` = ler + inserir/alterar, `7` = acesso total.

**Response do backend devel (permissões):**

```json
{
  "data": [
    { "acesso_id": 1000, "descricao": "Cadastros",  "tipo": "A", "parent_id": 0,    "permissions": "{ACCESS}" },
    { "acesso_id": 1010, "descricao": "Operadoras", "tipo": "C", "parent_id": 1000, "permissions": "{CREATE,READ,UPDATE,DELETE}" }
  ]
}
```

- `tipo: "A"` = grupo de menu (só aparece/desaparece no sidebar)
- `tipo: "C"` = rota com operações (pode restringir Ler/Criar/Editar/Excluir)
- `parent_id: 0` = item de topo (grupo do sidebar)
- `permissions: null` = sem acesso algum

---

## Menu e ícones

### Estrutura do `navItems.ts`

O arquivo define toda a árvore de navegação. Cada grupo tem subitens com `acesso_id` e `path`:

```ts
export const navGroups: NavGroup[] = [
  {
    label: 'Cadastros',
    acesso_id: 1000,     // controla se o grupo aparece no menu
    subItems: [
      {
        label: 'Operadora',
        acesso_id: 1010, // controla se o subitem aparece
        path: '/cadastros/operadoras',
        icon: Phone      // referência direta ao componente Lucide importado
      }
    ]
  }
]
```

### Sistema de ícones em dois níveis

**Ícones dos grupos** (o ícone que aparece ao lado do nome do grupo, ex: "Cadastros"):

Definidos dentro do `Sidebar.svelte` e do `NavBarTop.svelte` num mapa:

```ts
const iconMap: Record<string, any> = {
  'Cadastros':      FolderInput,
  'Terminais':      Monitor,
  'Empresa':        Building2,
  // ...
};
```

**Ícones dos subitens** (o ícone pequeno ao lado de cada item do menu):

Ficam diretamente no `navItems.ts` como referência ao componente importado:

```ts
import Phone from 'lucide-svelte/icons/phone';
// ...
{ label: 'Operadora', acesso_id: 1010, path: '...', icon: Phone }
```

**Como adicionar um ícone novo:**
1. Acesse [lucide.dev](https://lucide.dev) para escolher o ícone
2. Importe no topo do `navItems.ts`: `import NomeDoIcone from 'lucide-svelte/icons/nome-do-icone';`
3. Adicione `icon: NomeDoIcone` no subitem desejado

> **Atenção:** sempre importar pelo path individual (`lucide-svelte/icons/nome`). O barrel export `from 'lucide-svelte'` ainda causa erros de tipo no svelte-check mesmo na versão 1.0.1 — o linter reverte automaticamente para imports individuais. Manter `optimizeDeps.exclude: ['lucide-svelte']` no `vite.config.ts`.

---

## Componentes reutilizáveis

### ListContainer

Componente genérico de tabela com suporte a ordenação por coluna. Recebe as colunas como array e o conteúdo das linhas via snippet do Svelte 5.

```svelte
<ListContainer
  data={sorted}
  columns={[
    { label: 'ID',     key: 'id',     align: 'right' },
    { label: 'Nome',   key: 'nome' },
    { label: 'Status', key: 'status', align: 'center' },
  ]}
  bind:sortField
  bind:sortDir
  onRowDblClick={openEdit}
>
  {#snippet rowCells(item)}
    <TableBodyCell class="text-right tabular-nums text-[13px] text-gray-600">{item.id}</TableBodyCell>
    <TableBodyCell>{item.nome}</TableBodyCell>
    <TableBodyCell class="text-center">{item.status}</TableBodyCell>
  {/snippet}
</ListContainer>
```

**Prop `align` nas colunas:**

| Valor | Comportamento do header |
|---|---|
| omitido | alinhamento à esquerda (padrão) |
| `'right'` | header alinhado à direita; ícone de sort fica à esquerda do label para não deslocar o texto |
| `'center'` | header centralizado |

> O alinhamento do body cell é independente — definir `class="text-right"` no `TableBodyCell`. Usar `tabular-nums text-[13px] text-gray-600` em células numéricas, adicionando `font-mono` para dígitos longos (ICCID, serial).

---

### FilterDrawer

Painel de filtros deslizante que aparece pela direita dentro do card da página. Ele **não cobre a tela inteira** — fica contido dentro do card.

**Requisito:** o `<FilterDrawer>` precisa estar dentro de um elemento com `position: relative; overflow: hidden`. Se colocar fora, o painel vai vazar para fora do card.

```svelte
<div class="relative overflow-hidden h-full">
    <FilterDrawer bind:isVisible={showFilter}>
        <!-- campos de filtro aqui -->
    </FilterDrawer>
    <!-- conteúdo da tabela aqui -->
</div>
```

### FloatField

Campo de texto com label animada que flutua para cima quando preenchido ou em foco.

```svelte
<FloatField label="Nome" bind:value={form.nome} required />
<FloatField label="Senha" bind:value={form.senha} type="password" />
<FloatField label="ICCID" bind:value={form.iccid} maxlength={20} />
```

- `required` → exibe ` *` após o label; asterisco fica **verde** quando o campo está em foco e vermelho ao sair sem preencher
- `type` → padrão `text`; aceita `password`, `number`, `email`
- `maxlength`, `inputmode`, `oninput` → repassados ao `<input>` nativo
- Tamanhos responsivos: `text-base` no mobile, `text-sm` no PC (sm+)

### SelectField

Select customizado com label animada. Usa portal para escapar de `overflow: hidden`.

```svelte
<SelectField
  label="Operadora"
  bind:value={form.operadora_id}
  options={operadoras}
  valueKey="operadora_id"
  labelKey="descricao"
/>
```

- O dropdown abre via portal fixo no `document.body` — não é cortado por containers com `overflow: hidden`
- Detecta automaticamente se deve abrir para cima ou para baixo (`dropUp`)
- Tamanhos responsivos: `text-base py-3` no mobile, `text-sm py-2` no PC (sm+)
- `onchange` callback opcional quando precisar reagir à seleção

### GenericSelect

Select customizado com label animada que flutua para cima quando há um valor selecionado. Usa `border-0 border-b-2` para ter apenas a linha inferior (sem borda em caixinha).

```svelte
<GenericSelect
    id="meu-select"
    bind:value={valorSelecionado}
    label="Nome do Campo"
    options={[{ value: 1, label: 'Opção 1' }]}
    hidePlaceholder={true}   <!-- remove a opção em branco inicial -->
/>
```

> O dropdown do GenericSelect usa posicionamento `fixed` via portal para não ser cortado por elementos com `overflow: hidden` acima dele na árvore.

### Toast (notificações)

```ts
import { showToast } from '$lib/stores/toast';

showToast('Usuário salvo com sucesso.', 'success');
showToast('Erro ao conectar com o servidor.', 'error');
showToast('Sem permissão para esta ação.', 'warning');
showToast('Informação importante.', 'info');
```

O componente `<Toast />` fica no root layout e exibe as notificações no canto superior direito. Auto-fechamento em 3,5 segundos.

**Importante:** o componente já adiciona o prefixo "SUCESSO", "ERRO", "AVISO" ou "INFO" antes da mensagem. Não repetir no texto da mensagem.

### Pagination

```svelte
<Pagination
    bind:currentPage
    {totalPages}
    {totalItems}
    bind:itemsPerPage
    onPageChange={handlePageChange}
/>
```

Exibe uma janela deslizante de 5 páginas com ellipsis (`...`) nos extremos quando necessário. Inclui seletor de "Linhas por página" com opções 10/25/50/100.

---

## Funcionalidades implementadas

### Dashboard (`/home`)

- Gráfico de linha com seletor de período (5 dias / 15 dias / 1 mês)
- Gráfico de rosca
- Cards de resumo: Poules, Vendas, Prêmios, Comissões, Líquido
- Menu de acesso rápido com 12 atalhos
- Quando os gráficos ficam ocultos (botão de toggle), os atalhos expandem para grade de 2 colunas

> Os dados dos gráficos são estáticos por enquanto — aguardando integração com a API.

---

### Cadastros > Hosts (`/cadastros/hosts`)

- Somente leitura — sem criar, editar ou excluir
- Abre como modal centralizado sobre fundo branco
- Fechar (×) retorna para `/home`
- Endpoint: `GET /Hosts/grid-list`

---

### Cadastros > Modalidades (`/cadastros/modalidade`)

- Tabela com todas as modalidades de aposta
- Edição via clique no lápis ou duplo clique na linha
- Os campos `nome` e `descricao` são somente leitura — apenas valores numéricos são editáveis
- Números exibidos em formato pt-BR (`500,00`)
- Usa padrão legado: `POST /Modalidade/create` com `acesso_id: 1040`

---

### Cadastros > Loterias (`/cadastros/loterias`)

- Grid de cards (1 / 2 / 3 colunas dependendo da tela)
- Cada card exibe nome, hora limite, prêmio máximo e dias da semana (✓/✗)
- CRUD via modal com: Nome (máx. 10 chars), Hora Limite, Prêmio Máx., Qtde Prêmios, Tipo (select), Calc. 7 prêmios, Cód. Extra, dias da semana (checkboxes)
- Exclusão dentro do próprio modal de edição
- Usa padrão legado: `POST /Loterias/create` e `POST /Loterias/delete`
- Tipos de aposta carregados de `GET /TipoAposta/grid-list`

---

### Cadastros > Operadoras (`/cadastros/operadoras`)

- Tabela paginada com filtros por Descrição e APN
- CRUD via modal com campos: `descricao`, `apn`, `usuario`, `senha`
- Paginação server-side com seletor de itens por página
- Padrão REST: `POST /Operadora`, `PUT /Operadora/{id}`, `DELETE /Operadora/{id}`

---

### Cadastros > Região (`/cadastros/regiao`)

- Grid de cards responsivo (2 / 3 / 4 colunas)
- CRUD via modal com campo: Descrição

**Sub-modal Loterias** (ícone de grid no card):
- Lista loterias já associadas à região
- Modo de adição com checkboxes e toggle "selecionar todos"
- Remoção individual de cada loteria
- Usa rotas BFF (`/bff/regiao/loterias`) para os fetches autenticados do browser 

**Sub-modal Cotações** (ícone de porcentagem no card):
- Lista cotações por modalidade (modalidade + multiplicador)
- Formulário de adição com fila pendente — o usuário adiciona várias cotações antes de salvar tudo de uma vez

**Status dos endpoints PHP para sub-modais:**

| Operação | Endpoint | Status |
|---|---|---|
| Loterias associadas | `GET /Regiao/:id/loterias-associadas` | ✅ |
| Loterias disponíveis | `GET /Regiao/:id/loterias-nao-associadas` | ✅ |
| Adicionar loterias | `PATCH /Regiao/:id/adicionar-loterias` | ✅ *(log mostra 500, mas success=true — bug no user_log do PHP)* |
| Remover loteria | `PATCH /Regiao/:id/remover-loteria/:loteria_id` | ✅ *(idem)* |
| Cotações associadas | `GET /Regiao/:id/modalidades-associadas` | ✅ |
| Modalidades disponíveis | `GET /Regiao/:id/modalidades-nao-associadas` | ✅ |
| Adicionar cotação | `PATCH /Regiao/:id/adicionar-modalidades` | ❌ 405 — pendente no PHP |
| Remover cotação | `PATCH /Regiao/:id/remover-modalidade/:id` | ❌ 405 — pendente no PHP |

---                     

### Cadastros > SIM Cards (`/cadastros/simcard`)

- Tabela paginada server-side (filtros na URL)
- Filtros: ICCID (texto) e Operadora (select)
- CRUD via modal com campos: ICCID e Operadora
- **Sub-modal Terminais**: mostra quais terminais usam aquele simcard (Terminal ID, Nº Série, Vendedor, SimCard ID, Status)
- API route interna: `GET /api/simcard/terminais?simcard_id=X` → `GET /Equipamento/grid-list?simcard_id=X`
- Padrão REST

---

### Terminais > Fabricantes (`/terminais/fabricantes`)

- Tabela simples com CRUD
- Campo: `nome_fabricante` (máx. 20 caracteres)
- Paginação client-side
- Endpoint lista com ordenação: `GET /Fabricante/grid-list?order=nome_fabricante%20asc`

---

### Terminais > Modelos (`/terminais/modelos`)

- Tabela com: Modelo (`descricao`) e Fabricante (`nome_fabricante`)
- CRUD via modal com campos: `descricao` (máx. 50) + select de Fabricante
- A lista de fabricantes é carregada em paralelo na função `load` para já estar disponível ao abrir o modal

---

### Terminais > Software (`/terminais/software`)

- Abre como modal overlay (igual ao Hosts)
- Toggle "Baixar manual de instalação" — quando ativo, baixa o PDF junto com o software
- Downloads são binários que passam pelo servidor SvelteKit para incluir os cookies de sessão na requisição
- Routes internas:
  - `POST /api/software/app` → `POST /Software/getApp` (retorna zip como arraybuffer)
  - `POST /api/software/tutorial` → `POST /Software/getTutorial` (retorna PDF como blob)

---

### Terminais > Equipamentos (`/terminais/equipamentos`)

- Tabela horizontal (rola se a viewport for estreita) com: N#L, N# Série, SimCard 1, Op. 1, Estado, Modelo, SimCard 2, Op. 2, Vendedor
- **Badge de status** colorido: A=Ativo (verde), B=Bloqueado (vermelho), C=Cobrador (azul), E=Estoque (cinza), R=Roubado (rosa), P=Preso (laranja), M=Manutenção (âmbar)
- CRUD via modal com campos editáveis: `serial_number`, `pos_modelo_id`, `simcard_id`, `simcard_id_2`, `status`
- Campos exibidos mas não enviados no save: `iccid`, `iccid_2`, `operadora_1`, `operadora_2`, `modelo`, `nome_vendedor`
- **Regra de negócio**: terminal com `vendedor_id != 0` não pode ser excluído (verificação no cliente antes de chamar o delete)
- SimCards: carregados no servidor e passados ao modal. Se o simcard atual do terminal não estiver na lista de disponíveis (porque já está atribuído a outro), ele é inserido no início via `$derived`
- Paginação server-side. Filtros codificados como JSON e passados via `?filter=<json>`
- Três fetches em paralelo no `load`: Equipamentos + Modelos + SimCards disponíveis

---

### Empresa > Gerente (`/empresa/gerente`)

- Tabela com formatações: Telefone `(XX) XXXXX-XXXX`, Comissão `X,XX%`, Prêmio Máx. `R$ X.XXX,XX`
- `comissao` é percentual direto (não tem escala ×100)
- CRUD via modal com campos simples e **seções condicionais**:
  - `zerar_saldo_vendedor` só aparece quando `cobranca_geral` está marcado
  - Seção "Dados Sobrelucro" só aparece quando `sobrelucro` está marcado
  - `dia_sobre_lucro` só aparece quando `periodo === 1` (MENSAL)
- Checkboxes chegam como `0/1` da API; convertidos para `boolean` no estado do form e revertidos a `0/1` no submit
- `conta_id` vazio é enviado como `null` para a API (não como string vazia)
- Lista de contas caixa (`GET /Contas/grid-list`) carregada em paralelo no `load`

---

### Empresa > Cobrador (`/empresa/cobrador`)

- Filtros: Nome (texto) + Região (select)
- `comissao` armazenado ×100 no backend (1500 = 15%) — ver seção "Escalas de comissão"
- Campo `current_password` é um PIN de 4 caracteres — não é exibido na tabela por segurança
- `horario_limite` é um `<input type="time">` truncado para `HH:MM`
- `regiao_id` é obrigatório — padrão é a primeira região disponível
- Load em paralelo: Cobradores + Regiões + Contas

---

### Empresa > Vendedor (`/empresa/vendedor`)

- **Status do frontend:** completo. **Status do backend:** aguardando validação dos campos retornados pelo `GET /Vendedor/grid-list`
- Campos esperados da API: `nome_gerente`, `nome_regiao`, `nome_cobrador`, `qtde_terminais`
- **Coloração de linha por status**: Bloqueado (`B`) → fundo vermelho; Travado (`T`) → fundo amarelo
- **Modal com 7 abas**: Dados Principais, Comissões, Financeiro, Terminais (só em edição), Pessoal, Relatórios, Anotações
- Usa padrão de API legado com payload aninhado (ver seção "Padrões de API")
- `follow_up` (anotações) é codificado com `encodeURIComponent` antes de enviar
- Escala de valores financeiros ×100 (ver seção "Escalas de comissão")

---

### Administração > Usuários (`/administracao/usuarios`)

- Filtros: Usuário (texto no servidor), Perfil, Gerente, Cobrador, Desativado (todos client-side)
- Motivo do filtro híbrido: o `/grid-list` do devel só aceita `?usuario=` como filtro server-side; os demais são ignorados pelo backend, então são aplicados em memória no frontend
- Modal com campo de perfil dinâmico: ao selecionar Gerente aparece select de Gerente; ao selecionar Cobrador aparece select de Cobrador
- Senha: hasheada com MD5 antes de enviar. Em edição, campo vazio não altera a senha atual
- **Modal de permissões** (⚙️): ver seção "Sistema de permissões"

---

## Rotas em desenvolvimento

### Aguardando backend

| Rota | O que falta |
|---|---|
| `/empresa/vendedor` | Confirmar nomes dos campos com o backend (`nome_gerente`, `nome_regiao`, `nome_cobrador`, `qtde_terminais`) |

### Placeholders (rotas no menu mas sem implementação)

**Empresa:** Terminal→Vendedor, Recados Vendedor, Comissão por Loteria, Comissão por Modalidade, Cotadas

**Administração:** Parâmetros, Central de Descarga, Formas de Pagamento, Tipos de Lançamentos, Registro de Atividades, Trocar Senha

**Sem rotas criadas:** Movimento, Financeiro, Conta Corrente, Relatórios

---

## Convenção de permissões por rota

Ao configurar permissões no PHP, usar esta convenção:

| Página | Tipo de acesso | `controle` |
|---|---|---|
| Hosts | Somente leitura | `1` |
| Modalidades | Ler + Alterar (sem criar/excluir) | `5` |
| Demais páginas implementadas | CRUD completo | `7` |

---

## Mapeamento de `acesso_id` por módulo

| `acesso_id` | Descrição | Rota |
|---|---|---|
| 1000 | Cadastros | *(grupo)* |
| 1010 | Operadoras | `/cadastros/operadoras` |
| 1020 | SIM Cards | `/cadastros/simcard` |
| 1030 | Hosts | `/cadastros/hosts` |
| 1040 | Modalidades | `/cadastros/modalidade` |
| 1050 | Loterias | `/cadastros/loterias` |
| 1060 | Regiões | `/cadastros/regiao` |
| 2000 | Terminais | *(grupo)* |
| 2010 | Fabricantes | `/terminais/fabricantes` |
| 2020 | Modelos | `/terminais/modelos` |
| 2030 | Software | `/terminais/software` |
| 2040 | Equipamentos | `/terminais/equipamentos` |
| 3000 | Empresa | *(grupo)* |
| 3010 | Gerente | `/empresa/gerente` |
| 3020 | Cobrador | `/empresa/cobrador` |
| 3030 | Vendedor | `/empresa/vendedor` |
| 9000 | Administração | *(grupo)* |
| 9040 | Usuários | `/administracao/usuarios` |

> Mapeamento completo em [PERMISSOES.md](PERMISSOES.md).

---

## Endpoints por backend

### Devel (`admzdevel.bicbr.net:10802`)

```
POST   /login

GET    /Usuario/grid-list   POST /Usuario   PUT /Usuario/:id   DELETE /Usuario/:id
GET    /Gerente/grid-list   POST /Gerente   PUT /Gerente/:id   DELETE /Gerente/:id
GET    /Cobrador/grid-list  POST /Cobrador  PUT /Cobrador/:id  DELETE /Cobrador/:id
GET    /Vendedor/grid-list  POST /Vendedor/save                DELETE /Vendedor/:id
GET    /Regiao/grid-list    POST /Regiao    PUT /Regiao/:id    DELETE /Regiao/:id
GET    /Simcard/grid-list   POST /Simcard   PUT /Simcard/:id   DELETE /Simcard/:id
GET    /Operadora/grid-list POST /Operadora PUT /Operadora/:id DELETE /Operadora/:id
GET    /Fabricante/grid-list   POST /Fabricante   PUT /Fabricante/:id   DELETE /Fabricante/:id
GET    /Modelo/grid-list       POST /Modelo       PUT /Modelo/:id       DELETE /Modelo/:id
GET    /Equipamento/grid-list  POST /Equipamento  PUT /Equipamento/:id  DELETE /Equipamento/:id

GET    /Modalidade/grid-list   POST /Modalidade/create
GET    /Loterias/grid-list     POST /Loterias/create   POST /Loterias/delete
GET    /TipoAposta/grid-list
GET    /Contas/grid-list
GET    /Hosts/grid-list
GET    /Software/grid-list     POST /Software/getApp   POST /Software/getTutorial

GET    /Usuario/:id/ler-permissoes-usuario
PATCH  /Usuario/:id/salvar-permissoes-usuario
```

> `/Usuario/read`, `/Gerente/fetchAll` e `/Cobrador/fetchAll` existem no Angular original mas retornam 403/404 no devel. Não usar.

### PHP (`admz.bicbr.net/php`)

```
POST  /Authenticate/read                            # login conta de serviço
GET   /Usuario/read?usuario_id=X                    # usuário completo (campo cookie)
GET   /UsuarioAcesso/getAllowedMenuOpts              # árvore de menus do usuário
GET   /Acesso/fetchAll?foruser=false                # opções de permissão por nó
GET   /UsuarioAcesso/read?usuario_id=X              # acessos já concedidos
POST  /UsuarioAcesso/create                         # salvar permissões

GET   /Regiao/:id/loterias-associadas
GET   /Regiao/:id/loterias-nao-associadas
PATCH /Regiao/:id/adicionar-loterias
PATCH /Regiao/:id/remover-loteria/:loteria_id
GET   /Regiao/:id/modalidades-associadas
GET   /Regiao/:id/modalidades-nao-associadas
```

---

## Observações de segurança

- **TLS desativado**: `NODE_TLS_REJECT_UNAUTHORIZED=0` porque o backend de desenvolvimento usa certificado autoassinado. Remover em produção.
- **CSRF desativado**: `checkOrigin: false` em `svelte.config.js` para compatibilidade com o backend. Revisar antes do deploy.
- **Cookies de sessão** (`session_id`, `cookie_value`): `httpOnly: true`, `sameSite: 'lax'` — o `lax` é necessário para funcionar em HTTP local e com `use:enhance`.
- **Cookies de permissão** (`user_permissions`, `current_usr`): `sameSite: 'strict'`.
- **Senha de login**: enviada como MD5 (requisito do backend legado). Não é ideal para segurança moderna, mas é o que o backend aceita.
