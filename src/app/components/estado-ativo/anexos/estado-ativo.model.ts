export type TipoEstadoAtivo = 'PRODUZINDO' | 'PARADA' | 'FALHA';

export interface TagAtivoListagemModel {
  id: string;
  codigo: number;
  descricao: string;
  ativo: {
    id: string;
    descricao: string;
    modelo: string | null;
    setorId: string;
  } | null;
}

export interface ColaboradorResumo {
  id: string;
  cracha: string;
  nome: string;
}

export interface AlocacaoOperacionalResumo {
  operador?: ColaboradorResumo | null;
  gestor?: ColaboradorResumo | null;
}

export interface EstadoAtivoListagemModel {
  id: string;
  codigo: number;
  alocacaoId: string;
  tagAtivoId: string;
  tipoEstado: TipoEstadoAtivo | string;
  dataInicial: string | Date;
  dataFinal: string | Date | null;
  duracao: number | null;
  status: boolean;
  tagAtivo?: TagAtivoListagemModel | null;
  alocacaoOperacional?: AlocacaoOperacionalResumo | null;
}

export interface SetorCompetenciaModel {
  setorId: string;
  codigo: number;
  descricao: string;
  turno: string;
  totalAtivos: number;
  produzindo: number;
  parado: number;
  falha: number;
}

export interface ResumoSetor {
  total: number;
  produzindo: number;
  parado: number;
  falha: number;
}

export interface ResumoSetorPayload extends ResumoSetor {
  setorId: string;
}

export interface ContadorTempo {
  total: number;
  produzindo: number;
  parado: number;
  falha: number;
}

export interface CronometroTick {
  ativo: string;
  id: string;
  tipoEstado: string;
  tempo: number;
  setorId: string | null;
}

export interface EstadoTrocado {
  ativo: string;
  anterior: EstadoAtivoListagemModel | null;
  atual: EstadoAtivoListagemModel;
  setorId: string | null;
}

export interface AtivoIdentificado {
  ativo: string | null;
}

export interface ErroSocket {
  errorCode?: string;
  message?: string;
}

export interface RespostaEntrarSetor {
  ok: boolean;
  setorId?: string;
  lista?: EstadoAtivoListagemModel[];
  resumo?: ResumoSetor;
}

export interface SetorPayload {
  setorId: string;
}

export interface SetorContadorPayload extends ContadorTempo {
  setorId: string;
}
