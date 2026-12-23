# Checklist de Desenvolvimento — admzv4-front

> Marque com `[x]` conforme for concluindo. Prioridades: 🔴 crítico · 🟡 médio · 🔵 baixo

---

## 🔴 Segurança — fazer antes do deploy em produção

- [x ] Remover `NODE_TLS_REJECT_UNAUTHORIZED = '0'` de `src/lib/server/api.ts`
- [ ] Remover `NODE_TLS_REJECT_UNAUTHORIZED = '0'` de `src/lib/server/phpApi.ts`
- [ ] Remover `NODE_TLS_REJECT_UNAUTHORIZED = '0'` de `src/routes/login/+server.ts`
- [ ] Reverter `csrf: { checkOrigin: false }` para `true` em `svelte.config.js`

---

## 🟡 Limpeza — console.log/error de debug

- [ ] `src/routes/login/+server.ts` — remover 6 console.log (linhas 24, 25, 39, 79, 103, 110)
- [ ] `src/routes/(app)/administracao/usuarios/acesso/+server.ts` — ~10 linhas
- [ ] `src/routes/(app)/administracao/usuarios/permissoes/+server.ts` — ~8 linhas
- [ ] `src/lib/server/phpApi.ts` — linhas 77, 82, 117, 120
- [ ] `src/hooks.server.ts` — linha 39
- [ ] `src/lib/components/LogoutButton.svelte` — linha 20
- [ ] `src/routes/bff/regiao/cotacoes/+server.ts` — linha 53
- [ ] `src/routes/(app)/administracao/usuarios/+page.svelte` — linha 139

---

## 🔴 Dashboard `/home` — dados reais

- [ ] Criar `src/routes/(app)/home/+page.server.ts` com chamada real à API (aguardando endpoint do chefe)
- [ ] Substituir `stats` hardcoded pelo retorno da API
- [ ] Substituir dados dos gráficos (linha + pizza) pela API
- [ ] Substituir tabela de modalidades pela API

---

## 🔵 UX — Ícones da sidebar

- [ ] `src/lib/navItems.ts` — Conta Corrente: atribuir ícone individual a cada um dos 11 subitens (hoje todos usam `Landmark`)
- [ ] `src/lib/navItems.ts` — Relatórios: atribuir ícone individual a cada um dos 17 subitens (hoje todos usam `FileText`)

---

## Páginas a implementar

> Todas abaixo são stubs com tela "Em desenvolvimento".  
> Use o `GUIA-PAGINAS.md` para saber como criar cada uma.

### Empresa

- [ ] `/empresa/terminalvendedor` — associar terminal a vendedor
- [ ] `/empresa/recadosvendedor` — recados para vendedores
- [ ] `/empresa/comissaoloteria` — comissão por loteria
- [ ] `/empresa/comissaomodalidade` — comissão por modalidade
- [ ] `/empresa/cotadas` — cotadas

### Administração

- [ ] `/administracao/trocarsenha` — trocar senha do usuário logado
- [ ] `/administracao/parametros` — parâmetros do sistema
- [ ] `/administracao/centraldescarga` — central de descarga
- [ ] `/administracao/tiposlancamentos` — tipos de lançamentos
- [ ] `/administracao/formaspagamento` — formas de pagamento
- [ ] `/administracao/registroatividades` — log de atividades

### Movimento

- [ ] `/movimento/administracaodiaria`
- [ ] `/movimento/liberarcredito`
- [ ] `/movimento/movimentosintetico`
- [ ] `/movimento/avisos`
- [ ] `/movimento/descarga`
- [ ] `/movimento/apuracao`
- [ ] `/movimento/exportacaodedados`

### Financeiro

- [ ] `/financeiro/despesasfixas`
- [ ] `/financeiro/lancamentovendedor`
- [ ] `/financeiro/liberarcomissoes`
- [ ] `/financeiro/processarlancamentos`
- [ ] `/financeiro/saidasvendedor`
- [ ] `/financeiro/listagemdelancamentos`
- [ ] `/financeiro/acertodecobranca`
- [ ] `/financeiro/consultadeve`
- [ ] `/financeiro/resumodiario`
- [ ] `/financeiro/fluxocaixavendedor`
- [ ] `/financeiro/fluxocaixaperiodo`
- [ ] `/financeiro/folhacobranca`

### Conta Corrente

- [ ] `/conta-corrente/despesasfixasgerente`
- [ ] `/conta-corrente/despesasfixasbanca`
- [ ] `/conta-corrente/lancamentogerente`
- [ ] `/conta-corrente/saidasgerente`
- [ ] `/conta-corrente/debitogerente`
- [ ] `/conta-corrente/folhagerente`
- [ ] `/conta-corrente/resumogerente`
- [ ] `/conta-corrente/sobrelucrogerente`
- [ ] `/conta-corrente/lancamentosdiversos`
- [ ] `/conta-corrente/caixageral`
- [ ] `/conta-corrente/lancamentodescarga`

### Relatórios

- [ ] `/relatorios/pdvsemproducao`
- [ ] `/relatorios/premios`
- [ ] `/relatorios/nivelaposta`
- [ ] `/relatorios/listagemdevendedor`
- [ ] `/relatorios/listagemdecomissaoretida`
- [ ] `/relatorios/vendadiaria`
- [ ] `/relatorios/vendaporloteria`
- [ ] `/relatorios/analiticodevendas`
- [ ] `/relatorios/movimentovendedor`
- [ ] `/relatorios/acumuladodevendas`
- [ ] `/relatorios/folhinha`
- [ ] `/relatorios/folhacobrancavendas`
- [ ] `/relatorios/reportcomissoes`
- [ ] `/relatorios/relatoriodescarga`
- [ ] `/relatorios/relatoriodespesa`
- [ ] `/relatorios/ultimomovimento`
- [ ] `/relatorios/cancelados`
