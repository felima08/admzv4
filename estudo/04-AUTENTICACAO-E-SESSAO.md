# 4 — Autenticação e sessão

Como o usuário entra, como o sistema "lembra" que ele está logado e como ele sai.

## Visão de cima

```
1. LOGIN     Navegador ──POST /login──▶ login/+server.ts ──▶ devel /login
                                         grava cookies na resposta
2. NAVEGAR   Navegador ──qualquer página──▶ hooks.server.ts (porteiro) ──▶ página
                                         lê o cookie session_id, decide se deixa passar
3. USAR API  +page.server.ts ──▶ api.ts buildHeaders(cookies) ──▶ devel (com o token)
4. LOGOUT    Navegador ──/logout──▶ hooks.server.ts apaga os cookies ──▶ /login
```

---

## 1. O login, passo a passo

### No navegador: [src/routes/login/+page.svelte](../src/routes/login/+page.svelte)

```ts
const res  = await fetch("/login", { method: "POST", body: JSON.stringify({ usr, pwd }) });
const json = await res.json();
if (json.success) {
    localStorage.setItem('user_permissions', JSON.stringify(json.acessoIds));
    await goto("/home");
} else {
    errorMsg = json.message;
}
```

A tela manda usuário e senha para o **próprio servidor SvelteKit** (`/login`), não direto para
o backend. Usa `fetch` (e não um `<form>`) para receber a resposta em JSON, mostrar o erro
sem recarregar a página e guardar as permissões no `localStorage`.

### No servidor: [src/routes/login/+server.ts](../src/routes/login/+server.ts)

1. **Criptografa a senha em MD5**: `Md5.hashStr(pwd)`. É exigência do backend legado.
2. **Envia para o devel**: `POST https://admzdevel.bicbr.net:10802/login` com `usr` e `pwd`.
3. **Se deu certo, grava os cookies** na resposta (o navegador guarda):

| Cookie | O que guarda | `httpOnly`? | Para que serve |
|---|---|---|---|
| `session_id` | O **token JWT** do usuário | Sim | É a "carteirinha": vai no header `Authorization` de toda chamada à API |
| `cookie_value` | Um valor de sessão do backend | Sim | O backend também exige esse cookie |
| `current_usr` | O nome de usuário | Sim | Referência |
| `user_permissions` | Lista de `acesso_id` separados por vírgula: `"1000,1010,..."` | **Não** | Filtrar o menu (arquivo 5) |
| `php_cookie_value`, `php_id`, `php_token` | Sessão do backend PHP | Sim | Login paralelo no PHP (legado, não crítico) |

> **`httpOnly`** = o JavaScript do navegador **não consegue ler** o cookie. Protege o token
> contra roubo por script malicioso. Só o `user_permissions` é legível, porque o menu
> precisa dele.

4. **Guarda o `cookie_value` na memória do servidor** com `setSession(token, cookie_value)`
   (ver seção 3).
5. **Responde** `{ success: true, acessoIds: [...] }`.

Os cookies duram **24 horas** (`maxAge: 60 * 60 * 24`).

---

## 2. O porteiro: [src/hooks.server.ts](../src/hooks.server.ts)

Roda em **toda requisição**, nesta ordem:

```
┌─ É /logout? ──────────────▶ apaga a sessão e os 7 cookies, manda para /login. FIM.
│
├─ Tem session_id mas falta cookie_value?
│     └─▶ recupera da memória do servidor (apiSession) e devolve o cookie
│
├─ Tem session_id?
│     ├─ sim ─▶ abre o JWT e coloca em locals.user = { usuario_id, perfil }
│     └─ não ─▶ locals.user = null
│
├─ É arquivo (/_app/... ou tem "." no caminho)? ──▶ deixa passar
│
├─ Não está logado e não está no /login? ──▶ redireciona para /login
├─ Está logado e tentou abrir /login?    ──▶ redireciona para /home
│
└─ Senão: deixa a página carregar
```

### O que é o JWT e o que o porteiro faz com ele

**JWT** (JSON Web Token) é um texto em três partes separadas por ponto:
`cabeçalho.conteúdo.assinatura`. O **conteúdo** é um JSON codificado em base64, com dados
como o id do usuário (`uid`) e o perfil (`uprofile`).

O `decodeJwt` do hook só **lê** o conteúdo. Ele **não confere a assinatura**: quem confere é o
backend, toda vez que recebe o token. O front usa o conteúdo só para saber quem é o usuário
e qual o perfil dele.

```ts
event.locals.user = {
    name:       'User',
    usuario_id: jwt?.uid      ?? null,
    perfil:     jwt?.uprofile ?? null    // ex: 'ROLE_ADMIN'
};
```

O `locals.user` fica disponível para todos os `load` daquela requisição.

---

## 3. O "remendo" do 403: [src/lib/server/apiSession.ts](../src/lib/server/apiSession.ts)

**O problema:** às vezes, logo depois do login, a primeira requisição chegava **sem** o cookie
`cookie_value` (o navegador ainda não tinha gravado). Sem ele, o backend responde
**403 "Sessão inválida"**.

**A solução:** o servidor guarda na memória um mapa `session_id → cookie_value`, preenchido no
login. Se uma requisição chegar com `session_id` mas sem `cookie_value`, o hook recupera da
memória e coloca o cookie de volta.

```ts
const store: Map<string, string> = globalThis[Symbol.for('admzv4_java_session_store')];
```

Usa `globalThis` para o mapa **sobreviver ao HMR** (quando o Vite recarrega o código ao salvar
um arquivo durante o desenvolvimento).

> **Não remova** esse arquivo nem o bloco de restauração no hook. Sem eles, o 403 volta.

Limitação: é memória do processo. Se o servidor reiniciar, o mapa zera (mas aí o navegador
já gravou o cookie, então normalmente não faz falta).

---

## 4. Como a autenticação vai para o backend

Toda chamada à API passa pelo `buildHeaders` de [src/lib/server/api.ts](../src/lib/server/api.ts):

```ts
{
    'Customer-Id':      '000',
    'X-Requested-With': 'XMLHttpRequest',
    'Cookie':           `cookie_value=${cookies.get('cookie_value')}`,
    'Authorization':    `Bearer ${cookies.get('session_id')}`,
    'Content-Type':     'application/json'
}
```

O backend precisa de **três coisas juntas**: o `Customer-Id`, o token no `Authorization` e o
`cookie_value`. Faltando qualquer uma, ele recusa. É exatamente o que você configura nos
Headers do Postman.

---

## 5. Logout

1. O usuário clica em sair no [LogoutButton.svelte](../src/lib/components/LogoutButton.svelte)
   e confirma.
2. O botão faz `window.location.href = '/logout'` (recarrega de verdade, não `goto`).
3. Não existe pasta `logout/`: o **hook** intercepta o caminho `/logout`, apaga a sessão da
   memória e devolve uma resposta que apaga os 7 cookies (`Max-Age=0`) e redireciona para
   `/login`.

Por que `new Response(...)` em vez de `redirect()`? Porque é preciso colocar **vários**
`Set-Cookie` na mesma resposta, e o `Response.redirect()` cria uma resposta que não aceita
mais cabeçalhos.

---

## Pontos fracos conhecidos (bom saber explicar)

| Ponto | Consequência |
|---|---|
| A validade do JWT não é conferida no front | Com o token vencido, as telas carregam **vazias** em vez de mandar para o login |
| `pathname.includes('.')` pula a verificação | Qualquer URL com ponto passa pelo porteiro sem checar login |
| `NODE_TLS_REJECT_UNAUTHORIZED = '0'` | Aceita certificado inválido do devel. Tem que sair antes de produção |
| `csrf: { checkOrigin: false }` | Proteção contra envio de formulário de outro site desligada. Revisar antes de produção |
| Senha em MD5 | Exigência do backend legado; MD5 é considerado fraco hoje |

Próximo: [05-PERMISSOES-E-MENU.md](05-PERMISSOES-E-MENU.md)
