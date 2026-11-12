import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import {
  AlocacaoOperacionalModel,
  CondicaoAlocacao,
  CondicaoAlocacaoType,
  INICIALIZAR_ALOCACAO_OPERACIONAL_ENTITY,
  SituacaoAlocacao,
  SituacaoAlocacaoType,
} from '../../../../entities/alocacao-operacional.model';

@Component({
  selector: 'app-info-alocacao-operacional',
  imports: [MatListModule, DatePipe],
  templateUrl: './info-alocacao-operacional.html',
  styles: ``,
})
export class InfoAlocacaoOperacional {
  public info = input<AlocacaoOperacionalModel>(INICIALIZAR_ALOCACAO_OPERACIONAL_ENTITY());

  public exibirSituacaoAlocacao(situacao: SituacaoAlocacaoType): string {
    return (
      Object.values(SituacaoAlocacao).find((item) => item.valor === situacao)?.label ?? situacao
    );
  }

  public exibirCondicaoAlocacao(condicao: CondicaoAlocacaoType): string {
    return (
      Object.values(CondicaoAlocacao).find((item) => item.valor === condicao)?.label ?? condicao
    );
  }
}
