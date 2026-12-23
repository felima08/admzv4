# BFF — Backend for Frontend

## O que é

BFF (Backend for Frontend) é uma camada intermediária que roda **server-side no SvelteKit** e age como proxy inteligente entre o browser e a API PHP.

As rotas BFF ficam em `src/routes/bff/` e têm arquivos `+server.ts` (não páginas).

---

## Por que existe neste projeto

O `vite.config.ts` define um proxy:

```
/api/* → PHP direto (sem passar pelo SvelteKit)
```

Quando o browser faz `fetch('/api/...')`, o Vite intercepta e repassa diretamente ao PHP. O problema: o cookie de autenticação (`session_id`) chega no browser **URL-encoded** (`abc%3Dxyz` em vez de `abc=xyz`), e o proxy repassa esse valor corrompido. O PHP rejeita ou retorna vazio.

### Fluxo com problema (direto via `/api/`)

```
Browser → /api/Regiao/1/loterias-associadas
       → Vite Proxy → PHP
           cookie corrompido → PHP ignora auth → retorna [] ou 403
```

### Fluxo correto (via `/bff/`)

```
Browser → /bff/regiao/loterias?regiao_id=1
       → SvelteKit server (hooks.server.ts decodifica o cookie)
       → cookies.get('session_id') = valor limpo
       → fetch PHP com header Authorization: Bearer <token correto>
       → PHP responde normalmente
       → SvelteKit devolve JSON ao browser
```

---

## Quando usar BFF vs `/api/` direto

| Situação | Usar |
|---|---|
| Fetch feito no `+page.server.ts` (server-side load) | `/api/` direto — o SvelteKit já tem acesso correto aos cookies |
| Fetch feito no browser (dentro de `.svelte`) | `/bff/` — necessário para auth funcionar |
| Leitura simples de dados no `onMount` ou evento | `/bff/` |
| Escrita (POST/PUT/DELETE) iniciada pelo browser | `/bff/` |

---

## Estrutura atual

```
src/routes/bff/
  regiao/
    loterias/+server.ts    → GET loterias assoc/não-assoc; POST add/remove
    cotacoes/+server.ts    → GET modalidades assoc/não-assoc; POST add/remove
```

### Padrão de um endpoint BFF

```ts
export const GET: RequestHandler = async ({ url, cookies }) => {
    const headers = buildHeaders(cookies);   // monta auth com cookie limpo
    const id = url.searchParams.get('id') || '';
    const res = await fetch(`${API_BASE}/Entidade/${id}/sub-recurso`, { headers });
    const data = await res.json();
    return json(data.data || []);
};
```

---

## Quando o BFF pode ser removido

Se o PHP passar a aceitar o token via cookie URL-encoded, ou se o Vite proxy for reconfigurado para decodificar o cookie antes de repassar, o BFF deixa de ser necessário e tudo pode usar `/api/` diretamente.

---

## Referência rápida de endpoints PHP (via BFF)

| Ação | Método PHP | URL |
|---|---|---|
| Loterias associadas | GET | `/Regiao/:id/loterias-associadas` |
| Loterias disponíveis | GET | `/Regiao/:id/loterias-nao-associadas` |
| Adicionar loterias | PATCH | `/Regiao/:id/adicionar-loterias` |
| Remover loteria | PATCH | `/Regiao/:id/remover-loteria/:loteria_id` |
| Modalidades associadas | GET | `/Regiao/:id/modalidades-associadas` |
| Modalidades disponíveis | GET | `/Regiao/:id/modalidades-nao-associadas` |
| Adicionar modalidades | PATCH | `/Regiao/:id/adicionar-modalidades` |
| Remover modalidade | PATCH | `/Regiao/:id/remover-modalidade/:modalidade_id` |
