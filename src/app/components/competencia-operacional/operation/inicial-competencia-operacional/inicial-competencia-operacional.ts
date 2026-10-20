import { Component, input, output } from '@angular/core';
import { Contador } from '../../../../interfaces/counter.interface';
import { MatIcon } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import {
  FiltroCompetenciaOperacional,
  FiltroCompetenciaOperacionalType,
} from '../../../../entities/competencia-operacional.model';

@Component({
  selector: 'app-inicial-competencia-operacional',
  imports: [MatButtonModule, MatCardModule, MatIcon],
  templateUrl: './inicial-competencia-operacional.html',
  styles: ``,
})
export class InicialCompetenciaOperacional {
  public contador = input<Contador | null>(null);

  public tipoFiltro = output<FiltroCompetenciaOperacionalType>();
  public abrirFiltro = output();

  protected filtroCompetenciaOperacional = FiltroCompetenciaOperacional;

  protected onFiltrarOperacao(filtro: FiltroCompetenciaOperacionalType): void {
    this.tipoFiltro.emit(filtro);
    this.abrirFiltro.emit();
  }
}
