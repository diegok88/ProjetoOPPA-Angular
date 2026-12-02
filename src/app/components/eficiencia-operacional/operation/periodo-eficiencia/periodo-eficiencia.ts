import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { EficienciaOperacionalService } from '../../anexos/eficiencia-operacional.service';
import { MESES_EFICIENCIA } from '../../anexos/eficiencia-operacional.model';

@Component({
  selector: 'app-periodo-eficiencia',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule, MatSelectModule],
  templateUrl: './periodo-eficiencia.html',
  styleUrl: './periodo-eficiencia.scss',
})
export class PeriodoEficiencia {
  private eficienciaService = inject(EficienciaOperacionalService);

  protected periodo = this.eficienciaService.periodoEficiencia;

  /**
   * Getter: o template itera com @for (mes of meses) — sem parênteses.
   * Lista fixa de 12 meses, não depende do período selecionado.
   */
  protected get meses(): { valor: number; nome: string }[] {
    return MESES_EFICIENCIA.map((nome, indice) => ({
      valor: indice + 1,
      nome,
    }));
  }

  /**
   * Computed: o template itera com @for (ano of anos()) — com parênteses.
   * Depende do ano selecionado, então precisa reagir à troca.
   */
  protected anos = computed<number[]>(() => {
    const atual = this.periodo().ano;
    return [atual - 2, atual - 1, atual, atual + 1];
  });

  protected get rotulo(): string {
    return this.periodo().rotulo;
  }

  /** (selectionChange) do select de mês */
  protected mudarMes(mes: number): void {
    const mesSeguro = Number(mes);
    if (!Number.isFinite(mesSeguro) || mesSeguro < 1 || mesSeguro > 12) return;

    this.eficienciaService.mudarPeriodo(mesSeguro, this.periodo().ano);
  }

  /** (selectionChange) do select de ano */
  protected mudarAno(ano: number): void {
    const anoSeguro = Number(ano);
    if (!Number.isFinite(anoSeguro) || anoSeguro <= 0) return;

    this.eficienciaService.mudarPeriodo(this.periodo().mes, anoSeguro);
  }

  protected anterior(): void {
    const { mes, ano } = this.periodo();
    this.eficienciaService.mudarPeriodo(mes === 1 ? 12 : mes - 1, mes === 1 ? ano - 1 : ano);
  }

  protected proximo(): void {
    const { mes, ano } = this.periodo();
    this.eficienciaService.mudarPeriodo(mes === 12 ? 1 : mes + 1, mes === 12 ? ano + 1 : ano);
  }
}
