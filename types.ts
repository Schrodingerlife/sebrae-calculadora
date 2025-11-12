export enum RegimeTributario {
  MEI = 'MEI',
  SimplesNacional = 'Simples Nacional',
  LucroPresumido = 'Lucro Presumido',
}

export interface Empresa {
  id: string;
  nome: string;
  regime: RegimeTributario;
  cnae: string;
  uf: string;
}

export interface Projecao {
  pmr: number; // Prazo Médio de Recebimento (dias)
  pmp: number; // Prazo Médio de Pagamento (dias)
  pme: number; // Prazo Médio de Estocagem (dias)
  receitaMensal: number;
  custoVariavelPercentual: number; // % sobre a receita
  custoFixoMensal: number;
  impostosPercentual: number; // % sobre a receita
}

export interface NCGResult {
  cr: number; // Contas a Receber
  est: number; // Estoques
  cp: number; // Contas a Pagar
  ncg: number; // Necessidade de Capital de Giro
  cicloFinanceiro: number; // em dias
}

export interface DREProjetado {
    receitaBruta: number;
    deducoes: number;
    receitaLiquida: number;
    custoVariavel: number;
    margemContribuicao: number;
    custoFixo: number;
    ebitda: number;
    lucroLiquido: number;
}


export enum SistemaAmortizacao {
  PRICE = 'PRICE',
  SAC = 'SAC',
}

export interface FinanciamentoInput {
  valor: number;
  taxaJurosAnual: number;
  prazoMeses: number;
  carenciaMeses: number;
  sistema: SistemaAmortizacao;
  iof: number;
  tarifas: number;
}

export interface Parcela {
  numero: number;
  prestacao: number;
  juros: number;
  amortizacao: number;
  saldoDevedor: number;
}

export interface FinanciamentoResult {
  parcelas: Parcela[];
  jurosTotais: number;
  custoEfetivoTotalAnual: number;
  valorTotalPago: number;
}

export interface MovimentoCaixa {
  id: string;
  data: string;
  descricao: string;
  categoria: string;
  valor: number;
  tipo: 'receita' | 'despesa';
  conciliado: boolean;
  centroDeCusto?: string;
}