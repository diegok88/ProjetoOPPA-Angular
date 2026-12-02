import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, finalize, Observable, of, shareReplay, tap } from 'rxjs';
import { RequestHttp } from '../../../constants/requests.const';
import { SetorCompetenciaModel } from './estado-ativo.model';

@Injectable({ providedIn: 'root' })
export class CompetenciaSetorialGestorService {
  private readonly http = inject(HttpClient);
  private readonly base = RequestHttp.competencia_setorial;

  private readonly setoresSignal = signal<SetorCompetenciaModel[]>([]);
  private readonly carregandoSignal = signal(false);
  private readonly erroSignal = signal<string | null>(null);

  /** requisição em voo, compartilhada entre shell e telas filhas */
  private requisicao: Observable<SetorCompetenciaModel[]> | null = null;

  /* ==================== LEITURA ==================== */

  readonly setores = this.setoresSignal.asReadonly();
  readonly carregando = this.carregandoSignal.asReadonly();
  readonly erro = this.erroSignal.asReadonly();

  readonly vazio = computed(() => !this.carregandoSignal() && this.setoresSignal().length === 0);

  /* ==================== TOTAIS ==================== */

  readonly totalSetores = computed(() => this.setoresSignal().length);

  readonly totalAtivos = computed(() =>
    this.setoresSignal().reduce((acc, s) => acc + (s.totalAtivos ?? 0), 0),
  );

  readonly totalProduzindo = computed(() =>
    this.setoresSignal().reduce((acc, s) => acc + (s.produzindo ?? 0), 0),
  );

  readonly totalParados = computed(() =>
    this.setoresSignal().reduce((acc, s) => acc + (s.parado ?? 0), 0),
  );

  readonly totalFalhas = computed(() =>
    this.setoresSignal().reduce((acc, s) => acc + (s.falha ?? 0), 0),
  );

  /* ==================== ORDENAÇÃO ==================== */

  /** falhas primeiro, depois parados, depois código */
  readonly setoresOrdenados = computed(() =>
    [...this.setoresSignal()].sort((a, b) => {
      const falha = (b.falha ?? 0) - (a.falha ?? 0);
      if (falha !== 0) return falha;

      const parado = (b.parado ?? 0) - (a.parado ?? 0);
      if (parado !== 0) return parado;

      return (a.codigo ?? 0) - (b.codigo ?? 0);
    }),
  );

  /* ==================== BUSCA ==================== */

  /** setor pelo id — resolve o nome quando a rota traz só o id */
  setorPorId(setorId: string): SetorCompetenciaModel | null {
    return this.setoresSignal().find((s) => s.setorId === setorId) ?? null;
  }

  /* ==================== REQUISIÇÃO ==================== */

  listarDoGestor(): Observable<SetorCompetenciaModel[]> {
    /* assinantes simultâneos recebem a MESMA execução */
    if (this.requisicao) return this.requisicao;

    this.carregandoSignal.set(true);
    this.erroSignal.set(null);

    const requisicao = this.http.get<SetorCompetenciaModel[]>(`${this.base}/setores-gestor`).pipe(
      tap((setores) => this.setoresSignal.set(setores ?? [])),
      catchError((err) => {
        console.error('[CompetenciaSetorial] falha ao listar setores', err);
        this.erroSignal.set('Não foi possível carregar seus setores.');
        this.setoresSignal.set([]);
        return of([] as SetorCompetenciaModel[]);
      }),
      finalize(() => {
        this.carregandoSignal.set(false);
        this.requisicao = null;
      }),
      /* sem shareReplay, cada assinante dispara um GET novo */
      shareReplay({ bufferSize: 1, refCount: true }),
    );

    this.requisicao = requisicao;
    return requisicao;
  }

  /* ==================== LIMPEZA ==================== */

  limpar(): void {
    this.requisicao = null;
    this.setoresSignal.set([]);
    this.erroSignal.set(null);
    this.carregandoSignal.set(false);
  }
}
