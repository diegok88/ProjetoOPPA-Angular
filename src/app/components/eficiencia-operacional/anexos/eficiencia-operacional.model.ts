/* ==========================================================
 * PERÍODO
 * ========================================================== */

/** formato devolvido pela API no consolidado (sem mes/ano) */
export interface PeriodoConsolidado {
  inicio: string; // 'YYYY-MM-01'
  fim: string; //    'YYYY-MM-31'
  rotulo: string; // 'MM/YYYY'
}

/** período usado pelo service e pelo filtro — mes/ano obrigatórios */
export interface PeriodoEficiencia extends PeriodoConsolidado {
  mes: number;
  ano: number;
}

export const MESES_EFICIENCIA: readonly string[] = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export function criarPeriodo(mes: number, ano: number): PeriodoEficiencia {
  const mm = String(mes).padStart(2, '0');
  const ultimoDia = new Date(Date.UTC(ano, mes, 0)).getUTCDate();

  return {
    inicio: `${ano}-${mm}-01`,
    fim: `${ano}-${mm}-${String(ultimoDia).padStart(2, '0')}`,
    rotulo: `${mm}/${ano}`,
    mes,
    ano,
  };
}

export function periodoAtual(): PeriodoEficiencia {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(new Date());

  const ano = Number(partes.find((p) => p.type === 'year')?.value);
  const mes = Number(partes.find((p) => p.type === 'month')?.value);

  return criarPeriodo(mes, ano);
}

/* ==========================================================
 * REGISTRO BRUTO
 * ========================================================== */

export interface RegistroEficiencia {
  id: string;
  codigo: number;
  alocacaoId: string | null;
  operadorId: string;
  diaOperacional: string;
  turno: string;
  dataRegistro: string | Date;

  qtdOcorrencia: number;
  qtdFluxoOcorrencia: number;

  eficProduzindo: number;
  eficFalha: number;
  eficParada: number;

  eficConforme: number;
  eficFalta: number;
  eficAtraso: number;
  eficAntecipado: number;

  eficSuspensao: number;
  eficAdvertencia: number;
  eficOrientacao: number;

  eficRecusado: number;
  eficAceito: number;

  eficErroFalha: number;
  eficTempoFalha: number;
  eficTempoAtividade: number;

  eficOcorCausaOperRes: number;
  eficOcorCausaMantRes: number;
  eficOcorCausaQualRes: number;
  eficOcorOper: number;
  eficOcorSup: number;
  eficOcorMan: number;

  eficCompOper: number;
  eficTempEmp: number;
  eficTotal: number;

  statusDispFolg: boolean;
  status: boolean;

  operador?: {
    id: string;
    cracha: number | null;
    nome: string | null;
  } | null;
}

export type EficienciaOperacionalListagem = RegistroEficiencia;

/* ==========================================================
 * CONSOLIDADOS
 * ========================================================== */

export interface EficienciaConsolidada {
  operadorId: string;
  periodo: PeriodoConsolidado;

  qtdRegistros: number;
  qtdDias: number;
  qtdOcorrencia: number;
  qtdFluxoOcorrencia: number;

  eficConforme: number;
  eficFalta: number;
  eficAtraso: number;
  eficAntecipado: number;

  eficSuspensao: number;
  eficAdvertencia: number;
  eficOrientacao: number;

  eficRecusado: number;
  eficAceito: number;

  eficOcorCausaOperRes: number;
  eficOcorCausaMantRes: number;
  eficOcorCausaQualRes: number;
  eficOcorOper: number;
  eficOcorSup: number;
  eficOcorMan: number;

  eficErroFalha: number;
  eficAcertoFalha: number;

  eficTempoFalha: number;
  eficTempoAtividade: number;

  eficProduzindo: number;
  eficFalha: number;
  eficParada: number;

  eficProduzindoTotal: number;
  eficFalhaTotal: number;
  eficParadaTotal: number;

  eficCompOper: number;
  eficTempEmp: number;

  eficTotalSoma: number;
  eficTotalMedia: number;
}

export interface EficienciaGestorTotal extends EficienciaConsolidada {
  gestorId: string;
  qtdOperadores: number;
  qtdOperadoresComRegistro: number;
}

export interface EficienciaOperadorResumo {
  operadorId: string;
  nome: string | null;
  cracha: number | null;
  qtdRegistros: number;
  qtdDias: number;
  eficFalta: number;
  eficAtraso: number;
  eficTotalSoma: number;
  eficTotalMedia: number;
}

export interface ResumoOperadores {
  total: number;
  comRegistro: number;
}

/* ==========================================================
 * INDICADORES DERIVADOS
 * ========================================================== */

export interface IndicadoresEficiencia {
  /** base: eficProduzindoTotal + eficFalhaTotal + eficParadaTotal */
  eficienciaTotal: { produzindo: number; falha: number; parado: number };

  /** base: eficAceito + eficRecusado */
  remanejamento: { aceito: number; recusado: number };

  /** substitui assiduidade — base: eficConforme + eficFalta + eficAtraso + eficAntecipado */
  jornada: {
    conforme: number;
    falta: number;
    atraso: number;
    antecipado: number;
  };

  /** base: eficAcertoFalha + eficErroFalha */
  acertividade: { acerto: number; erro: number };

  /** quem solucionou a falha — base: eficOcorMan + eficOcorSup + eficOcorOper */
  solucionamento: {
    manutencao: number;
    supervisor: number;
    operador: number;
  };

  /** origem da falha — base: eficOcorCausaMantRes + OperRes + QualRes */
  causas: { manutencao: number; operacional: number; qualidade: number };

  /** participação de cada penalidade no total aplicado */
  penalidades: {
    advertencia: number;
    suspensao: number;
    orientacao: number;
  };

  experiencia: number;
  competencia: number;

  /* ------ contagens brutas (texto e centro do donut) ------ */
  advertencia: number;
  suspensao: number;
  orientacao: number;
  penalidadesTotal: number;

  conformes: number;
  faltas: number;
  atrasos: number;
  antecipados: number;
  registrosJornada: number;

  resolvidasManutencao: number;
  resolvidasSupervisor: number;
  resolvidasOperador: number;
  ocorrenciasSolucionadas: number;

  totalOcorrencias: number;
  tempoFalhaMedio: number;
  tempoAtividadeMedio: number;
}

export const INDICADORES_VAZIOS: IndicadoresEficiencia = {
  eficienciaTotal: { produzindo: 0, falha: 0, parado: 0 },
  remanejamento: { aceito: 0, recusado: 0 },
  jornada: { conforme: 0, falta: 0, atraso: 0, antecipado: 0 },
  acertividade: { acerto: 0, erro: 0 },
  solucionamento: { manutencao: 0, supervisor: 0, operador: 0 },
  causas: { manutencao: 0, operacional: 0, qualidade: 0 },
  penalidades: { advertencia: 0, suspensao: 0, orientacao: 0 },
  experiencia: 0,
  competencia: 0,
  advertencia: 0,
  suspensao: 0,
  orientacao: 0,
  penalidadesTotal: 0,
  conformes: 0,
  faltas: 0,
  atrasos: 0,
  antecipados: 0,
  registrosJornada: 0,
  resolvidasManutencao: 0,
  resolvidasSupervisor: 0,
  resolvidasOperador: 0,
  ocorrenciasSolucionadas: 0,
  totalOcorrencias: 0,
  tempoFalhaMedio: 0,
  tempoAtividadeMedio: 0,
};

function num(valor: unknown): number {
  const n = Number(valor);
  return Number.isFinite(n) ? n : 0;
}

/** percentuais que somam exatamente 100, com 2 casas */
function distribuir(partes: number[]): number[] {
  const soma = partes.reduce((acc, v) => acc + v, 0);
  if (soma <= 0) return partes.map(() => 0);

  const arredondados = partes.map((v) => Math.round((v / soma) * 10000) / 100);
  const total = arredondados.reduce((acc, v) => acc + v, 0);
  const diferenca = Math.round((100 - total) * 100) / 100;

  if (diferenca !== 0) {
    let maior = 0;
    arredondados.forEach((v, i) => {
      if (v > arredondados[maior]) maior = i;
    });
    arredondados[maior] = Math.round((arredondados[maior] + diferenca) * 100) / 100;
  }

  return arredondados;
}

export function derivarIndicadores(c: EficienciaConsolidada): IndicadoresEficiencia {
  const [produzindo, falha, parado] = distribuir([
    num(c.eficProduzindoTotal),
    num(c.eficFalhaTotal),
    num(c.eficParadaTotal),
  ]);

  /* 2. Remanejamento */
  const [aceito, recusado] = distribuir([num(c.eficAceito), num(c.eficRecusado)]);

  /* 3. Controle de jornada — quatro situações do registro */
  const conformes = num(c.eficConforme);
  const faltas = num(c.eficFalta);
  const atrasos = num(c.eficAtraso);
  const antecipados = num(c.eficAntecipado);
  const registrosJornada = conformes + faltas + atrasos + antecipados;

  const [jornadaConforme, jornadaFalta, jornadaAtraso, jornadaAntecipado] = distribuir([
    conformes,
    faltas,
    atrasos,
    antecipados,
  ]);

  /* 4. Acertividade na descrição da falha */
  const [acerto, erro] = distribuir([num(c.eficAcertoFalha), num(c.eficErroFalha)]);

  /* 5. Solucionamento — quem registrou a solução */
  const resolvidasManutencao = num(c.eficOcorMan);
  const resolvidasSupervisor = num(c.eficOcorSup);
  const resolvidasOperador = num(c.eficOcorOper);
  const ocorrenciasSolucionadas = resolvidasManutencao + resolvidasSupervisor + resolvidasOperador;

  const [solManutencao, solSupervisor, solOperador] = distribuir([
    resolvidasManutencao,
    resolvidasSupervisor,
    resolvidasOperador,
  ]);

  /* 6. Causas — origem da falha */
  const [manutencao, operacional, qualidade] = distribuir([
    num(c.eficOcorCausaMantRes),
    num(c.eficOcorCausaOperRes),
    num(c.eficOcorCausaQualRes),
  ]);

  /* 7. Penalidades — participação de cada tipo no total aplicado */
  const advertencia = num(c.eficAdvertencia);
  const suspensao = num(c.eficSuspensao);
  const orientacao = num(c.eficOrientacao);
  const penalidadesTotal = advertencia + suspensao + orientacao;

  const [penAdvertencia, penSuspensao, penOrientacao] = distribuir([
    advertencia,
    suspensao,
    orientacao,
  ]);

  return {
    eficienciaTotal: { produzindo, falha, parado },
    remanejamento: { aceito, recusado },
    jornada: {
      conforme: jornadaConforme,
      falta: jornadaFalta,
      atraso: jornadaAtraso,
      antecipado: jornadaAntecipado,
    },
    acertividade: { acerto, erro },
    solucionamento: {
      manutencao: solManutencao,
      supervisor: solSupervisor,
      operador: solOperador,
    },
    causas: { manutencao, operacional, qualidade },
    penalidades: {
      advertencia: penAdvertencia,
      suspensao: penSuspensao,
      orientacao: penOrientacao,
    },
    experiencia: num(c.eficTempEmp),
    competencia: num(c.eficCompOper),
    advertencia,
    suspensao,
    orientacao,
    penalidadesTotal,
    conformes,
    faltas,
    atrasos,
    antecipados,
    registrosJornada,
    resolvidasManutencao,
    resolvidasSupervisor,
    resolvidasOperador,
    ocorrenciasSolucionadas,
    totalOcorrencias: num(c.qtdOcorrencia),
    tempoFalhaMedio: num(c.eficTempoFalha),
    tempoAtividadeMedio: num(c.eficTempoAtividade),
  };
}
