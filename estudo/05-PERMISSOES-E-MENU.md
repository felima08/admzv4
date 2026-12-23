# 5 — Permissões e menu

Quem pode ver o quê, e como o menu se monta sozinho para cada usuário.

## Os dois conceitos-chave

### Perfil (o "cargo" do usuário)

Vem dentro do JWT (`uprofile`). O backend usa nomes `ROLE_...`; a tela de Usuários mostra
uma letra:

| Letra na tela | Perfil no backend | Quem é |
|---|---|---|
| `A` | `ROLE_ADMIN` (ou `ROLE_ADMIN_MASTER`) | Administrador: **vê tudo** |
| `G` | `ROLE_MANAGER` | Gerente |
| `C` | `ROLE_COLLECTOR` | Cobrador |
| `O` | `ROLE_OPERATOR` | Operador |

A conversão letra ↔ ROLE fica em
[usuarios/+page.server.ts](../src/routes/(app)/administracao/usuarios/+page.server.ts)
(`ROLE_TO_LETTER` e `LETTER_TO_ROLE`). Ao salvar um usuário, os dois campos são enviados
(`perfil` e `profile`); o backend usa o `profile`.

### `acesso_id` (o "número da porta")

Cada tela do sistema tem um número. Os grupos usam números redondos e as telas, números
dentro da faixa do grupo:

| Faixa | Grupo |
|---|---|
| 1000 | Cadastros (1010 Operadoras, 1020 SIM Cards, ...) |
| 2000 | Terminais |
| 3000 | Empresa (3010 Gerente, 3020 Cobrador, 3030 Vendedor, ...) |
| 4000 | Movimento |
| 5000 | Financeiro |
| 6000 | Conta Corrente |
| 8000 | Relatórios |
| 9000 | Administração (9040 Usuários, ...) |

Tabela completa em [PERMISSOES.md](../PERMISSOES.md).

O usuário tem uma lista de `acesso_id` que pode acessar. Essa lista vem do backend **no login**.

---

## Como o menu se monta

```
LOGIN
  backend devolve result.data = [{ acesso_id: 1000 }, { acesso_id: 1010 }, ...]
  └─▶ login/+server.ts grava o cookie  user_permissions = "1000,1010,..."
      e a tela grava no localStorage   user_permissions = [1000,1010,...]

QUALQUER PÁGINA DENTRO DE (app)
  (app)/+layout.server.ts
    ├─ perfil é ROLE_ADMIN / ROLE_ADMIN_MASTER? ─▶ allowedAcessoIds = null   (null = vê tudo)
    └─ senão ─▶ lê o cookie, transforma "1000,1010" em [1000, 1010]

  +layout.svelte passa allowedAcessoIds para:
    ├─ Sidebar.svelte    (menu lateral, telas < 1500px)
    └─ Header ▶ NavBarTop.svelte (menu no topo, telas ≥ 1500px)

  Cada menu percorre navItems.ts e esconde o que não está na lista.
```

### A árvore do menu: [src/lib/navItems.ts](../src/lib/navItems.ts)

```ts
{
  label: 'Empresa',
  acesso_id: 3000,
  subItems: [
    { label: 'Gerente',  acesso_id: 3010, path: '/empresa/gerente',  icon: Users },
    { label: 'Cobrador', acesso_id: 3020, path: '/empresa/cobrador', icon: CircleDollarSign },
    ...
  ]
}
```

Para colocar uma tela nova no menu, basta acrescentar um subitem aqui com o `acesso_id`
certo (consultando o PERMISSOES.md).

### As regras de filtro (em [Sidebar.svelte](../src/lib/components/Sidebar.svelte))

| Situação | Resultado |
|---|---|
| `allowedAcessoIds === null` (admin) | Mostra **tudo** |
| Subitem com `acesso_id` na lista | Mostra |
| Subitem com `acesso_id: 0` | **Esconde** (tela sem permissão mapeada: só admin vê) |
| Grupo | Aparece se **pelo menos um** subitem dele aparecer |
| Lista vazia `[]` | Nenhum grupo aparece |

O `Sidebar` tem uma cadeia de "planos B" para achar a lista (`getIds()`): primeiro a prop,
depois o `data` da página, depois o `localStorage`, depois o cookie lido no navegador.

---

## ⚠️ O menu NÃO é uma proteção de segurança

Esconder o item do menu **não impede** o acesso. Um usuário sem permissão que digitar
`/empresa/gerente` na barra de endereço **abre a tela**. Hoje não existe verificação de
`acesso_id` por rota.

Quem protege de verdade é o **backend**: ele confere a permissão em cada chamada e recusa
(ou devolve vazio) se o usuário não puder. Então o usuário veria a tela, mas sem dados.

Pendente: (1) bloquear a rota no `(app)/+layout.server.ts` se o `acesso_id` da tela não estiver
na lista; (2) esconder os botões criar/editar/excluir conforme a permissão.

---

## A tela de permissões (⚙️ na lista de Usuários)

O admin escolhe, para cada usuário, quais telas ele pode acessar.

```
ModalPermissoes.svelte
  ── GET  /administracao/usuarios/permissoes?usuario_id=X ──▶ permissoes/+server.ts
                                                             ──▶ devel GET /Usuario/X/ler-permissoes-usuario
  ── PATCH (mesma URL) com os itens marcados ──────────────▶ devel PATCH /Usuario/X/salvar-permissoes-usuario
```

### O que vem do backend

```json
{ "acesso_id": 1000, "tipo": "A", "parent_id": 0,    "permissions": "{ACCESS}" }
{ "acesso_id": 1010, "tipo": "C", "parent_id": 1000, "permissions": "{CREATE,READ,UPDATE,DELETE}" }
{ "acesso_id": 1020, "tipo": "C", "parent_id": 1000 }            ← sem "permissions" = sem acesso
```

| `tipo` | Significa | Salva com |
|---|---|---|
| `A` | Acesso simples (grupo ou ação) | `{ACCESS}` |
| `C` | Tela CRUD | `{CREATE,READ,UPDATE,DELETE}` (ou parte) |
| `O` | Operação específica (3º nível, ex: "Visualizar Poule") | ainda não aparece no modal |

### Esquisitices do backend que o código já trata

- O texto da resposta começa com lixo de debug do PHP (`string(2) "42"`) antes do JSON. O
  código corta tudo antes do primeiro `{`.
- Para o admin, o endpoint responde **403**, porque admin não tem registros (acesso total
  implícito). A árvore é montada usando a resposta do usuário alvo.

### Bug do backend (com o chefe)

Usuário `ROLE_OPERATOR` com permissões salvas recebe **500** em qualquer `grid-list`
(`Controller.php:177`). O `combo-list` funciona. Por isso ainda não dá para testar o sistema
com um usuário que não seja admin. Detalhes em [PERMISSOES.md](../PERMISSOES.md).

### Legado: `ModalAcesso.svelte`

Existe um modal antigo que usava o backend PHP (`UsuarioAcesso`, bitmask `controle`:
1 = ler, 2 = excluir, 4 = inserir/alterar, 7 = tudo). **Ele não é mais usado** pela tela de
Usuários. O README ainda descreve ele como se fosse o atual.

Próximo: [06-COMUNICACAO-COM-O-BACKEND.md](06-COMUNICACAO-COM-O-BACKEND.md)
