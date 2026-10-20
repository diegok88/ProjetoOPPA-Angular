import { Component, input, output } from '@angular/core';
import { ContadorDispensas } from '../../../../interfaces/counter.interface';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { FiltroDispensa, FiltroDispensaType } from '../../../../entities/dispensas.model';

@Component({
  selector: 'app-inicial-dispensas',
  imports: [MatButtonModule, MatCardModule, MatIcon],
  templateUrl: './inicial-dispensas.html',
  styles: ``,
})
export class InicialDispensas {
  public contador = input<ContadorDispensas | null>(null);
  public abrirFiltro = output();
  public tipoFiltro = output<FiltroDispensaType>();

  protected filtroDispensa = FiltroDispensa;

  protected onFiltrarOperacao(filtro: FiltroDispensaType): void {
    this.tipoFiltro.emit(filtro);
    this.abrirFiltro.emit();
  }
}
