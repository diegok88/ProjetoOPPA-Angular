export const OperationMap = {
  INICIAL: 'inicial',
  CADASTRAR: 'cadastrar',
  FILTRAR: 'filtrar',
  SUB_LISTA: 'sub-lista',
  REGISTRO: 'registro',
  HISTORICO: 'historico',
} as const;

export type OperationType = (typeof OperationMap)[keyof typeof OperationMap];

export const RecordMap = {
  INFORMACAO: 'informacao',
  ATUALIZAR: 'atualizar',
  SITUACAO: 'situacao',
  STATUS: 'status',
  ATIVAR: 'ativar',
  INATIVAR: 'inativar',
  CANCELAR: 'cancelar',
  RETOMAR: 'retomar',
  ELIMINAR: 'eliminar',
  AUDITORIA: 'auditoria',
} as const;

export type RecordType = (typeof RecordMap)[keyof typeof RecordMap];
