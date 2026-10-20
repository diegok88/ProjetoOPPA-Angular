import { Component, input } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import {
  PenalidadeModel,
  INICIALIZAR_PENALIDADES_ENTITY,
  TipoPenalidadeType,
  TipoPenalidade,
  SituacaoPenalidadeType,
  SituacaoPenalidade,
} from '../../../../entities/penalidades.model';
import { DatePipe } from '@angular/common';
import { FormatarDadosRegistradosPipe } from '../../../../pipes/formatar-dados-registrados-pipe';

@Component({
  selector: 'app-info-penalidades',
  imports: [MatListModule, DatePipe],
  templateUrl: './info-penalidades.html',
  styles: ``,
})
export class InfoPenalidades {
  public info = input<PenalidadeModel>(INICIALIZAR_PENALIDADES_ENTITY());

  public exibirTipoPenalidade(tipo: TipoPenalidadeType): string {
    return Object.values(TipoPenalidade).find((item) => item.valor === tipo)?.label ?? tipo;
  }

  public exibirSituacaoPenalidade(situacao: SituacaoPenalidadeType): string {
    return (
      Object.values(SituacaoPenalidade).find((item) => item.valor === situacao)?.label ?? situacao
    );
  }
}
