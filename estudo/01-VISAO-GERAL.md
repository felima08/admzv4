# 1 — Visão geral

## O que é o sistema

O **admzv4-front** é o **painel administrativo** de um sistema de **loterias**. É a tela que a
empresa usa para gerenciar o negócio: cadastrar gerentes, cobradores e vendedores, configurar
loterias e modalidades, controlar os terminais (as maquininhas de venda), acompanhar movimento
financeiro e tirar relatórios.

Ele é uma **migração**: já existia um sistema igual feito em **Angular** (mais antigo). Este
projeto refaz as telas em uma tecnologia mais moderna, **SvelteKit**, conversando com o
**mesmo backend**.

> Frase para explicar: *"É o painel administrativo de um sistema de loterias. Estamos
> reescrevendo o front antigo em Angular para SvelteKit, mantendo o mesmo backend."*

## Quem são os personagens do negócio

Entender isso ajuda a entender as telas:

```
Empresa (banca)
 ├── Gerente      → responsável por uma equipe/área, ganha comissão
 │    └── Cobrador → recolhe o dinheiro dos vendedores, ganha comissão
 │         └── Vendedor → vende as apostas no ponto de venda (PDV)
 │              └── Terminal (equipamento POS) → maquininha onde a aposta é feita
 │                   └── SIM Card → chip de dados da maquininha (de uma Operadora)
 ├── Região       → agrupa vendedores; define quais loterias e cotações valem ali
 ├── Loteria      → o sorteio (ex: uma extração com horário)
 └── Modalidade   → o tipo de aposta (ex: milhar, centena) com suas cotações
```

## As tecnologias (stack)

| Tecnologia | Papel no projeto | Analogia |
|---|---|---|
| **SvelteKit 2** | Framework: rotas, servidor, carregamento de dados | O "esqueleto" e o "sistema nervoso" |
| **Svelte 5 (Runes)** | Biblioteca de componentes reativos (`$state`, `$derived`…) | Os "músculos" das telas |
| **TypeScript** | JavaScript com tipos | Um "corretor" que avisa erros antes de rodar |
| **Tailwind CSS v4** | Estilo por classes (`px-4`, `text-sm`…) | Roupas prontas por peça |
| **Flowbite Svelte** | Componentes visuais prontos (tabela, card) | Móveis pré-montados |
| **Lucide** | Ícones | — |
| **Chart.js** | Gráficos do dashboard (`/home`) | — |
| **Vite** | Ferramenta de desenvolvimento e build | O "motor" que roda o `npm run dev` |
| **adapter-node** | Faz o build virar um servidor Node.js | Como o projeto vai para produção |

## Os dois backends

O front **não tem banco de dados**. Tudo vem de APIs:

| Nome no projeto | Endereço | Para que é usado hoje |
|---|---|---|
| **Devel** | `https://admzdevel.bicbr.net:10802` | **Quase tudo**: login, listas, criar, editar, excluir, permissões |
| **PHP** | `https://admz.bicbr.net/php` | Legado: login paralelo (não crítico) e um modal antigo de permissões que não está mais em uso |

> Os dois são escritos em **PHP** (o erro do `Controller.php` mostrou isso). O nome "PHP" no
> projeto é só um apelido para o segundo endereço.

## A ideia central (guarde isto)

```
  NAVEGADOR                     SERVIDOR SVELTEKIT                 BACKEND (devel)
 (+page.svelte)                (+page.server.ts)                  (API PHP)
 ─────────────                 ─────────────────                  ──────────────
 mostra a tela   ◀── data ───  load() busca dados  ── GET ──▶    /Gerente/grid-list
 usuário salva   ── POST ──▶   action save()       ── PUT ──▶    /Gerente/15
```

**O navegador quase nunca fala direto com o backend.** Ele fala com o servidor do SvelteKit,
e o servidor fala com o backend levando os cookies de autenticação. Isso aparece em todo o
material: guarde esse desenho.

## Números do projeto (outubro/2026)

- **72 telas** no menu, em 8 grupos (Cadastros, Terminais, Empresa, Movimento, Financeiro,
  Conta Corrente, Relatórios, Administração)
- **14 telas do menu funcionando**, mais o dashboard (`/home`)
- **58 telas** ainda são só "Em desenvolvimento"
- **~16 componentes** reutilizáveis em `src/lib/components/`

Próximo: [02-ESTRUTURA-DE-PASTAS.md](02-ESTRUTURA-DE-PASTAS.md)
