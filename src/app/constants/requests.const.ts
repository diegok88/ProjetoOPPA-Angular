import { environment } from './environment.const';

const API = environment.apiUrl.replace(/\/+$/, '');
const endpoint = (path: string): string => `${API}/${path}`;

export const RequestHttp = {
  auth: endpoint('auth'),
  usuario: endpoint('usuario'),
  alocacao_operacional: endpoint('alocacao'),
  dispensas: endpoint('dispensas'),
  penalidades: endpoint('penalidades'),
  perfil: endpoint('perfil'),
  empresa: endpoint('empresa'),
  setor: endpoint('setores'),
  gestor: endpoint('gestor'),
  competencia_setorial: endpoint('competencia-setorial'),
  competencia_operacional: endpoint('competencia-operacional'),
  falhas: endpoint('falhas'),
  solucoes: endpoint('solucoes'),
  ativos: endpoint('ativo'),
  tag_ativo: endpoint('tag-ativo'),
  auditoria: endpoint('auditoria'),
  gerador_escala: endpoint('gerador-escala'),
  eficiencia_operacional: endpoint('eficiencia-operacional'),
  estado_ativo: endpoint('estado-ativo'),
} as const;
