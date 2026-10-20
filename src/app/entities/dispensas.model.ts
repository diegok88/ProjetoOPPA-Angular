export interface DispensaModel {
  id?: string;
  codigo?: number;
  colaboradorId: string;
  colaborador?: { nome: string; cracha: string } | null;
  gestorId: string;
  gestor?: { nome: string; cracha: string } | null;
  tipoDispensa: TipoDispensaType;
  situacaoDispensa: SituacaoDispensaType; 
  dataInicial: Date;
  dataFinal: Date;
  status?: boolean;
}

export interface DispensaForm {
  colaboradorId: string;
  tipoDispensa: TipoDispensaType | '';
  dataInicial: string;
  dataFinal: string;
}

export interface AlertaDispensaModel { 
  penalidade: number;
  dispensa: number;
}

export const TipoDispensa = {
  BANCO_DE_HORAS: { valor: 'BANCO_DE_HORAS', label: 'BANCO DE HORAS' },
  FERIAS: { valor: 'FERIAS', label: 'FÉRIAS' },
  ATESTADO: { valor: 'ATESTADO', label: 'ATESTADO' },
} as const;

export type TipoDispensaType = (typeof TipoDispensa)[keyof typeof TipoDispensa]['valor']; 

export const SituacaoDispensa = {
  PENDENTE: { valor: 'PENDENTE', label: 'PENDENTE' },
  CANCELADA: { valor: 'CANCELADA', label: 'CANCELADA' },
  EXECUCAO: { valor: 'EXECUCAO', label: 'EXECUÇÃO' },
  FINALIZADA: { valor: 'FINALIZADA', label: 'FINALIZADA' },
} as const;

export type SituacaoDispensaType =
  (typeof SituacaoDispensa)[keyof typeof SituacaoDispensa]['valor'];

export const FiltroDispensa = {
  TOTAIS: { valor: 'TOTAIS', label: 'TOTAIS' },
  BANCO_DE_HORAS: { valor: 'BANCO_DE_HORAS', label: 'BANCO DE HORAS' },
  FERIAS: { valor: 'FERIAS', label: 'FÉRIAS' },
  ATESTADO: { valor: 'ATESTADO', label: 'ATESTADO' },
  PENDENTE: { valor: 'PENDENTE', label: 'PENDENTE' },
  CANCELADA: { valor: 'CANCELADA', label: 'CANCELADA' },
  EXECUCAO: { valor: 'EXECUCAO', label: 'EXECUÇÃO' },
  FINALIZADA: { valor: 'FINALIZADA', label: 'FINALIZADA' },
} as const;

export type FiltroDispensaType = (typeof FiltroDispensa)[keyof typeof FiltroDispensa]['valor'];

export const CamposDispensas: (keyof DispensaForm)[] = ['tipoDispensa', 'dataInicial', 'dataFinal'];

export const CamposDispensasNumeros: (keyof DispensaForm)[] = [];

export const CamposDispensasLetras: (keyof DispensaForm)[] = [];

export const CamposDispensasData: (keyof DispensaForm)[] = ['dataInicial', 'dataFinal'];

export const CamposDispensasLivres: (keyof DispensaForm)[] = [];

export const DispensaMap = {
  ID: 'id',
  COLABORADOR_ID: 'colaboradorId',
  COLABORADOR: 'colaborador',
  GESTOR_ID: 'gestorId',
  GESTOR: 'gestor',
  TIPO_DISPENSA: 'tipoDispensa',
  SITUACAO_DISPENSA: 'situacaoDispensa',
  DATA_INICIAL: 'dataInicial',
  DATA_FINAL: 'dataFinal',
  STATUS: 'status',
} as const;

export type DispensaType = (typeof DispensaMap)[keyof typeof DispensaMap];

export const INICIALIZAR_DISPENSAS_ENTITY = (): DispensaModel => ({
  id: '',
  colaboradorId: '',
  colaborador: undefined,
  gestorId: '',
  gestor: undefined,
  tipoDispensa: '' as TipoDispensaType,
  situacaoDispensa: '' as SituacaoDispensaType,
  dataInicial: undefined as unknown as Date,
  dataFinal: undefined as unknown as Date,
  status: undefined,
});

export const INICIALIZAR_DISPENSAS_FORMS = (): DispensaForm => ({
  colaboradorId: '',
  tipoDispensa: '',
  dataInicial: '',
  dataFinal: '',
});

export type ErrorDispensaType =
  // Tipo Dispensa
  | 'emptyTipoDispensa'
  | 'equalTipoDispensa'
  // Data Inicial
  | 'emptyDataInicial'
  | 'equalDataInicial'
  | 'invalidDateDataInicial'
  // Data Final
  | 'emptyDataFinal'
  | 'equalDataFinal'
  | 'invalidDateDataFinal'
  | 'minorDateDataFinal'
  | null;

export function getErrorDispensaMessage(error: ErrorDispensaType): string {
  switch (error) {
    // ─── Tipo Dispensa ───
    case 'emptyTipoDispensa':
      return 'O Tipo de Dispensa é obrigatório.';
    case 'equalTipoDispensa':
      return 'O Tipo de Dispensa informado é igual ao anterior!';
    // ─── Data Inicial ───
    case 'emptyDataInicial':
      return 'A Data Inicial é obrigatória.';
    case 'invalidDateDataInicial':
      return 'A Data Inicial informada é inválida.';
    case 'equalDataInicial':
      return 'A Data Inicial informada é igual à anterior!';
    // ─── Data Final ───
    case 'emptyDataFinal':
      return 'A Data Final é obrigatória.';
    case 'invalidDateDataFinal':
      return 'A Data Final informada é inválida.';
    case 'equalDataFinal':
      return 'A Data Final informada é igual à anterior!';
    case 'minorDateDataFinal':
      return 'A Data Final deve ser maior que a Data Inicial!';
    default:
      return '';
  }
}
