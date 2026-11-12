import { Component, input } from '@angular/core';
import {
  DispensaModel,
  INICIALIZAR_DISPENSAS_ENTITY,
  SituacaoDispensa,
  SituacaoDispensaType,
  TipoDispensa,
  TipoDispensaType,
} from '../../../../entities/dispensas.model';
import { DatePipe } from '@angular/common';
import { MatListModule } from '@angular/material/list';

@Component({
  selector: 'app-info-dispensas',
  imports: [MatListModule, DatePipe],
  templateUrl: './info-dispensas.html',
  styles: ``,
})
export class InfoDispensas {
  public info = input<DispensaModel>(INICIALIZAR_DISPENSAS_ENTITY()); 

  public exibirTipoDispensa(tipo: TipoDispensaType): string {
    return Object.values(TipoDispensa).find((item) => item.valor === tipo)?.label ?? tipo;
  }

  public exibirSituacaoDispensa(situacao: SituacaoDispensaType): string {
    return (
      Object.values(SituacaoDispensa).find((item) => item.valor === situacao)?.label ?? situacao
    );
  }
}
