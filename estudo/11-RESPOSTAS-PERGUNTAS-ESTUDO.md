# 11 — Respostas das perguntas de estudo

Respostas das 50 perguntas do [PERGUNTAS-ESTUDO.md](../PERGUNTAS-ESTUDO.md).
**Tente responder sozinho antes de ler.** Entre parênteses, o arquivo da trilha que explica
o assunto em detalhe.

---

## SvelteKit — Fundamentos

**1. Diferença entre `+page.svelte` e `+page.server.ts`?**
`+page.server.ts` roda **no servidor**: busca dados (`load`) e recebe envios (`actions`), com
acesso a cookies e segredos. `+page.svelte` é a **tela**, desenhada no navegador. (arq. 2)

**2. O que é o `data` no `+page.svelte`?**
É o objeto que o `load` retornou, mais os dados dos layouts acima (como `user` e
`allowedAcessoIds`). Chega pela prop `let { data } = $props()`. (arq. 3)

**3. O que é o objeto `form`?**
É o resultado da última action quando o formulário é enviado do jeito padrão do SvelteKit
(`<form method="POST">` ou `use:enhance`). **Este projeto não usa `form`**: as telas chamam a
action com `fetch('?/save')` e leem o JSON da resposta direto. (arq. 3)

**4. O que faz `use:enhance`? E sem ele?**
Faz o `<form>` ser enviado por JavaScript, sem recarregar a página, e atualiza `form` e `data`.
Sem ele, o navegador envia o formulário do jeito tradicional e recarrega a página.
O projeto não usa: faz `fetch('?/action')` manualmente, o que dá o mesmo efeito com mais
controle sobre loading e toast. (arq. 3)

**5. Por que as `actions` ficam no `+page.server.ts`?**
Porque rodam no servidor: precisam dos cookies de autenticação e falam com a API. O
`+page.svelte` roda no navegador, onde não há acesso a esses cookies `httpOnly`. (arq. 3)

**6. O que é `locals`?**
Um objeto que existe durante **uma** requisição, preenchido no `hooks.server.ts` e lido nos
`load`. O projeto coloca nele o usuário logado: `locals.user = { usuario_id, perfil }`. (arq. 4)

**7. O que faz o `hooks.server.ts`? Quando executa?**
Executa **antes de toda requisição**. Trata o logout, restaura o `cookie_value` perdido, lê o
JWT para `locals.user` e redireciona quem não está logado para `/login`. (arq. 4)

**8. O que é um layout?**
Um componente que envolve as páginas da pasta e subpastas. O `+layout.svelte` da raiz desenha
header, sidebar e toast, e coloca a página no meio com `{@render children()}`. (arq. 3)

**9. O que significa a pasta `(app)`?**
Um grupo de rotas: os parênteses fazem ela **não aparecer na URL**. Agrupa as páginas
protegidas, que compartilham o `(app)/+layout.server.ts`. (arq. 2)

**10. Como o SvelteKit redireciona o não autenticado?**
O `hooks.server.ts` vê que não há `session_id` (então `locals.user = null`) e responde com
redirecionamento 303 para `/login`. O `(app)/+layout.server.ts` também faz
`redirect(302, '/login')` como segunda barreira. (arq. 4)

---

## Svelte 5 — Runes

**11. O que é `$state`?**
Declara uma variável **reativa**: quando ela muda, a tela que a usa redesenha. Uma variável
comum não avisa a tela quando muda. (arq. 3)

**12. O que é `$derived`?**
Um valor **calculado a partir de outros**, que se recalcula sozinho. Ex: `totalPages` a partir
de `data.total` e `data.limit`. Use quando o valor depende de outro; não guarde em `$state`
algo que pode ser calculado. Para várias linhas, `$derived.by(() => ...)`. (arq. 3)

**13. O que é `$effect`?**
Roda um código **quando os valores que ele lê mudam** (e na primeira vez). Para quando o
componente é destruído; se a função devolver outra função, ela é a "limpeza". Usado para
sincronizar o filtro com a URL e criar os gráficos do dashboard. (arq. 3)

**14. O que é `$props`?**
Declara o que o componente recebe do pai:
`let { gerente, onSave }: { gerente: any; onSave: (d: any) => void } = $props();` (arq. 3)

**15. O que é um snippet? E o `{#snippet cell(col, row)}`?**
Um pedaço de HTML reutilizável que pode ser **passado como prop**. O `ListContainer` não sabe
desenhar as células de cada tela; a tela passa o snippet `rowCells(item)`, e o componente o
desenha com `{@render rowCells(item)}` para cada linha. (arq. 3 e 7)

**16. Por que não existe mais `on:click|preventDefault`?**
No Svelte 5, eventos viraram props comuns (`onclick={...}`). Os modificadores foram removidos;
chama-se `e.preventDefault()` dentro da função. (arq. 3)

**17. O que significa o aviso `state_referenced_locally`?**
"Você leu o valor de uma prop/estado **uma vez só**, ao criar a variável; se mudar depois,
ela não acompanha." Nos modais é intencional (o modal é recriado a cada abertura). Nos filtros
das telas há um `$effect` que mantém sincronizado. Inofensivo nesses casos. (arq. 8)

---

## Autenticação e Cookies

**18. Quais cookies o projeto usa?**
`session_id` (JWT), `cookie_value` (sessão do backend), `current_usr` (usuário),
`user_permissions` (lista de `acesso_id`), e `php_cookie_value`, `php_id`, `php_token`
(sessão do backend PHP). (arq. 4)

**19. O que é o `apiSession.ts`?**
Um mapa na memória do servidor `session_id → cookie_value`, preenchido no login. Se uma
requisição chega sem `cookie_value`, o hook recupera dele. Resolve o **403 logo após o
login**. (arq. 4)

**20. Por que o `cookie_value` às vezes chega vazio?**
Logo depois do login, a requisição seguinte pode sair antes de o navegador ter gravado o
cookie novo. Sem ele, a API responde 403 "Sessão inválida". (arq. 4)

**21. O que faz o `/logout`? Por que `new Response()`?**
Não é uma pasta: o hook intercepta o caminho, apaga a sessão da memória e responde 303 para
`/login` apagando os 7 cookies. Usa `new Response()` porque precisa de **vários**
`Set-Cookie`, e `Response.redirect()` cria uma resposta que não aceita mais cabeçalhos. (arq. 4)

**22. Por que o login usa `fetch` e não `<form>`?**
Para receber a resposta em **JSON**: mostrar o erro na própria tela sem recarregar e pegar
os `acessoIds` para guardar no `localStorage` antes de ir para `/home`. (arq. 4)

**23. O que é JWT? Como o projeto usa o `session_id`?**
Token em três partes (`cabeçalho.conteúdo.assinatura`); o conteúdo tem dados do usuário em
base64. O `session_id` **é** o JWT: vai como `Authorization: Bearer ...` em toda chamada, e o
hook lê o conteúdo (`uid`, `uprofile`) sem conferir a assinatura (quem confere é a API). (arq. 4)

---

## API e Backends

**24. Quais são os dois backends?**
**Devel** (`admzdevel.bicbr.net:10802`): quase tudo. **PHP** (`admz.bicbr.net/php`): legado,
login paralelo e um modal antigo fora de uso. (arq. 1)

**25. REST × Legado?**
REST: `POST /Gerente`, `PUT /Gerente/15`, `DELETE /Gerente/15`, com o objeto puro no body.
Legado: `POST /Modalidade/create` com `{ acesso_id, action: 'save', data: [...] }`. (arq. 6)

**26. Para que serve `buildHeaders`?**
Monta os headers que a API exige: `Customer-Id: 000`, `X-Requested-With: XMLHttpRequest`,
`Cookie: cookie_value=...`, `Authorization: Bearer <JWT>` e `Content-Type`. (arq. 4 e 6)

**27. `apiList` × `apiListPaged`?**
`apiList` devolve só a lista (`data[]`). `apiListPaged` devolve `{ data, total }`, e o `total`
é necessário para calcular as páginas na paginação server-side. (arq. 6)

**28. Como o `apiSave` decide entre POST e PUT?**
Olha se o payload tem o campo de id (`idKey`, ex: `gerente_id`). Sem id → POST na entidade
(criar). Com id → PUT em `/Entidade/{id}` (editar), tirando o id do body. (arq. 6)

**29. O que é o padrão BFF?**
*Backend For Frontend*: endpoints do SvelteKit em `src/routes/bff/` que o navegador chama via
`fetch`; eles repassam para a API com a autenticação montada no servidor. (arq. 6)

**30. Por que não usar `/api/` para fetch do navegador?**
Porque o `vite.config.ts` tem um proxy `/api`: em dev, o Vite desvia a chamada direto para o
backend, o SvelteKit nunca vê, e a autenticação não é montada. (arq. 6)

**31. E se o backend retornar 401 ou 403?**
`apiSave` e `apiDelete` devolvem `fail(403, { message: 'Você não tem permissão...' })`. A tela
recebe `type: 'failure'` com `status: 403` e mostra um toast de aviso. (arq. 6)

---

## Componentes do Projeto

**32. `FloatField` × `SelectField`?**
`FloatField` é campo de **digitar** (texto, número, senha). `SelectField` é para **escolher**
de uma lista. Os dois têm o label flutuante. (arq. 7)

**33. O que é o `FilterDrawer`? Onde posicionar?**
O painel de filtros que desliza da direita. É `position: absolute`, então tem que estar
**dentro do card da página**, que precisa de `relative overflow-hidden`. (arq. 7)

**34. O que é o `ListContainer`? E `align: 'right'`?**
A tabela genérica com cabeçalho ordenável; a tela desenha as células por snippet.
`align: 'right'` alinha o cabeçalho à direita, para combinar com valores numéricos. (arq. 7)

**35. O que faz o `ModalShell`?**
A casca dos modais: fundo escuro, título, botão fechar e trava de rolagem da página. Props:
`title`, `onClose`, `loading`, `maxWidth`, `maxHeight` e o conteúdo. (arq. 7)

**36. O que é o `showToast`? Por que não escrever "SUCESSO"?**
Função que mostra uma notificação por 3,5s: `showToast('msg', 'success')`. O componente já
exibe o rótulo (Sucesso/Erro/Atenção/Info); escrever de novo duplica. (arq. 7)

**37. Por que importar ícones pelo caminho individual?**
`import X from 'lucide-svelte/icons/x'` evita os erros de tipo que o import geral
(`from 'lucide-svelte'`) causa no `svelte-check`, e carrega só o ícone usado. (arq. 7)

---

## Paginação

**38. Client-side × server-side?**
Server-side: o backend devolve só a página pedida (listas grandes: Gerente, Cobrador,
Vendedor). Client-side: busca tudo e pagina no navegador (listas pequenas). (arq. 6)

**39. Por que `invalidateAll: true` no `goto`?**
Para obrigar o `load` a rodar de novo com a URL nova. Sem isso, o SvelteKit pode reaproveitar
os dados que já tem. (arq. 3)

**40. E sem o `invalidateAll: true` com filtros?**
A URL muda (`?nome=joao`), mas a tabela continua mostrando os dados antigos. (arq. 3)

---

## Tailwind e Estilo

**41. O que é `tabular-nums`?**
Faz todos os dígitos terem a mesma largura, então números em coluna ficam alinhados e não
"pulam" quando mudam. (arq. 7)

**42. O que é o breakpoint `wide:`?**
Breakpoint próprio do projeto, de 1500px (`--breakpoint-wide` no `app.css`). Abaixo dele o
menu é a `Sidebar` (gaveta); acima, a `NavBarTop` (barra no topo). (arq. 7)

**43. Por que existe `@custom-variant dark` sem dark mode?**
Para o tema escuro do sistema operacional **não ativar** os estilos escuros do Flowbite. O dark
passa a depender de uma classe `.dark`, que nunca é adicionada. (arq. 7)

**44. O que é `h-dvh`?**
Altura de 100% da área **visível** da tela. No iPhone, `h-screen` conta a área atrás da barra
do navegador e corta o conteúdo; `h-dvh` acompanha a barra. (arq. 7)

---

## Permissões

**45. Como funciona o sistema de permissões?**
Hoje: (1) o login devolve a lista de `acesso_id` do usuário, que filtra o **menu**; (2) a
**API** confere a permissão em cada chamada; (3) o admin edita as permissões no modal ⚙️
(devel: `ler/salvar-permissoes-usuario`). O mecanismo antigo pelo PHP (`UsuarioAcesso`) não
é mais usado. (arq. 5)

**46. O que é `acesso_id`? Como mostra/esconde o menu?**
O número de cada tela/grupo (1010 = Operadoras, 3010 = Gerente...). Cada item do
`navItems.ts` tem um; o menu só mostra os que estão na lista do usuário. Admin recebe `null`
e vê tudo. (arq. 5)

**47. O que significa `acesso_id: 0`?**
Tela sem permissão mapeada: o menu **esconde** para não-admins (só admin vê). Hoje nenhum
item usa 0. (arq. 5)

**48. O que é o bitmask `controle`? E o 7?**
Do sistema antigo (PHP): 1 = ler, 2 = excluir, 4 = inserir/alterar; somam-se. 7 = 1+2+4 =
acesso total. O sistema atual usa `{CREATE,READ,UPDATE,DELETE}` em texto. (arq. 5)

---

## TypeScript

**49. O que é o tipo `PageServerLoad`?**
O tipo da função `load` daquela página, **gerado automaticamente** pelo SvelteKit em
`./$types`. Ele faz o TypeScript saber o que o `load` recebe (`cookies`, `url`, `locals`...).

**50. Por que `formData.get('data') as string`?**
Porque `formData.get` devolve `string | File | null` (um campo pode ser um arquivo). O
`as string` diz ao TypeScript "aqui eu sei que é texto", para o `JSON.parse` aceitar. O `if
(!raw)` antes cuida do caso `null`.
