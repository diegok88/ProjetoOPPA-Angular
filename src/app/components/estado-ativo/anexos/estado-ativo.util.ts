export type EstadoVisual = 'produzindo' | 'parado' | 'falha' | 'sem-estado';

const MAPA: Record<string, EstadoVisual> = {
  PRODUZINDO: 'produzindo',
  PARADA: 'parado',
  FALHA: 'falha',
};

export function classeEstado(tipoEstado?: string | null): EstadoVisual {
  if (!tipoEstado) return 'sem-estado';
  return MAPA[tipoEstado.toUpperCase()] ?? 'sem-estado';
}

const ROTULOS: Record<string, string> = {
  PRODUZINDO: 'Produzindo',
  PARADA: 'Parado',
  FALHA: 'Falha',
};

export function rotuloEstado(tipoEstado?: string | null): string {
  if (!tipoEstado) return 'Sem estado';
  const chave = tipoEstado.toUpperCase();
  return ROTULOS[chave] ?? tipoEstado;
}

/** ordem de gravidade: falha → parada → produzindo → sem estado */
export function pesoEstado(tipoEstado?: string | null): number {
  switch (classeEstado(tipoEstado)) {
    case 'falha':
      return 0;
    case 'parado':
      return 1;
    case 'produzindo':
      return 2;
    default:
      return 3;
  }
}

export function formatarDuracao(segundos: number | null | undefined): string {
  const total = Number(segundos);
  if (!Number.isFinite(total) || total < 0) return '00:00:00';

  const abs = Math.floor(total);
  const h = Math.floor(abs / 3600);
  const m = Math.floor((abs % 3600) / 60);
  const s = abs % 60;
  const dois = (n: number): string => String(n).padStart(2, '0');

  return `${dois(h)}:${dois(m)}:${dois(s)}`;
}

export function formatarDuracaoCurta(segundos: number | null | undefined): string {
  const total = Number(segundos);
  if (!Number.isFinite(total) || total <= 0) return '0min';

  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);

  if (h > 0) return m > 0 ? `${h}h ${m}min` : `${h}h`;
  if (m > 0) return `${m}min`;
  return `${Math.floor(total)}s`;
}

export function formatarDataHora(data: string | Date | null | undefined): string {
  if (!data) return '--';
  const d = new Date(data);
  return isNaN(d.getTime()) ? '--' : d.toLocaleString('pt-BR');
}

export function formatarHora(data: string | Date | null | undefined): string {
  if (!data) return '--';
  const d = new Date(data);
  return isNaN(d.getTime())
    ? '--'
    : d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function formatarNumero(valor: number | null | undefined): string {
  const n = Number(valor);
  if (!Number.isFinite(n)) return '0';
  return n.toLocaleString('pt-BR');
}
