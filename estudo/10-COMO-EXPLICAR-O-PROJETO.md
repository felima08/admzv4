# 10 — Como explicar o projeto

Roteiros prontos para diferentes situações. Treine em voz alta.

---

## Em 1 minuto (alguém perguntou "no que você trabalha?")

> "Trabalho no painel administrativo de um sistema de loterias. É onde a empresa cadastra
> gerentes, cobradores, vendedores e as maquininhas de venda, configura loterias e acompanha
> o financeiro.
>
> Estamos migrando o front antigo, que era em Angular, para **SvelteKit com TypeScript e
> Tailwind**. O backend é uma API em PHP que já existia, então o meu trabalho é refazer as
> telas e conectá-las a essa API.
>
> Já temos as telas de cadastro, terminais, gerente, cobrador e usuários funcionando, e
> agora estou conectando a de vendedores."

---

## Em 5 minutos (apresentar para um colega ou para o chefe)

**1. O que é** (30s)
Painel administrativo de loterias, migração Angular → SvelteKit, mesmo backend.

**2. Como está organizado** (1 min)
> "No SvelteKit, cada pasta dentro de `routes` é uma URL. Cada tela tem dois arquivos
> principais: o `+page.server.ts`, que roda no servidor e conversa com a API, e o
> `+page.svelte`, que é a tela no navegador. As telas protegidas ficam num grupo `(app)`,
> que exige login."

**3. Como os dados fluem** (1 min 30)
> "O navegador nunca fala direto com a API. Quando a tela abre, a função `load` no servidor
> busca os dados usando os cookies de autenticação e entrega pronto para a tela. Quando o
> usuário salva, a tela chama uma `action` no servidor, que faz o POST ou PUT na API.
> Centralizei essas chamadas em funções no `api.ts` (`apiList`, `apiSave`, `apiDelete`),
> então cada tela fica curta."

**4. Autenticação e permissões** (1 min)
> "No login, o servidor guarda o token JWT num cookie `httpOnly`, que o JavaScript não
> consegue ler. Um `hooks.server.ts` confere em toda requisição se o usuário está logado. O
> login também devolve a lista de telas que o usuário pode acessar, e o menu se monta a
> partir dela. O admin vê tudo."

**5. Situação** (1 min)
> "14 telas prontas, 58 por fazer. Agora estou conectando Vendedor, que dependia de rotas
> novas no backend. Também estou extraindo código repetido para funções reutilizáveis,
> como a paginação."

---

## Em 15 minutos (apresentação técnica com o código aberto)

Siga esta ordem, abrindo os arquivos:

| Min | Mostrar | Arquivo |
|---|---|---|
| 0–2 | O sistema rodando: login, menu, uma tela | navegador |
| 2–4 | A estrutura de pastas e o grupo `(app)` | `src/routes/` |
| 4–6 | O porteiro | [hooks.server.ts](../src/hooks.server.ts) |
| 6–8 | O menu e as permissões | [navItems.ts](../src/lib/navItems.ts), [(app)/+layout.server.ts](../src/routes/(app)/+layout.server.ts) |
| 8–11 | Uma tela completa: load → tabela → filtro → salvar | [gerente/](../src/routes/(app)/empresa/gerente/) |
| 11–13 | As funções compartilhadas | [api.ts](../src/lib/server/api.ts) |
| 13–14 | O BFF e a armadilha do proxy do Vite | [vite.config.ts](../vite.config.ts), [bff/](../src/routes/bff/) |
| 14–15 | Pendências e próximos passos | arquivo 9 |

---

## Perguntas difíceis que podem aparecer (e como responder)

**"Por que SvelteKit e não React/Next?"**
> "O Svelte compila os componentes para JavaScript puro, sem uma biblioteca pesada rodando
> no navegador, então fica mais leve. E o SvelteKit já traz rotas, servidor e carregamento
> de dados prontos. Para um painel com muitas telas parecidas, a escrita fica bem enxuta."

**"Por que o navegador não chama a API direto?"**
> "Por segurança e por um problema prático. O token fica num cookie `httpOnly`, que o
> JavaScript não lê; só o servidor consegue montar o header de autenticação. E, quando o
> navegador mandava o cookie direto, ele chegava codificado errado e a API recusava."

**"O que é o BFF?"**
> "Backend For Frontend. São endpoints do próprio SvelteKit que a tela chama com `fetch`
> depois de aberta, por exemplo nos sub-modais da Região. Eles repassam para a API com a
> autenticação certa."

**"O menu escondido protege as telas?"**
> "Não. É só conforto visual. Quem protege é a API, que confere a permissão em cada chamada.
> Bloquear a rota no front também está na lista de pendências."

**"Por que tem um mapa de sessão em memória?"**
> "Logo depois do login, às vezes a primeira requisição chegava sem um dos cookies e a API
> dava 403. O servidor guarda esse cookie na memória no login e devolve se ele faltar."

**"Qual a diferença entre server-side e client-side pagination aqui?"**
> "Em Gerente, Cobrador e Vendedor o backend devolve só a página pedida, e a página fica na
> URL. Nas listas pequenas, buscamos tudo de uma vez e paginamos no navegador."

**"Qual o maior risco técnico hoje?"**
> "Três coisas antes de produção: tirar a configuração que aceita certificado inválido,
> religar a proteção de CSRF e tratar token vencido. Hoje, com token vencido, as telas
> aparecem vazias em vez de pedir login de novo."

---

## Vocabulário para soar seguro

| Termo | Diga assim |
|---|---|
| `load` | "a função que busca os dados no servidor antes da tela abrir" |
| `action` | "a função do servidor que recebe o salvar/excluir" |
| `hooks.server.ts` | "o middleware de autenticação" |
| Runes (`$state`, `$derived`) | "o sistema de reatividade do Svelte 5" |
| `httpOnly` | "cookie que o JavaScript não consegue ler" |
| JWT | "o token de autenticação, com os dados do usuário dentro" |
| BFF | "endpoints intermediários para o front" |
| REST | "o padrão POST/PUT/DELETE por recurso" |
| proxy do Vite | "redirecionamento que o servidor de desenvolvimento faz" |

Próximo: [11-RESPOSTAS-PERGUNTAS-ESTUDO.md](11-RESPOSTAS-PERGUNTAS-ESTUDO.md)
