import { Component, computed, effect, input, output, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import {
  DispensaModel,
  SituacaoDispensa,
  SituacaoDispensaType,
  TipoDispensa,
  TipoDispensaType,
} from '../../../../entities/dispensas.model';
import { Subscription, timer } from 'rxjs';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-sub-list-dispensas',
  imports: [MatTableModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule, DatePipe],
  templateUrl: './sub-list-dispensas.html',
  styles: `
    th.mat-mdc-header-cell:nth-child(1),
    td.mdc-data-table__cell:nth-child(1) {
      width: 10%;
    }
    th.mat-mdc-header-cell:nth-child(6),
    td.mdc-data-table__cell:nth-child(6) {
      width: 10%;
    }
  `,
})
export class SubListDispensas {
  protected displayedColumns: string[] = [
    'codigo',
    'tipo-dispensa',
    'situacao-dispensa',
    'dataInicial',
    'dataFinal',
    'acao',
  ];

  public listar = input<DispensaModel[] | []>([]);
  public abrirRegistro = output<string>();

  private readonly dadosRecebidos = signal<boolean>(false);
  private readonly tempoMinimo = signal<boolean>(false);

  private ultimoValor?: DispensaModel[];
  private inscricaoTimer?: Subscription;

  protected carregando = computed(() => !(this.dadosRecebidos() && this.tempoMinimo()));

  private readonly efeitoCarregamento = effect(() => {
    const atual = this.listar();

    if (atual === this.ultimoValor) return;
    this.ultimoValor = atual;

    this.iniciarCiclo();
  });

  ngOnInit(): void {
    this.iniciarCiclo();
  }

  ngOnDestroy(): void {
    this.inscricaoTimer?.unsubscribe();
  }

  private iniciarCiclo(): void {
    this.dadosRecebidos.set(false);
    this.tempoMinimo.set(false);
    this.dadosRecebidos.set(true);

    this.inscricaoTimer?.unsubscribe();
    this.inscricaoTimer = timer(1500).subscribe(() => this.tempoMinimo.set(true));
  }

  protected exibirTipoDispensa(tipo: TipoDispensaType): string {
    return Object.values(TipoDispensa).find((item) => item.valor === tipo)?.label ?? tipo;
  }

  protected exibirSituacaoDispensa(situacao: SituacaoDispensaType): string {
    return (
      Object.values(SituacaoDispensa).find((item) => item.valor === situacao)?.label ?? situacao
    );
  }

  protected onAbrirRegistro(id: string): void {
    this.abrirRegistro.emit(id);
  }
}
