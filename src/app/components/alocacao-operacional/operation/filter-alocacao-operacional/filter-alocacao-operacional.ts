import {
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgClass } from '@angular/common';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { catchError, forkJoin, of, Subject, switchMap, tap, timer } from 'rxjs';
import { AlocacaoOperacionalService } from '../../../../services/alocacao-operacional.service';
import {
  CLASSE_CONDICAO,
  CLASSE_SITUACAO,
  CondicaoAlocacao,
  CondicaoAlocacaoType,
  FiltroAlocacao,
  FiltroAlocacaoType,
  SituacaoAlocacao,
  SituacaoAlocacaoType,
} from '../../../../entities/alocacao-operacional.model';
import { OperationMap, OperationType } from '../../../../constants/operation-map.const';

interface AlocacaoQuery {
  gestor?: boolean;
  condicao?: CondicaoAlocacaoType;
  situacao?: SituacaoAlocacaoType;
  decisao?: string;
  ordenacao?: string;
  page?: number;
  size?: number;
}

interface ItemAlocacao {
  operacao: OperationType;
  item?: string;
}

const VALORES_CONDICAO = new Set<string>(Object.values(CondicaoAlocacao).map((t) => t.valor));
const VALORES_SITUACAO = new Set<string>(Object.values(SituacaoAlocacao).map((s) => s.valor));
const TEMPO_MINIMO_SPINNER_MS = 800;

@Component({
  selector: 'app-filter-alocacao-operacional',
  imports: [MatProgressSpinnerModule, MatTableModule, MatPaginatorModule, NgClass],
  templateUrl: './filter-alocacao-operacional.html',
  styles: `
    th.mat-mdc-header-cell:nth-child(1),
    td.mdc-data-table__cell:nth-child(1) {
      width: 10%;
    }
    th.mat-mdc-header-cell:nth-child(5),
    td.mdc-data-table__cell:nth-child(5) {
      width: 15%;
    }
  `,
})
export class FilterAlocacaoOperacional {
  private alocOperService = inject(AlocacaoOperacionalService);
  private destroyRef = inject(DestroyRef);

  public tipoFiltro = input<FiltroAlocacaoType>();
  public abrirRegistro = output<ItemAlocacao>();

  // Lê direto do signal do serviço
  protected resultado = this.alocOperService.filtrarAlocacaoOperacional;
  protected carregando = signal(false);

  protected displayedColumns: string[] = [
    'codigo',
    'operadorId',
    'tagAtivoId',
    'condicao',
    'situacao',
  ];

  private readonly busca$ = new Subject<AlocacaoQuery>();

  constructor() {
    this.busca$
      .pipe(
        tap(() => this.carregando.set(true)),
        switchMap((query) =>
          forkJoin([
            this.alocOperService.listarFiltro(this.transformarQuery(query)).pipe(
              catchError((erro) => {
                console.error('Erro ao listar alocações:', erro);
                return of(null);
              }),
            ),
            timer(TEMPO_MINIMO_SPINNER_MS),
          ]),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.carregando.set(false));

    effect(() => {
      this.tipoFiltro();
      untracked(() => this.buscar(1, this.resultado().tamanho));
    });
  }

  private buscar(pagina: number, tamanho: number): void {
    this.busca$.next({ ...this.montarQuery(), page: pagina, size: tamanho });
  }

  protected onPage(evento: PageEvent): void {
    this.buscar(evento.pageIndex + 1, evento.pageSize);
  }

  protected exibirCondicaoAlocacao(tipo: CondicaoAlocacaoType): string {
    return Object.values(CondicaoAlocacao).find((item) => item.valor === tipo)?.label ?? tipo;
  }

  protected exibirSituacaoAlocacao(situacao: SituacaoAlocacaoType): string {
    return (
      Object.values(SituacaoAlocacao).find((item) => item.valor === situacao)?.label ?? situacao
    );
  }

  protected classeCondicao(condicao?: CondicaoAlocacaoType | null): string {
    return condicao ? CLASSE_CONDICAO[condicao] : 'badge-neutro';
  }

  protected classeSituacao(situacao?: SituacaoAlocacaoType | null): string {
    return situacao ? CLASSE_SITUACAO[situacao] : 'badge-neutro';
  }

  private isCondicaoAlocacao(filtro: FiltroAlocacaoType): filtro is CondicaoAlocacaoType {
    return VALORES_CONDICAO.has(filtro);
  }

  private isSituacaoAlocacao(filtro: FiltroAlocacaoType): filtro is SituacaoAlocacaoType {
    return VALORES_SITUACAO.has(filtro);
  }

  private montarQuery(): AlocacaoQuery {
    const query: AlocacaoQuery = { gestor: true, ordenacao: 'filtrar' };
    const filtro = this.tipoFiltro();

    if (!filtro || filtro === FiltroAlocacao.TOTAIS.valor) {
      return query;
    }

    if (this.isCondicaoAlocacao(filtro)) {
      query.condicao = filtro;
    } else if (this.isSituacaoAlocacao(filtro)) {
      query.situacao = filtro;
    }

    return query;
  }

  private transformarQuery(query: AlocacaoQuery): string {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([chave, valor]) => {
      if (valor !== undefined && valor !== null) params.set(chave, String(valor));
    });
    return params.toString();
  }

  protected onAbrirRegistro(): void {
    const dados: ItemAlocacao = { operacao: OperationMap.INICIAL };
    this.abrirRegistro.emit(dados);
  }
}
