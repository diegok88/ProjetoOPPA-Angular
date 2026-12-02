import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-donut-eficiencia',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './donut-eficiencia.html',
  styleUrl: './donut-eficiencia.scss',
})
export class DonutEficiencia {
  readonly valor = input<number>(0);
  readonly cor = input<string>('var(--color-positive)');
  readonly legenda = input<string>('');
  readonly tamanho = input<number>(92);
  readonly textoCentral = input<string | null>(null);

  protected percentual = computed(() => {
    const bruto = this.valor();
    if (!Number.isFinite(bruto)) return 0;
    return Math.min(100, Math.max(0, Math.round(bruto * 10) / 10));
  });

  protected exibicao = computed(() => {
    const custom = this.textoCentral();
    return custom !== null ? custom : `${this.percentual()}%`;
  });
}
