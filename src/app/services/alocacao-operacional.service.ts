import { inject, Injectable, signal } from '@angular/core';
import { RequestHttp } from '../constants/requests.const';
import { HttpClient } from '@angular/common/http';
import {
  AlertaAlocacaoOperacionalModel,
  AlocacaoOperacionalForm,
  AlocacaoOperacionalModel,
  AlocacaoOperacionalUpdate,
} from '../entities/alocacao-operacional.model';
import { catchError, map, Observable, tap, throwError } from 'rxjs';
import { ContadorAlocacao } from '../interfaces/counter.interface';
import { PaginatedResponse } from '../interfaces/paginator.interface';

@Injectable({
  providedIn: 'root',
})
export class AlocacaoOperacionalService {
  private http = inject(HttpClient);
  private apiUrl = RequestHttp.alocacao_operacional;

  private listarAlocOperSignal = signal<AlocacaoOperacionalModel[] | []>([]);
  public listarAlocacaoOperacional = this.listarAlocOperSignal.asReadonly();

  /* Signal do filtro */
  private filtrarAlocOperSignal = signal<PaginatedResponse<AlocacaoOperacionalModel>>({
    dados: [],
    total: 0,
    pagina: 1,
    tamanho: 10,
  });
  readonly filtrarAlocacaoOperacional = this.filtrarAlocOperSignal.asReadonly();

  private buscarAlocOperSignal = signal<AlocacaoOperacionalModel | null>(null);
  public buscarAlocacaoOperacional = this.buscarAlocOperSignal.asReadonly();

  private contadorAlocOperSignal = signal<ContadorAlocacao | null>(null);
  public contadorAlocacaoOeracional = this.contadorAlocOperSignal.asReadonly();

  private alertaAlocOperSignal = signal<AlertaAlocacaoOperacionalModel | null>(null);
  public alertaAlocOper = this.alertaAlocOperSignal.asReadonly();

  cadastrar(dados: AlocacaoOperacionalForm): Observable<AlocacaoOperacionalModel> {
    return this.http.post<AlocacaoOperacionalModel>(this.apiUrl, dados);
  }

  atualizar(id: string, dados: AlocacaoOperacionalUpdate): Observable<AlocacaoOperacionalModel> {
    return this.http.patch<AlocacaoOperacionalModel>(`${this.apiUrl}/${id}`, dados);
  }

  inativar(id: string): Observable<AlocacaoOperacionalModel> {
    return this.http.patch<AlocacaoOperacionalModel>(`${this.apiUrl}/deactive/${id}`, {});
  }

  deletar(id: string): Observable<AlocacaoOperacionalModel> {
    return this.http.delete<AlocacaoOperacionalModel>(`${this.apiUrl}/${id}`);
  }

  verificarAlocacao(query: string): Observable<AlertaAlocacaoOperacionalModel> {
    return this.http
      .get<AlertaAlocacaoOperacionalModel>(`${this.apiUrl}/check-allocation?${query}`)
      .pipe(
        tap((dados) => {
          this.alertaAlocOperSignal.set(dados);
        }),
        catchError((error) => throwError(() => error)),
      );
  }

  listarFiltro(query = ''): Observable<PaginatedResponse<AlocacaoOperacionalModel>> {
    const url = query ? `${this.apiUrl}?${query}` : this.apiUrl;

    return this.http
      .get<PaginatedResponse<AlocacaoOperacionalModel>>(url)
      .pipe(tap((res) => this.filtrarAlocOperSignal.set(res)));
  }

  listar(query = ''): Observable<AlocacaoOperacionalModel[]> {
    const url = query ? `${this.apiUrl}?${query}` : this.apiUrl;

    return this.http.get<PaginatedResponse<AlocacaoOperacionalModel>>(url).pipe(
      map((res) => res.dados),
      tap((dados) => this.listarAlocOperSignal.set(dados)),
    );
  }

  buscar(id: string): Observable<AlocacaoOperacionalModel> {
    return this.http.get<AlocacaoOperacionalModel>(`${this.apiUrl}/${id}`).pipe(
      tap((dado) => {
        this.buscarAlocOperSignal.set(dado);
      }),
      catchError((error) => throwError(() => error)),
    );
  }

  counter(query?: string): Observable<ContadorAlocacao> {
    return this.http.get<ContadorAlocacao>(`${this.apiUrl}/counter?${query}`).pipe(
      tap((dado) => {
        this.contadorAlocOperSignal.set(dado);
      }),
      catchError((error) => throwError(() => error)),
    );
  }

  public limparTodos() {
    this.limparBuscar();
    this.limparListar();
    this.limparFiltrar();
    this.limparContador();
  }
  public limparBuscar() {
    this.buscarAlocOperSignal.set(null);
  }
  public limparListar() {
    this.listarAlocOperSignal.set([]);
  }
  public limparFiltrar() {
    this.listarAlocOperSignal.set([]);
  }
  public limparContador() {
    this.contadorAlocOperSignal.set(null);
  }
}
