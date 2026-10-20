import { Component, computed, effect, input, output, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import {
  PenalidadeModel,
  SituacaoPenalidade,
  SituacaoPenalidadeType,
  TipoPenalidade,
  TipoPenalidadeType,
} from '../../../../entities/penalidades.model';
import { Subscription, timer } from 'rxjs';

@Component({
  selector: 'app-sub-list-penalidades',
  imports: [MatTableModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './sub-list-penalidades.html',
  styles: `
    th.mat-mdc-header-cell:nth-child(1),
    td.mdc-data-table__cell:nth-child(1) {
      width: 15%;
    }
    th.mat-mdc-header-cell:nth-child(4),
    td.mdc-data-table__cell:nth-child(4) {
      width: 15%;
    }
  `,
})
export class SubListPenalidades {
  protected displayedColumns: string[] = [
    'codigo',
    'tipo-penalidade',
    'situacao-penalidade',
    'acao',
  ];

  public listar = input<PenalidadeModel[] | []>([]);
  public abrirRegistro = output<string>();

  private readonly dadosRecebidos = signal<boolean>(false);
  private readonly tempoMinimo = signal<boolean>(false);

  private ultimoValor?: PenalidadeModel[];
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

  protected exibirTipoPenalidade(tipo: TipoPenalidadeType): string {
    return Object.values(TipoPenalidade).find((item) => item.valor === tipo)?.label ?? tipo;
  }

  protected exibirSituacaoPenalidade(situacao: SituacaoPenalidadeType): string {
    return (
      Object.values(SituacaoPenalidade).find((item) => item.valor === situacao)?.label ?? situacao
    );
  }

  protected onAbrirRegistro(id: string): void {
    this.abrirRegistro.emit(id);
  }
}
