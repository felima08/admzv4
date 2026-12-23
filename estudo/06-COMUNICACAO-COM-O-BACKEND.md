# 6 — Comunicação com o backend

Como os dados saem do backend e chegam na tela (e voltam).

## Os três caminhos que existem no projeto

| Caminho | Quem inicia | Por onde passa | Quando usar |
|---|---|---|---|
| **1. `load` / `actions`** | Abrir a página / salvar | `+page.server.ts` → `api.ts` → backend | **O padrão.** Listar, criar, editar, excluir |
| **2. `/bff/`** | Um `fetch` no navegador (modal, botão) | `src/routes/bff/.../+server.ts` → backend | Dados carregados **depois** que a tela abriu (ex: sub-modais da Região) |
| **3. `/api/`** | Um `fetch` no navegador | ⚠️ proxy do Vite → backend | **Evitar.** Ver a armadilha abaixo |

Nos três casos o navegador **não leva o token**: quem monta a autenticação é sempre o
servidor SvelteKit, com os cookies.

---

## Caminho 1 — `api.ts`: as funções prontas

Arquivo: [src/lib/server/api.ts](../src/lib/server/api.ts). Todas as telas usam.

| Função | Faz | Devolve | Em caso de erro |
|---|---|---|---|
| `buildHeaders(cookies)` | Monta os headers de autenticação | objeto de headers | — |
| `apiList(cookies, caminho)` | GET de uma lista | `data[]` | `[]` (silencioso) |
| `apiListPaged(cookies, caminho)` | GET de lista paginada | `{ data[], total }` | `{ data: [], total: 0 }` (silencioso) |
| `apiSave(cookies, entidade, idKey, payload, rotulo)` | **POST** se não tem id, **PUT** se tem | JSON do backend | `fail(403)` sem permissão, `fail(500)` sem conexão |
| `apiDelete(cookies, entidade, id, rotulo)` | DELETE | JSON do backend | `fail(403)` / `fail(500)` |
| `getPaging(url)` | Lê `page` e `limit` da URL, calcula `offset` | `{ page, limit, offset }` | — |

### Como o `apiSave` decide entre criar e editar

```ts
const isUpdate = !!payload[idKey];                      // tem gerente_id? então é edição
const url    = isUpdate ? `${API_BASE}/Gerente/15` : `${API_BASE}/Gerente`;
const method = isUpdate ? 'PUT' : 'POST';
// o id é REMOVIDO do body: na edição ele já vai na URL
```

### ⚠️ Cuidado: erros "silenciosos"

- `apiList` e `apiListPaged` devolvem lista vazia quando dá erro. A tela mostra
  "Nenhum registro encontrado" e **não avisa** que foi erro (foi o que aconteceu com o
  Vendedor quando o backend dava 405).
- `apiSave` e `apiDelete` só tratam 401/403 e falha de conexão. Se o backend responder
  `{ "success": false }`, a tela mostra **"salvo com sucesso"** mesmo assim.

---

## Os dois "dialetos" do backend

### REST (o padrão atual, maioria das telas)

```
GET    /Gerente/grid-list?page=1&offset=0&limit=10&order=nome%20asc   listar
GET    /Gerente/combo-list                                            lista simples (para selects)
POST   /Gerente           body: { nome, ... }                         criar
PUT    /Gerente/15        body: { nome, ... }   (sem o id no body)    editar
DELETE /Gerente/15                                                    excluir
```

Usam `apiSave`: Operadoras, SIM Card, Região, Loterias, Fabricantes, Modelos, Equipamentos,
Gerente, Cobrador. Usuários usa o mesmo padrão com um `fetch` próprio.

### Legado (ainda em 2 telas)

```
POST /Modalidade/create   body: { acesso_id: 1040, action: 'save', data: [ {...} ] }
POST /Vendedor/save       body: { act: 'insert'|'update', main: {...}, finance: {...}, ... }
```

Modalidade e o `save` do Vendedor fazem `fetch` na mão porque o `apiSave` não entende esse
formato.

> **Regra prática:** se o payload tem `acesso_id` e `action`, é legado. Se é o objeto puro
> com POST/PUT, é REST. Nunca usar `/Entidade/create` numa tela nova REST.

### Rotas de associação (sub-recursos)

Para ligar uma coisa a outra, o backend usa **PATCH** com verbo na URL:

```
PATCH /Regiao/5/adicionar-loterias          body: { data: [1, 2, 3] }
PATCH /Regiao/5/remover-loteria/2
GET   /Regiao/5/loterias-associadas
GET   /Regiao/5/loterias-nao-associadas
```

O Vendedor terá o mesmo estilo (associar terminal, comissão por loteria).

### Parâmetros do `grid-list`

| Parâmetro | Exemplo | Significado |
|---|---|---|
| `page` | `2` | Página atual |
| `limit` | `10` | Itens por página |
| `offset` | `10` | Quantos pular: `(page - 1) * limit` |
| `order` | `nome%20asc` | Ordenação (`%20` é o espaço) |
| filtros | `&nome=joao&status=A` | Filtros específicos de cada entidade |

---

## Paginação: duas estratégias

| | **Server-side** | **Client-side** |
|---|---|---|
| Como | Pede só a página atual ao backend | Pede **tudo** (`limit=999`) e corta no navegador |
| Telas | Gerente, Cobrador, Vendedor | Operadoras, SIM Card, Equipamentos, Usuários, Fabricantes... |
| Página na URL? | Sim (`?page=2`): o `load` lê com `getPaging` | Não: é um `$state` da tela |
| Trocar de página | `goto(url, { invalidateAll: true })` | Muda o `$state`, um `$derived` faz o `slice` |
| Quando escolher | Listas grandes ou que crescem | Listas pequenas (< ~500) |

---

## Caminho 2 — BFF (`/bff/`)

**BFF** = *Backend For Frontend*: endpoints do próprio SvelteKit que existem só para servir a
tela, repassando a chamada ao backend com a autenticação certa.

```
ModalLoterias.svelte
  fetch('/bff/regiao/loterias?regiao_id=5&not_assoc=0')
        │
        ▼
src/routes/bff/regiao/loterias/+server.ts   (SERVIDOR: tem os cookies)
  fetch(`${API_BASE}/Regiao/5/loterias-associadas`, { headers: buildHeaders(cookies) })
        │
        ▼
backend devel ── responde ──▶ BFF devolve json(data) ──▶ modal mostra
```

Endpoints BFF que existem: `bff/regiao/loterias`, `bff/regiao/cotacoes`, `bff/modalidades`.

---

## Caminho 3 — a armadilha do `/api/`

O [vite.config.ts](../vite.config.ts) tem um **proxy**:

```ts
proxy: { '/api': { target: 'https://admzdevel.bicbr.net:10802', rewrite: tira o "/api" } }
```

Em **desenvolvimento** (`npm run dev`), qualquer `fetch('/api/...')` do navegador é **desviado
pelo Vite direto para o backend**, e o SvelteKit nunca vê a requisição. Consequências:

1. Os arquivos em `src/routes/api/` **não rodam** em dev.
2. A chamada chega ao backend sem a autenticação montada pelo servidor.

Por isso existe o `/bff/`. Hoje **duas telas ainda usam `/api/`** no navegador e
provavelmente não funcionam em dev: download do Software (`/api/software/app`) e Terminais
do SIM Card (`/api/simcard/terminais`). Em produção (sem Vite) funcionariam.

---

## Escalas de valores (armadilha comum)

O backend guarda alguns números **multiplicados por 100**:

| Entidade | Campo | No banco | Na tela | Conversão |
|---|---|---|---|---|
| Gerente | `comissao` | `15` | 15% | nenhuma |
| Cobrador | `comissao` | `1500` | 15% | ÷100 ao abrir, ×100 ao salvar |
| Vendedor | `comissao` | `15` | 15% | nenhuma |
| Vendedor | `comissao_gerente`, `comissao_cobrador` | `1500` | 15% | ÷100 / ×100 |
| Vendedor | valores financeiros (limites, empréstimo...) | `15000` | R$ 150,00 | ÷100 / ×100 |

### Checkbox: `0/1` ↔ `true/false`

O backend trafega `0` e `1`. O modal converte para `boolean` ao abrir
(`!!(gerente?.sobre_liquido)`) e volta para número ao salvar
(`form.sobre_liquido ? 1 : 0`).

---

## Endpoints com comportamento estranho (já conhecidos)

| Endpoint | Comportamento | Solução usada |
|---|---|---|
| `ler-permissoes-usuario` | Debug PHP antes do JSON | Corta até o primeiro `{` |
| `ler-permissoes-usuario` (admin) | 403 | Usa a árvore do usuário alvo |
| `TipoAposta/grid-list` | 405 | Usar `TipoAposta/combo-list` |
| `adicionar/remover-modalidades` (Região) | 405 | Pendente no backend |
| `grid-list` com ROLE_OPERATOR | 500 | Pendente no backend |
| `Vendedor/terminais-associados` | 500 (erro de sintaxe em `Vendedor.php:345`) | Pendente no backend |

Próximo: [07-COMPONENTES.md](07-COMPONENTES.md)
