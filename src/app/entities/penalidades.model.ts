export interface PenalidadeModel {
  id?: string;
  codigo?: number;
  colaboradorId: string;
  colaborador?: { nome: string; cracha: string } | null;
  gestorId: string;
  gestor?: { nome: string; cracha: string } | null;
  tipoPenalidade: TipoPenalidadeType;
  dataInicial: Date;
  dataFinal: Date;
  justificativa?: string | null;
  situacaoPenalidade: SituacaoPenalidadeType;
  status?: boolean;
}

export interface PenalidadeForm {
  colaboradorId: string;
  tipoPenalidade: TipoPenalidadeType | '';
  dataInicial: string;
  dataFinal: string;
  justificativa: string;
}

export interface AlertaPenalidadeModel {
  penalidade: number;
  dispensa: number;
}

export const TipoPenalidade = {
  ORIENTACAO: { valor: 'ORIENTACAO', label: 'ORIENTAÇÃO' },
  ADVERTENCIA: { valor: 'ADVERTENCIA', label: 'ADVERTÊNCIA' },
  SUSPENSAO: { valor: 'SUSPENSAO', label: 'SUSPENSÃO' },
} as const;

export type TipoPenalidadeType = (typeof TipoPenalidade)[keyof typeof TipoPenalidade]['valor'];

export const SituacaoPenalidade = {
  PENDENTE: { valor: 'PENDENTE', label: 'PENDENTE' },
  CANCELADA: { valor: 'CANCELADA', label: 'CANCELADA' },
  EXECUCAO: { valor: 'EXECUCAO', label: 'EXECUÇÃO' },
  FINALIZADA: { valor: 'FINALIZADA', label: 'FINALIZADA' },
} as const;

export type SituacaoPenalidadeType =
  (typeof SituacaoPenalidade)[keyof typeof SituacaoPenalidade]['valor'];

export const FiltroPenalidade = {
  TOTAIS: { valor: 'TOTAIS', label: 'TOTAIS' },
  ORIENTACAO: { valor: 'ORIENTACAO', label: 'ORIENTAÇÃO' },
  ADVERTENCIA: { valor: 'ADVERTENCIA', label: 'ADVERTÊNCIA' },
  SUSPENSAO: { valor: 'SUSPENSAO', label: 'SUSPENSÃO' },
  PENDENTE: { valor: 'PENDENTE', label: 'PENDENTE' },
  CANCELADA: { valor: 'CANCELADA', label: 'CANCELADA' },
  EXECUCAO: { valor: 'EXECUCAO', label: 'EXECUÇÃO' },
  FINALIZADA: { valor: 'FINALIZADA', label: 'FINALIZADA' },
} as const;

export type FiltroPenalidadeType =
  (typeof FiltroPenalidade)[keyof typeof FiltroPenalidade]['valor'];

export const CamposPenalidades: (keyof PenalidadeForm)[] = [
  'tipoPenalidade',
  'dataInicial',
  'dataFinal',
  'justificativa',
];

export const CamposPenalidadesNumeros: (keyof PenalidadeForm)[] = [];

export const CamposPenalidadesLetras: (keyof PenalidadeForm)[] = [];

export const CamposPenalidadesData: (keyof PenalidadeForm)[] = ['dataInicial', 'dataFinal'];

export const CamposPenalidadesLivres: (keyof PenalidadeForm)[] = ['justificativa'];

export const PenalidadeMap = {
  ID: 'id',
  COLABORADOR_ID: 'colaboradorId',
  COLABORADOR: 'colaborador',
  GESTOR_ID: 'gestorId',
  GESTOR: 'gestor',
  TIPO_PENALIDADE: 'tipoPenalidade',
  DATA_INICIAL: 'dataInicial',
  DATA_FINAL: 'dataFinal',
  JUSTIFICATIVA: 'justificativa',
  STATUS: 'status',
} as const;

export type PenalidadeType = (typeof PenalidadeMap)[keyof typeof PenalidadeMap];

export const INICIALIZAR_PENALIDADES_ENTITY = (): PenalidadeModel => ({
  id: '',
  colaboradorId: '',
  colaborador: undefined,
  gestorId: '',
  gestor: undefined,
  tipoPenalidade: '' as TipoPenalidadeType,
  dataInicial: undefined as unknown as Date,
  dataFinal: undefined as unknown as Date,
  justificativa: '',
  situacaoPenalidade: '' as SituacaoPenalidadeType,
  status: undefined,
});

export const INICIALIZAR_PENALIDADES_FORMS = (): PenalidadeForm => ({
  colaboradorId: '',
  tipoPenalidade: '',
  dataInicial: '',
  dataFinal: '',
  justificativa: '',
});

export type ErrorPenalidadeType =
  // Tipo Penalidade
  | 'emptyTipoPenalidade'
  | 'equalTipoPenalidade'
  // Data Inicial
  | 'emptyDataInicial'
  | 'equalDataInicial'
  | 'invalidDateDataInicial'
  // Data Final
  | 'emptyDataFinal'
  | 'equalDataFinal'
  | 'invalidDateDataFinal'
  | 'minorDateDataFinal'
  // Justificativa
  | 'emptyJustificativa'
  | 'equalJustificativa'
  | 'invalidCharJustificativa'
  | null;

export function getErrorPenalidadeMessage(error: ErrorPenalidadeType): string {
  switch (error) {
    // ─── Tipo Penalidade ───
    case 'emptyTipoPenalidade':
      return 'O Tipo de Penalidade é obrigatório.';
    case 'equalTipoPenalidade':
      return 'O Tipo de Penalidade informado é igual ao anterior!';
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
      return 'A Data Final deve se maior que a Data Inicial!';
    // ─── Justificativa ───
    case 'emptyJustificativa':
      return 'A Justificativa é obrigatória.';
    case 'equalJustificativa':
      return 'A Justificativa informada é igual à anterior!';
    case 'invalidCharJustificativa':
      return 'A Justificativa não aceita caracteres especiais.';
    default:
      return '';
  }
}
