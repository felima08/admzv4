import Phone      from 'lucide-svelte/icons/phone';
import Server      from 'lucide-svelte/icons/server';
import Code2       from 'lucide-svelte/icons/code-2';
import Settings    from 'lucide-svelte/icons/settings';
import Globe       from 'lucide-svelte/icons/globe';
import Building   from 'lucide-svelte/icons/building';
import Briefcase  from 'lucide-svelte/icons/briefcase';
import Disc       from 'lucide-svelte/icons/disc';
import Grid3X3    from 'lucide-svelte/icons/grid-3x3';
import Users from 'lucide-svelte/icons/users';
import CircleDollarSign from 'lucide-svelte/icons/circle-dollar-sign';
import User from 'lucide-svelte/icons/user';
import Percent from 'lucide-svelte/icons/percent';
import MonitorSmartphone from 'lucide-svelte/icons/monitor-smartphone';
import Mail from 'lucide-svelte/icons/mail';
import Ban from 'lucide-svelte/icons/ban';
import UserRoundCheck  from 'lucide-svelte/icons/user-round-check';
import ArrowUpFromLine from 'lucide-svelte/icons/arrow-up-from-line';
import ArrowUpDown from 'lucide-svelte/icons/arrow-up-down';
import  Bell  from 'lucide-svelte/icons/bell';
import ShieldCheck from 'lucide-svelte/icons/shield-check'
import Download from 'lucide-svelte/icons/download';
import Pin           from 'lucide-svelte/icons/pin';
import DollarSign    from 'lucide-svelte/icons/dollar-sign';
import RefreshCw     from 'lucide-svelte/icons/refresh-cw';
import TrendingDown  from 'lucide-svelte/icons/trending-down';
import Receipt       from 'lucide-svelte/icons/receipt';
import HandCoins     from 'lucide-svelte/icons/hand-coins';
import FileSearch2   from 'lucide-svelte/icons/file-search-2';
import ClipboardList from 'lucide-svelte/icons/clipboard-list';
import Wallet        from 'lucide-svelte/icons/wallet';
import FileText      from 'lucide-svelte/icons/file-text';
import Landmark from 'lucide-svelte/icons/landmark';
import Upload from 'lucide-svelte/icons/upload';
import Banknote from 'lucide-svelte/icons/banknote';
import RectangleEllipsis from 'lucide-svelte/icons/rectangle-ellipsis';
import History from "lucide-svelte/icons/history";
import CardSim from 'lucide-svelte/icons/card-sim';
import MapPinned from "lucide-svelte/icons/map-pinned"


export type SubItem = { label: string; acesso_id: number; path: string; icon?: any };
export type NavGroup = { label: string; acesso_id: number; subItems: SubItem[] };

export const navGroups: NavGroup[] = [
  {
    label: 'Cadastros',
    acesso_id: 1000,
    subItems: [
      { label: 'Hosts',      acesso_id: 1030, path: '/cadastros/hosts',      icon: Server },
      { label: 'Loterias',   acesso_id: 1050, path: '/cadastros/loterias',   icon: Settings },
      { label: 'Modalidade', acesso_id: 1040, path: '/cadastros/modalidade', icon: Code2 },
      { label: 'Operadora',  acesso_id: 1010, path: '/cadastros/operadoras', icon: Phone },
      { label: 'Região',     acesso_id: 1060, path: '/cadastros/regiao',     icon: MapPinned },
      { label: 'SIM Cards',  acesso_id: 1020, path: '/cadastros/simcard',    icon: CardSim }
    ]
  },
  {
    label: 'Terminais',
    acesso_id: 2000,
    subItems: [
      { label: 'Fabricantes',  acesso_id: 2010, path: '/terminais/fabricantes', icon: Building },
      { label: 'Modelos',      acesso_id: 2020, path: '/terminais/modelos' ,   icon: Briefcase },
      { label: 'Software',     acesso_id: 2030, path: '/terminais/software', icon: Disc },  
      { label: 'Equipamentos', acesso_id: 2040, path: '/terminais/equipamentos', icon: Grid3X3 },
    ]
  },
  {
    label: 'Empresa',
    acesso_id: 3000,
    subItems: [
      { label: 'Gerente',               acesso_id: 3010, path: '/empresa/gerente', icon: Users },
      { label: 'Cobrador',              acesso_id: 3020, path: '/empresa/cobrador', icon:CircleDollarSign},
      { label: 'Vendedor',              acesso_id: 3030, path: '/empresa/vendedor', icon: User },
      { label: 'Comissão por Loteria',    acesso_id: 3035, path: '/empresa/comissaoloteria', icon: Percent },
      { label: 'Comissão por Modalidade', acesso_id: 3036, path: '/empresa/comissaomodalidade',icon: Percent },
      { label: 'Terminal → Vendedor',     acesso_id: 3040, path: '/empresa/terminalvendedor',icon: MonitorSmartphone },
      { label: 'Recados Vendedor',        acesso_id: 3080, path: '/empresa/recadosvendedor', icon: Mail },
      { label: 'Cotadas',                 acesso_id: 3090, path: '/empresa/cotadas',icon: Ban }
    ]
  },
  {
    label: 'Movimento',
    acesso_id: 4000,
    subItems: [
      { label: 'Administração Diária', acesso_id: 4010, path: '/movimento/administracaodiaria', icon: UserRoundCheck },
      { label: 'Liberar Crédito',      acesso_id: 4012, path: '/movimento/liberarcredito', icon: ArrowUpFromLine },
      { label: 'Movimento Sintético',  acesso_id: 4020, path: '/movimento/movimentosintetico', icon: ArrowUpDown },
      { label: 'Avisos',               acesso_id: 4030, path: '/movimento/avisos', icon: Bell },
      { label: 'Descarga',             acesso_id: 4040, path: '/movimento/descarga', icon: ArrowUpDown },
      { label: 'Apuração',             acesso_id: 4060, path: '/movimento/apuracao', icon: ShieldCheck },
      { label: 'Exportação de Dados',  acesso_id: 4080, path: '/movimento/exportacaodedados', icon: Download },
    ]
  },
  {
    label: 'Financeiro',
    acesso_id: 5000,
    subItems: [
      { label: 'Despesas Fixas',           acesso_id: 5010, path: '/financeiro/despesasfixas', icon: Pin },
      { label: 'Lançamento - Vendedor',    acesso_id: 5020, path: '/financeiro/lancamentovendedor', icon: DollarSign },
      { label: 'Liberar Comissões',        acesso_id: 5030, path: '/financeiro/liberarcomissoes', icon: ArrowUpFromLine },
      { label: 'Processar Lançamentos',    acesso_id: 5040, path: '/financeiro/processarlancamentos', icon: RefreshCw },
      { label: 'Saída Vendedor',           acesso_id: 5050, path: '/financeiro/saidasvendedor', icon: TrendingDown },
      { label: 'Listagem de Lançamentos',  acesso_id: 5060, path: '/financeiro/listagemdelancamentos', icon: Receipt },
      { label: 'Acerto de Cobrança',       acesso_id: 5068, path: '/financeiro/acertodecobranca',      icon: HandCoins },
      { label: 'Consulta Deve',            acesso_id: 5080, path: '/financeiro/consultadeve',           icon: FileSearch2 }, 
      { label: 'Resumo Diário',            acesso_id: 5090, path: '/financeiro/resumodiario',           icon: ClipboardList },
      { label: 'Fluxo Caixa - Vendedor',   acesso_id: 5100, path: '/financeiro/fluxocaixavendedor',    icon: User },
      { label: 'Fluxo Caixa - Período',    acesso_id: 5110, path: '/financeiro/fluxocaixaperiodo',     icon: Wallet },
      { label: 'Folha Cobrança',           acesso_id: 5120, path: '/financeiro/folhacobranca',         icon: FileText }
    ]
  },
  {
    label: 'Conta Corrente',
    acesso_id: 6000,
    subItems: [
      { label: 'Despesas Fixas - Gerente', acesso_id: 6001, path: '/conta-corrente/despesasfixasgerente', icon: Landmark },

      { label: 'Despesas Fixas - Banca',   acesso_id: 6002, path: '/conta-corrente/despesasfixasbanca', icon: Landmark  },

      { label: 'Lançamento - Gerente',     acesso_id: 6010, path: '/conta-corrente/lancamentogerente', icon: Landmark  },

      { label: 'Saída Gerente',            acesso_id: 6020, path: '/conta-corrente/saidasgerente', icon: Landmark  },

      { label: 'Débito Gerente',           acesso_id: 6030, path: '/conta-corrente/debitogerente', icon: Landmark  },

      { label: 'Folha Gerente',            acesso_id: 6035, path: '/conta-corrente/folhagerente', icon: Landmark  },

      { label: 'Resumo Gerente',           acesso_id: 6040, path: '/conta-corrente/resumogerente', icon: Landmark  },

      { label: 'Sobre Lucro',              acesso_id: 6050, path: '/conta-corrente/sobrelucrogerente', icon: Landmark  },

      { label: 'Lançamentos Diversos',     acesso_id: 6052, path: '/conta-corrente/lancamentosdiversos', icon: Landmark  },

      { label: 'Caixa Geral',              acesso_id: 6060, path: '/conta-corrente/caixageral', icon: Landmark  },

      { label: 'Lançamento Descarga',      acesso_id: 6070, path: '/conta-corrente/lancamentodescarga', icon: Landmark  }
    ]
  },
  {
    label: 'Relatórios',
    acesso_id: 8000,
    subItems: [
      { label: 'PDV sem Produção',          acesso_id: 8010, path: '/relatorios/pdvsemproducao', icon: FileText },
      { label: 'Prêmios',                   acesso_id: 8020, path: '/relatorios/premios', icon: FileText },
      { label: 'Nível de Apostas',          acesso_id: 8030, path: '/relatorios/nivelaposta', icon: FileText },
      { label: 'Listagem de Vendedores',    acesso_id: 8040, path: '/relatorios/listagemdevendedor', icon: FileText },
      { label: 'Listagem Comissão Retida',  acesso_id: 8042, path: '/relatorios/listagemdecomissaoretida', icon: FileText  },
      { label: 'Venda Diária',              acesso_id: 8050, path: '/relatorios/vendadiaria', icon: FileText },
      { label: 'Venda por Loteria',         acesso_id: 8060, path: '/relatorios/vendaporloteria', icon: FileText },
      { label: 'Analítico de Vendas',       acesso_id: 8070, path: '/relatorios/analiticodevendas', icon: FileText },
      { label: 'Movimento Vendedor',        acesso_id: 8080, path: '/relatorios/movimentovendedor', icon: FileText },
      { label: 'Acumulado de Vendas',       acesso_id: 8090, path: '/relatorios/acumuladodevendas', icon: FileText },
      { label: 'Folhinha',                  acesso_id: 8100, path: '/relatorios/folhinha', icon: FileText },
      { label: 'Folha Cobrança s/ Vendas',  acesso_id: 8110, path: '/relatorios/folhacobrancavendas', icon: FileText },
      { label: 'Comissões',                 acesso_id: 8200, path: '/relatorios/reportcomissoes', icon: FileText },
      { label: 'Relatório Descarga',        acesso_id: 8210, path: '/relatorios/relatoriodescarga', icon: FileText },
      { label: 'Relatório Despesa',         acesso_id: 8220, path: '/relatorios/relatoriodespesa', icon: FileText },
      { label: 'Último Movimento',          acesso_id: 8230, path: '/relatorios/ultimomovimento', icon: FileText },
      { label: 'Ranking Cancelados',        acesso_id: 8240, path: '/relatorios/cancelados', icon: FileText }
    ]
  },
  {
    label: 'Administração',
    acesso_id: 9000,
    subItems: [
      { label: 'Parâmetros',             acesso_id: 9010, path: '/administracao/parametros', icon:Settings },
      { label: 'Central de Descarga',    acesso_id: 9015, path: '/administracao/centraldescarga', icon: Download },
      { label: 'Tipos de Lançamentos',   acesso_id: 9020, path: '/administracao/tiposlancamentos', icon: Upload },
      { label: 'Formas de Pagamento',    acesso_id: 9030, path: '/administracao/formaspagamento', icon:Banknote },
      { label: 'Usuários',               acesso_id: 9040, path: '/administracao/usuarios', icon: User  },
      { label: 'Trocar Senha',           acesso_id: 9060, path: '/administracao/trocarsenha', icon: RectangleEllipsis },
      { label: 'Registro de Atividades', acesso_id: 9070, path: '/administracao/registroatividades', icon: History }
    ]
  }
];
