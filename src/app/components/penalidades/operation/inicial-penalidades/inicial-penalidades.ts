import { Component, input, output } from '@angular/core';
import { Contador, ContadorPenalidade } from '../../../../interfaces/counter.interface';
import { MatIcon } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { FiltroPenalidade, FiltroPenalidadeType } from '../../../../entities/penalidades.model';

@Component({
  selector: 'app-inicial-penalidades',
  imports: [MatButtonModule, MatCardModule, MatIcon],
  templateUrl: './inicial-penalidades.html',
  styles: ``,
})
export class InicialPenalidades {
  public contador = input<ContadorPenalidade | null>(null);
  public abrirFiltro = output();
  public tipoFiltro = output<FiltroPenalidadeType>();

  protected filtroPenalidade = FiltroPenalidade;

  protected onFiltrarOperacao(filtro: FiltroPenalidadeType): void {
    this.tipoFiltro.emit(filtro);
    this.abrirFiltro.emit();
  }
}
