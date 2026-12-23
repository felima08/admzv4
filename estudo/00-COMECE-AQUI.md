# Trilha de estudo — admzv4-front

Material para entender o projeto **inteiro** e saber explicá-lo para qualquer pessoa
(chefe, colega novo, entrevista).

Leia **na ordem**. Cada arquivo parte do que o anterior explicou.

| # | Arquivo | O que você vai entender | Tempo |
|---|---|---|---|
| 1 | [01-VISAO-GERAL.md](01-VISAO-GERAL.md) | O que é o sistema, para quem, com quais tecnologias | 10 min |
| 2 | [02-ESTRUTURA-DE-PASTAS.md](02-ESTRUTURA-DE-PASTAS.md) | Onde fica cada coisa e por quê | 15 min |
| 3 | [03-CONCEITOS-SVELTEKIT-E-SVELTE5.md](03-CONCEITOS-SVELTEKIT-E-SVELTE5.md) | As peças do framework que o projeto usa | 30 min |
| 4 | [04-AUTENTICACAO-E-SESSAO.md](04-AUTENTICACAO-E-SESSAO.md) | Login, cookies, `hooks.server.ts`, logout | 20 min |
| 5 | [05-PERMISSOES-E-MENU.md](05-PERMISSOES-E-MENU.md) | Quem vê o quê, `acesso_id`, menu | 15 min |
| 6 | [06-COMUNICACAO-COM-O-BACKEND.md](06-COMUNICACAO-COM-O-BACKEND.md) | `api.ts`, REST × legado, BFF, proxy | 25 min |
| 7 | [07-COMPONENTES.md](07-COMPONENTES.md) | Cada componente reutilizável e quando usar | 20 min |
| 8 | [08-ANATOMIA-DE-UMA-TELA.md](08-ANATOMIA-DE-UMA-TELA.md) | A tela de Gerente do começo ao fim, linha por linha | 30 min |
| 9 | [09-SITUACAO-ATUAL-E-PENDENCIAS.md](09-SITUACAO-ATUAL-E-PENDENCIAS.md) | O que está pronto, o que falta, bugs conhecidos | 10 min |
| 10 | [10-COMO-EXPLICAR-O-PROJETO.md](10-COMO-EXPLICAR-O-PROJETO.md) | Roteiros prontos de 1, 5 e 15 minutos | 10 min |
| 11 | [11-RESPOSTAS-PERGUNTAS-ESTUDO.md](11-RESPOSTAS-PERGUNTAS-ESTUDO.md) | Respostas das 50 perguntas do `PERGUNTAS-ESTUDO.md` | consulta |
| 12 | [12-COMO-RASTREAR-UM-DADO.md](12-COMO-RASTREAR-UM-DADO.md) | **"De onde vem isso?"**: método dos 4 passos, exemplos resolvidos e exercícios | 40 min |
| 13 | [13-VENDEDOR-CONEXAO.md](13-VENDEDOR-CONEXAO.md) | **Vendedor:** como a tela se liga à API nova, diferenças de campos e o roteiro de mudanças | 30 min |
| 14 | [14-VENDEDOR-LINHA-POR-LINHA.md](14-VENDEDOR-LINHA-POR-LINHA.md) | **Vendedor, "onde no código?"**: cada salto com arquivo e número da linha, e roteiro de 2 min para mostrar | 30 min |

> **Seu objetivo é saber responder "de onde vem isso / como o back se liga no front"?**
> Depois do arquivo 08, vá direto para o **12** e faça os exercícios.

## Como estudar

1. **Leia com o código aberto ao lado.** Todo arquivo citado tem link: clique e confira.
2. **Não decore, siga o caminho.** O projeto inteiro é variação de um único fluxo:
   *tela pede dados → servidor busca na API → tela mostra*. Entendendo esse fluxo em uma tela
   (arquivo 8), você entende as outras.
3. **Teste a sua explicação.** No fim, tente responder as perguntas do
   [PERGUNTAS-ESTUDO.md](../PERGUNTAS-ESTUDO.md) **sem olhar**, e só depois confira no arquivo 11.

## E os outros .md da raiz?

| Arquivo | Para que serve agora |
|---|---|
| [README.md](../README.md) | Referência técnica. **Atenção:** algumas partes estão desatualizadas (ver arquivo 9) |
| [README-detalhado.md](../README-detalhado.md) | Versão longa do README, mesma ressalva |
| [RESUMO.md](../RESUMO.md) | Resumo rápido |
| [PERMISSOES.md](../PERMISSOES.md) | Tabela completa de `acesso_id` × tela. **Está correto** |
| [BFF.md](../BFF.md) | Explica o `/bff/`. Diz que o BFF chama o PHP, mas hoje ele chama o devel |
| [GUIA-PAGINAS.md](../GUIA-PAGINAS.md) | Receita para criar uma página nova |
| [CHECKLIST.md](../CHECKLIST.md) | Lista de pendências |
| [COMPONENTIZAR-VENDEDOR.md](../COMPONENTIZAR-VENDEDOR.md) | O exercício de componentização em andamento |
| [PERGUNTAS-ESTUDO.md](../PERGUNTAS-ESTUDO.md) | 50 perguntas para se testar |

Esta pasta `estudo/` foi escrita conferindo o **código atual** (outubro/2026). Quando algum .md
antigo discordar dela, quem vale é o código, e esta pasta descreve o código.
