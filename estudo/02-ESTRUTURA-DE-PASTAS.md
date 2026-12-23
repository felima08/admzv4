# 2 — Estrutura de pastas

## A regra de ouro do SvelteKit

**A pasta é a URL.** Se existe `src/routes/empresa/gerente/+page.svelte`, então existe a página
`/empresa/gerente`. Não tem arquivo de "configuração de rotas": as pastas **são** as rotas.

Arquivos com `+` na frente são **especiais** (o SvelteKit sabe o que fazer com eles). Os outros
(`ModalEdit.svelte`, por exemplo) são arquivos comuns que você importa.

## Mapa comentado

```
admzv4-front/
├── src/
│   ├── app.html                  ← HTML base (o <head>, onde o app é montado)
│   ├── app.css                   ← CSS global: Tailwind, tema, breakpoint "wide", animação de loading
│   ├── app.d.ts                  ← Tipos globais (ex: formato de locals.user)
│   ├── hooks.server.ts           ← Roda em TODA requisição: autenticação e logout  (arquivo 4)
│   │
│   ├── lib/                      ← Código reutilizável. Importado com "$lib/..."
│   │   ├── navItems.ts           ← A árvore do menu (grupos, subitens, ícones, acesso_id)
│   │   ├── components/           ← Componentes visuais reutilizáveis       (arquivo 7)
│   │   │   ├── ListContainer.svelte   tabela genérica com ordenação
│   │   │   ├── ModalShell.svelte      "casca" de todo modal
│   │   │   ├── FloatField.svelte      input com label flutuante
│   │   │   ├── SelectField.svelte     select com label flutuante
│   │   │   ├── FilterField / FilterSelect   campos do painel de filtro
│   │   │   ├── ConfirmDelete.svelte   confirmação de exclusão
│   │   │   ├── Header / Sidebar / NavBarTop / LogoutButton   layout e menu
│   │   │   └── ui/ (FilterDrawer, Pagination, GenericSelect, Toast)
│   │   ├── server/               ← Só roda no servidor. O SvelteKit PROÍBE importar no navegador
│   │   │   ├── api.ts            ← Funções para falar com o backend devel   (arquivo 6)
│   │   │   ├── apiSession.ts     ← "Memória" de sessão que evita erro 403   (arquivo 4)
│   │   │   └── phpApi.ts         ← Acesso ao backend PHP (legado)
│   │   ├── stores/               ← Estado compartilhado entre componentes
│   │   │   ├── toast.ts          ← Notificações (showToast)
│   │   │   └── store.ts          ← isSidebarOpen (menu lateral aberto/fechado)
│   │   └── interfaces/           ← Tipos TypeScript de algumas entidades
│   │
│   └── routes/                   ← AS PÁGINAS (pasta = URL)
│       ├── +layout.svelte        ← Moldura de TODAS as páginas: header, sidebar, toast
│       ├── +layout.server.ts     ← Passa o usuário logado para a moldura
│       ├── +layout.ts            ← ssr = false (ver arquivo 3)
│       ├── +page.server.ts       ← "/" redireciona para /home
│       ├── login/                ← Tela de login + endpoint POST /login
│       ├── bff/                  ← Endpoints que o NAVEGADOR chama via fetch (arquivo 6)
│       ├── api/                  ← Endpoints antigos (cuidado: proxy do Vite, ver arquivo 6)
│       └── (app)/                ← Grupo das páginas PROTEGIDAS (precisa estar logado)
│           ├── +layout.server.ts ← Lê as permissões do usuário para o menu
│           ├── home/             ← Dashboard
│           ├── cadastros/        ← hosts, loterias, modalidade, operadoras, regiao, simcard
│           ├── terminais/        ← fabricantes, modelos, software, equipamentos
│           ├── empresa/          ← gerente, cobrador, vendedor (+ 5 em desenvolvimento)
│           ├── administracao/    ← usuarios (+ 6 em desenvolvimento)
│           └── movimento/ financeiro/ conta-corrente/ relatorios/   ← todos "Em desenvolvimento"
│
├── static/                       ← Arquivos servidos como estão (imagens, favicon)
├── svelte.config.js              ← Config do SvelteKit (adapter-node, csrf)
├── vite.config.ts                ← Config do Vite (proxy /api, porta, Tailwind)
├── package.json                  ← Dependências e comandos (npm run dev / build / check)
├── .env                          ← Senhas da conta de serviço PHP (NUNCA versionar)
└── *.md                          ← Documentação
```

## O que significa `(app)` com parênteses

É um **grupo de rotas**. Os parênteses fazem a pasta **não aparecer na URL**:
`src/routes/(app)/empresa/gerente` vira `/empresa/gerente`, e não `/app/empresa/gerente`.

Serve para **agrupar páginas que compartilham algo**. Aqui, todas dentro de `(app)` passam
pelo `(app)/+layout.server.ts`, que exige usuário logado e calcula as permissões do menu.
O `login/` fica **fora** do grupo porque não pode exigir login.

## Os arquivos de uma tela

Toda tela funcionando segue o mesmo formato:

```
src/routes/(app)/empresa/gerente/
├── +page.server.ts   ← SERVIDOR: busca os dados (load) e salva/exclui (actions)
├── +page.svelte      ← NAVEGADOR: a tabela, os botões, o filtro
└── ModalEdit.svelte  ← NAVEGADOR: o formulário de criar/editar (arquivo comum)
```

| Arquivo | Roda onde | Pode acessar cookies/senhas? | Pode usar `window`, clicar? |
|---|---|---|---|
| `+page.server.ts` | Servidor | ✅ Sim | ❌ Não |
| `+page.svelte` | Navegador | ❌ Não | ✅ Sim |

As telas "Em desenvolvimento" só têm um `+page.svelte` com um aviso, sem `+page.server.ts`.

## Os atalhos de import

| Você escreve | Significa |
|---|---|
| `$lib/components/ListContainer.svelte` | `src/lib/components/ListContainer.svelte` |
| `$lib/server/api` | `src/lib/server/api.ts` |
| `./$types` | Tipos que o SvelteKit **gera sozinho** para aquela rota (`PageServerLoad`, `Actions`) |
| `$app/navigation` | Funções do SvelteKit: `goto`, `invalidateAll` |
| `$app/stores` / `$app/state` | Informações da página atual (URL, data) |
| `$env/static/private` | Variáveis do `.env` (só no servidor) |

Próximo: [03-CONCEITOS-SVELTEKIT-E-SVELTE5.md](03-CONCEITOS-SVELTEKIT-E-SVELTE5.md)
