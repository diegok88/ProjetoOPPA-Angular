import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { ContadorAlocacao } from '../../../../interfaces/counter.interface';
import {
  FiltroAlocacao,
  FiltroAlocacaoType,
} from '../../../../entities/alocacao-operacional.model';
import { OperationMap, OperationType } from '../../../../constants/operation-map.const';

interface ItemAlocacao {
  operacao: OperationType;
  item?: string;
}

@Component({
  selector: 'app-inicial-alocacao-operacional',
  imports: [MatButtonModule, MatCardModule, MatIcon],
  templateUrl: './inicial-alocacao-operacional.html',
  styles: ``,
})
export class InicialAlocacaoOperacional {
  public contador = input<ContadorAlocacao | null>(null);
  public abrirFiltro = output<ItemAlocacao>();
  public tipoFiltro = output<FiltroAlocacaoType>();

  protected filtroDispensa = FiltroAlocacao;

  protected onFiltrarOperacao(filtro: FiltroAlocacaoType): void {
    this.tipoFiltro.emit(filtro);
    const dados: ItemAlocacao = { operacao: OperationMap.FILTRAR };
    this.abrirFiltro.emit(dados);
  }
}
