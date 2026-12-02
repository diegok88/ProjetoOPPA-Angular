import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { RequestHttp } from '../../../constants/requests.const';
import { PaginatedResponse } from '../../../interfaces/paginator.interface';
import {
  criarPeriodo,
  EficienciaConsolidada,
  EficienciaGestorTotal,
  EficienciaOperadorResumo,
  PeriodoEficiencia,
  periodoAtual,
  RegistroEficiencia,
} from './eficiencia-operacional.model';

@Injectable({ providedIn: 'root' })
export class EficienciaOperacionalService {
  private http = inject(HttpClient);
  private apiUrl = RequestHttp.eficiencia_operacional;

  /* ---------------- período: única fonte de verdade ---------------- */

  private periodoEficienciaSignal = signal<PeriodoEficiencia>(periodoAtual());
  public periodoEficiencia = this.periodoEficienciaSignal.asReadonly();

  public mudarPeriodo(mes: number, ano: number): void {
    const mesSeguro = Number.isFinite(mes) && mes >= 1 && mes <= 12 ? Math.trunc(mes) : null;
    if (mesSeguro === null) return;

    // ano inválido (0/NaN) cai no ano já selecionado
    const anoAtual = this.periodoEficienciaSignal().ano;
    const anoSeguro = Number.isFinite(ano) && ano > 0 ? Math.trunc(ano) : anoAtual;

    this.periodoEficienciaSignal.set(criarPeriodo(mesSeguro, anoSeguro));
  }

  private queryPeriodo(): string {
    const { mes, ano } = this.periodoEficienciaSignal();
    return `mes=${mes}&ano=${ano}`;
  }

  /* ---------------- leituras: puras, sem escrever signal ---------------- */

  listarOperadores(gestorId: string): Observable<EficienciaOperadorResumo[]> {
    return this.http.get<EficienciaOperadorResumo[]>(
      `${this.apiUrl}/consolidado/gestor/${gestorId}/operadores?${this.queryPeriodo()}`,
    );
  }

  buscarTotalGestor(gestorId: string): Observable<EficienciaGestorTotal> {
    return this.http
      .get<EficienciaGestorTotal>(
        `${this.apiUrl}/consolidado/gestor/${gestorId}/total?${this.queryPeriodo()}`,
      )
      .pipe(tap((dados) => console.log('[buscarTotalGestor]', dados)));
  }

  buscarConsolidado(operadorId: string): Observable<EficienciaConsolidada> {
    return this.http.get<EficienciaConsolidada>(
      `${this.apiUrl}/consolidado/${operadorId}?${this.queryPeriodo()}`,
    );
  }

  listarRegistros(
    operadorId: string | null,
    operadorIds: string[] = [],
    page = 1,
    size = 100,
  ): Observable<PaginatedResponse<RegistroEficiencia>> {
    const periodo = this.periodoEficienciaSignal();

    const params = [
      'status=true',
      `diaOperacionalInicio=${periodo.inicio}`,
      `diaOperacionalFim=${periodo.fim}`,
      `page=${page}`,
      `size=${size}`,
    ];

    if (operadorId) {
      params.push(`operadorId=${operadorId}`);
    } else if (operadorIds.length) {
      params.push(`operadorIds=${operadorIds.join(',')}`);
    }

    return this.http.get<PaginatedResponse<RegistroEficiencia>>(
      `${this.apiUrl}/paginado?${params.join('&')}`,
    );
  }
}
