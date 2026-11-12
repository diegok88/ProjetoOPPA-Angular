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
import { OperationMap, OperationType } from '../../../../constants/operation-map.const';
import { NgClass } from '@angular/common';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { TagAtivosService } from '../../../../services/tag-ativo.service';
import {
  CLASSE_STATUS,
  FiltroTagAtivos,
  FiltroTagAtivosType,
} from '../../../../entities/tag-ativo.model';
import { catchError, forkJoin, of, Subject, switchMap, tap, timer } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

interface TagAtivoQuery {
  gestor?: boolean;
  status?: boolean;
  decisao?: string;
  ordenacao?: string;
  page?: number;
  size?: number;
}

interface ItemTagAtivo {
  operacao: OperationType;
  item?: string;
}

const TEMPO_MINIMO_SPINNER_MS = 800;

@Component({
  selector: 'app-filter-tag-ativos',
  imports: [MatProgressSpinnerModule, MatTableModule, MatPaginatorModule, NgClass],
  templateUrl: './filter-tag-ativos.html',
  styles: `
    th.mat-mdc-header-cell:nth-child(1),
    td.mdc-data-table__cell:nth-child(1) {
      width: 20%;
    }
    th.mat-mdc-header-cell:nth-child(4),
    td.mdc-data-table__cell:nth-child(4) {
      width: 20%;
    }
  `,
})
export class FilterTagAtivos {
  private tagAtivosService = inject(TagAtivosService);
  private destroyRef = inject(DestroyRef);

  public tipoFiltro = input<FiltroTagAtivosType>();
  public abrirRegistro = output<ItemTagAtivo>();

  protected resultado = this.tagAtivosService.filtrarTagAtivos;
  protected carregando = signal(false);

  protected status = FiltroTagAtivos;

  protected displayedColumns: string[] = ['codigo', 'descricao', 'ativo', 'status'];

  private readonly busca$ = new Subject<TagAtivoQuery>();

  constructor() {
    this.busca$
      .pipe(
        tap(() => this.carregando.set(true)),
        switchMap((query) =>
          forkJoin([
            this.tagAtivosService.listarFiltro(this.transformarQuery(query)).pipe(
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

  protected exibirTagAtivo(tipo: FiltroTagAtivosType): string {
    return Object.values(FiltroTagAtivos).find((item) => item.valor === tipo)?.label ?? tipo;
  }

  protected classeStatus(status?: FiltroTagAtivosType | null): string { 
    return status ? CLASSE_STATUS[status] : 'badge-neutro';
  }

  private montarQuery(): TagAtivoQuery {
    const query: TagAtivoQuery = { ordenacao: 'filtrar', decisao: 'paginar' };
    const filtro = this.tipoFiltro();

    if (!filtro || filtro === FiltroTagAtivos.TOTAIS.valor) {
      return query;
    }

    if (filtro === FiltroTagAtivos.ATIVOS.valor) {
      query.status = true;
    } else if (filtro === FiltroTagAtivos.INATIVOS.valor) {
      query.status = false;
    }

    return query;
  }

  private transformarQuery(query: TagAtivoQuery): string {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([chave, valor]) => {
      if (valor !== undefined && valor !== null) params.set(chave, String(valor));
    });
    return params.toString();
  }

  protected onAbrirRegistro(): void {
    const dados: ItemTagAtivo = { operacao: OperationMap.INICIAL };
    this.abrirRegistro.emit(dados);
  }
}
