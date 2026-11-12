import {
  Component,
  computed,
  effect,
  inject,
  input,
  OnDestroy,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { CompetenciaSetorialModel } from '../../../../entities/competencia-setorial.model'; 
import { forkJoin, Subscription, timer } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { AlocacaoOperacionalService } from '../../../../services/alocacao-operacional.service';
import { AuthService } from '../../../../services/auth.service';
import { OperationMap, OperationType } from '../../../../constants/operation-map.const';
import { SituacaoAlocacao } from '../../../../entities/alocacao-operacional.model';

interface ItemAlocacao {
  operacao: OperationType;
  item?: string;
}

@Component({
  selector: 'app-list-alocacao-operacional',
  imports: [MatTableModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './list-alocacao-operacional.html',
  styles: `
    .tabela-lista {
      &.setores {
        th.mat-mdc-header-cell:nth-child(1),
        td.mdc-data-table__cell:nth-child(1) {
          width: 20%;
        }
        th.mat-mdc-header-cell:nth-child(3),
        td.mdc-data-table__cell:nth-child(3) {
          width: 15%;
        }
      }
      &.alocacao {
        th.mat-mdc-header-cell:nth-child(1),
        td.mdc-data-table__cell:nth-child(1) {
          width: 20%;
        }
        th.mat-mdc-header-cell:nth-child(4),
        td.mdc-data-table__cell:nth-child(4) {
          width: 15%;
        }
      }
    }
  `,
})
export class ListAlocacaoOperacional implements OnInit, OnDestroy {
  private alocOperService = inject(AlocacaoOperacionalService);
  private authService = inject(AuthService);

  protected displayedColumnsListar: string[] = ['codigo', 'setor', 'acao'];
  protected displayedColumnsListarAlocacao: string[] = ['tag', 'ativo', 'situacao', 'acao'];

  public listar = input<CompetenciaSetorialModel[] | []>([]);
  public abrirRegistro = output<ItemAlocacao>();

  protected listarAlocacao = this.alocOperService.listarAlocacaoOperacional;
  protected isAlocacao = signal<boolean>(false);

  private readonly tempoMinimoListar = signal<boolean>(false);
  private readonly dadosRecebidosListar = signal<boolean>(false);

  protected readonly carregandoAlocacao = signal<boolean>(false);

  private inscricaoListar?: Subscription;
  private inscricaoAlocacao?: Subscription;

  protected carregandoListar = computed(
    () => !(this.dadosRecebidosListar() && this.tempoMinimoListar()),
  );

  private readonly efeitoCarregamento = effect(() => {
    if (this.listar() !== undefined) {
      this.dadosRecebidosListar.set(true);
    }
  });

  ngOnInit(): void {
    timer(1500).subscribe(() => this.tempoMinimoListar.set(true));
  }

  ngOnDestroy(): void {
    this.inscricaoListar?.unsubscribe();
    this.inscricaoAlocacao?.unsubscribe();
  }

  private carregarAlocacao(id: string) {
    const turno = this.authService.getPerfil()?.turno;
    const query = `turno=${turno}&setorId=${id}&status=${true}&decisao=${'finalizado'}`;
    return this.alocOperService.listar(query);
  }

  protected exibirAlocacao(id: string) {
    this.isAlocacao.set(true);
    this.carregandoAlocacao.set(true);

    this.inscricaoAlocacao?.unsubscribe();
    this.inscricaoAlocacao = forkJoin([this.carregarAlocacao(id), timer(1500)]).subscribe({
      next: () => this.carregandoAlocacao.set(false),
      error: () => this.carregandoAlocacao.set(false),
    });
  }

  protected sairAlocacao(): void {
    this.inscricaoAlocacao?.unsubscribe();
    this.alocOperService.limparListar();
    this.carregandoAlocacao.set(false);
    this.isAlocacao.set(false);
  }

  protected onAbrirRegistro(id: string): void {
    let operacaoExecutada: OperationType = OperationMap.CADASTRAR;
    const condicao = this.listarAlocacao().find((c) => c.id === id);
    if (condicao?.situacao !== SituacaoAlocacao.DISPONIVEL.valor) {
      operacaoExecutada = OperationMap.REGISTRO;
    }
    console.log(operacaoExecutada, condicao, id);
    const dados: ItemAlocacao = { operacao: operacaoExecutada, item: id };
    this.abrirRegistro.emit(dados);
  }
}
