import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { Contador } from '../../../../interfaces/counter.interface';
import { FiltroTagAtivos, FiltroTagAtivosType } from '../../../../entities/tag-ativo.model';
import { OperationMap, OperationType } from '../../../../constants/operation-map.const';

interface ItemTagAtivo {
  operacao: OperationType;
  item?: string;
}

@Component({
  selector: 'app-inicial-tag-ativos',
  imports: [MatButtonModule, MatCardModule, MatIcon],
  templateUrl: './inicial-tag-ativos.html',
  styles: ``,
})
export class InicialTagAtivos {
  public contador = input<Contador | null>(null);
  public abrirFiltro = output<ItemTagAtivo>();
  public abrirCadastro = output<ItemTagAtivo>();
  public tipoFiltro = output<FiltroTagAtivosType>();

  protected filtroTagAtivo = FiltroTagAtivos;

  protected onFiltrarOperacao(filtro: FiltroTagAtivosType): void {
    this.tipoFiltro.emit(filtro);
    const dados: ItemTagAtivo = { operacao: OperationMap.FILTRAR };
    this.abrirFiltro.emit(dados);
  }

  protected onCadastrarOperacao() {
    const dados: ItemTagAtivo = { operacao: OperationMap.CADASTRAR };
    this.abrirCadastro.emit(dados);
  }
}
