import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { DonutEficiencia } from '../donut-eficiencia/donut-eficiencia';
import {
  derivarIndicadores,
  EficienciaConsolidada,
} from '../../anexos/eficiencia-operacional.model';

@Component({
  selector: 'app-painel-eficiencia',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DonutEficiencia, MatIconModule],
  templateUrl: './painel-eficiencia.html',
  styleUrl: './painel-eficiencia.scss',
})
export class PainelEficiencia {
  readonly consolidado = input.required<EficienciaConsolidada>();

  protected indicadores = computed(() => derivarIndicadores(this.consolidado())); 

  protected eficienciaTotalPct = computed<number>(() => {
    const bruto = Number(this.consolidado().eficTotalMedia);
    if (!Number.isFinite(bruto)) return 0;

    const valor = Math.abs(bruto) <= 2 ? bruto * 100 : bruto;
    return Math.min(100, Math.max(0, Math.round(valor * 100) / 100));
  });

  protected eficienciaTotalTexto = computed<string>(
    () =>
      `${new Intl.NumberFormat('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(this.eficienciaTotalPct())}%`,
  );

  protected totalRemanejamento = computed(
    () => this.consolidado().eficAceito + this.consolidado().eficRecusado,
  );

  protected minutos = (valor: number): string =>
    `${new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }).format(Number.isFinite(valor) ? valor : 0)} min`;

  /** competência 0–10 convertida para 5 estrelas */
  protected estrelas = computed(() => {
    const nota = Math.min(5, Math.max(0, this.indicadores().competencia / 2));

    return Array.from({ length: 5 }, (_, indice) => {
      const posicao = indice + 1;
      if (nota >= posicao) return 'cheia';
      if (nota > posicao - 1) return 'metade';
      return 'vazia';
    });
  });
}
