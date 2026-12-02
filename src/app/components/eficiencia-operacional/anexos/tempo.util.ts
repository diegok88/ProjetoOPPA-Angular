export interface OpcoesHms {
  omitirHorasZero?: boolean;
  vazio?: string;
}

export function segundosParaHms(
  segundos: number | null | undefined,
  opcoes: OpcoesHms = {},
): string {
  const { omitirHorasZero = false, vazio = '--:--:--' } = opcoes;

  const total = Number(segundos);

  if (!Number.isFinite(total)) return vazio;

  const sinal = total < 0 ? '-' : '';
  const absoluto = Math.floor(Math.abs(total));

  const horas = Math.floor(absoluto / 3600);
  const minutos = Math.floor((absoluto % 3600) / 60);
  const segs = absoluto % 60;

  const dois = (n: number): string => String(n).padStart(2, '0');

  if (omitirHorasZero && horas === 0) {
    return `${sinal}${dois(minutos)}:${dois(segs)}`;
  }

  return `${sinal}${dois(horas)}:${dois(minutos)}:${dois(segs)}`;
}
