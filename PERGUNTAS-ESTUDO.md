# Perguntas de Estudo — admzv4-front

Use este arquivo para revisar o projeto quando precisar. Tente responder sem olhar o código primeiro.

---

## SvelteKit — Fundamentos

1. Qual a diferença entre `+page.svelte` e `+page.server.ts`? Onde cada um roda?
2. O que é o objeto `data` que chega no `+page.svelte`? De onde ele vem?
3. O que é o objeto `form` que chega no `+page.svelte`? Quando ele é preenchido?
4. O que faz o `use:enhance` em um `<form>`? O que acontece sem ele?
5. Por que os `actions` do SvelteKit precisam estar no `+page.server.ts` e não no `+page.svelte`?
6. O que é `locals` no SvelteKit? Como o projeto usa ele?
7. O que faz o `hooks.server.ts`? Quando ele executa?
8. O que é um layout (`+layout.svelte`) e como ele se relaciona com as páginas filhas?
9. O que significa a pasta `(app)` com parênteses na estrutura de rotas?
10. Como o SvelteKit sabe redirecionar um usuário não autenticado para `/login`?

---

## Svelte 5 — Runes

11. O que é `$state`? Qual a diferença para uma variável normal?
12. O que é `$derived`? Quando usar no lugar de uma variável computada normal?
13. O que é `$effect`? Quando ele executa e quando para de executar?
14. O que é `$props`? Como se recebe props em um componente Svelte 5?
15. O que é um `snippet` no Svelte 5? Para que serve o `{#snippet cell(col, row)}`?
16. Por que no Svelte 5 não existem mais modificadores de evento como `on:click|preventDefault`?
17. O que significa o aviso `state_referenced_locally` que aparece no `svelte-check`?

---

## Autenticação e Cookies

18. Quais cookies o projeto usa? O que cada um armazena?
19. O que é o `apiSession.ts` e qual problema ele resolve?
20. Por que o `cookie_value` às vezes chega vazio na próxima requisição após o login?
21. O que faz o endpoint `/logout`? Por que ele usa `new Response()` em vez de `redirect()`?
22. Por que a tela de login usa `fetch('/login', { method: 'POST' })` em vez de um `<form>`?
23. O que é JWT? Como o projeto usa o `session_id`?

---

## API e Backends

24. Quais são os dois backends do projeto? O que cada um faz?
25. Qual a diferença entre o padrão REST e o padrão Legado no backend? Dê um exemplo de cada.
26. Para que serve a função `buildHeaders`? Quais headers ela monta?
27. Qual a diferença entre `apiList` e `apiListPaged`?
28. Por que o `apiSave` consegue decidir entre POST e PUT automaticamente?
29. O que é o padrão BFF (`/bff/`)? Por que ele existe neste projeto?
30. Por que não se usa `/api/` para fetch autenticado do browser?
31. O que acontece se o backend retornar status 401 ou 403? Como `apiSave` e `apiDelete` tratam isso?

---

## Componentes do Projeto

32. Qual a diferença entre `FloatField` e `SelectField`? Quando usar cada um?
33. O que é o `FilterDrawer`? Onde ele deve ser posicionado no HTML e por quê?
34. O que é o `ListContainer`? O que é a prop `align: 'right'` nas colunas?
35. O que faz o `ModalShell`? Quais props ele aceita?
36. O que é o `showToast`? Por que não se deve escrever "SUCESSO" ou "ERRO" na mensagem?
37. Por que ícones Lucide devem ser importados pelo path individual (`lucide-svelte/icons/nome`) e não pelo barrel?

---

## Paginação

38. Qual a diferença entre paginação client-side e server-side? Quando usar cada uma?
39. Por que ao trocar de página com paginação server-side é necessário usar `{ invalidateAll: true }` no `goto`?
40. O que acontece se você não passar `invalidateAll: true` ao mudar a URL com filtros?

---

## Tailwind e Estilo


41. O que é `tabular-nums`? Por que é importante em células numéricas?
42. O que é o breakpoint `wide:` (1500px) no projeto? O que muda nesse breakpoint?
43. Por que o projeto tem `@custom-variant dark` no `app.css` mesmo sem suporte a dark mode?
44. O que é `h-dvh`? Por que usar no lugar de `h-screen` em mobile?

---

## Permissões

45. Como o sistema de permissões funciona? Quais são os dois mecanismos paralelos? 
46. O que é `acesso_id`? Como ele é usado para mostrar ou esconder itens do menu?
47. O que significa `acesso_id: 0` em um subitem do `navItems.ts`?
48. O que é o bitmask `controle`? O que significa o valor `7`?

---

## TypeScript

49. O que é o tipo `PageServerLoad` que aparece no `+page.server.ts`?
50. Por que se usa `as string` ao fazer `formData.get('data') as string`?
