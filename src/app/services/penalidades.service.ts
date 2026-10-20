import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { RequestHttp } from '../constants/requests.const';
import { catchError, Observable, tap, throwError } from 'rxjs';
import { ContadorPenalidade } from '../interfaces/counter.interface';
import {
  AlertaPenalidadeModel,
  PenalidadeForm,
  PenalidadeModel,
} from '../entities/penalidades.model';

@Injectable({
  providedIn: 'root',
})
export class PenalidadesService {
  private http = inject(HttpClient);
  private apiUrl = RequestHttp.penalidades;

  private listarPenalidadesSignal = signal<PenalidadeModel[] | []>([]);
  public listarPenalidades = this.listarPenalidadesSignal.asReadonly();

  private buscarPenalidadesSignal = signal<PenalidadeModel | null>(null);
  public buscarPenalidade = this.buscarPenalidadesSignal.asReadonly();

  private contadorPenalidadesSignal = signal<ContadorPenalidade | null>(null);
  public contadorPenalidades = this.contadorPenalidadesSignal.asReadonly();

  private alertaPenalidadesSignal = signal<AlertaPenalidadeModel | null>(null);
  public alertaPenalidades = this.alertaPenalidadesSignal.asReadonly();

  cadastrar(dados: PenalidadeForm): Observable<PenalidadeModel> {
    return this.http.post<PenalidadeModel>(this.apiUrl, dados);
  }
  atualizar(id: string, dados: PenalidadeForm): Observable<PenalidadeModel> {
    return this.http.patch<PenalidadeModel>(`${this.apiUrl}/${id}`, dados);
  }
  atualizarSituacao(id: string): Observable<PenalidadeModel> {
    return this.http.patch<PenalidadeModel>(`${this.apiUrl}/situation/${id}`, {});
  }
  ativar(id: string): Observable<PenalidadeModel> {
    return this.http.patch<PenalidadeModel>(`${this.apiUrl}/active/${id}`, {});
  }
  inativar(id: string): Observable<PenalidadeModel> {
    return this.http.patch<PenalidadeModel>(`${this.apiUrl}/deactive/${id}`, {});
  }
  deletar(id: string): Observable<PenalidadeModel> {
    return this.http.delete<PenalidadeModel>(`${this.apiUrl}/${id}`);
  }

  verificarDatas(query: string): Observable<AlertaPenalidadeModel> {
    return this.http.get<AlertaPenalidadeModel>(`${this.apiUrl}/check-date?${query}`).pipe(
      tap((dados) => {
        this.alertaPenalidadesSignal.set(dados);
      }),
      catchError((error) => throwError(() => error)),
    );
  }

  listar(query?: string): Observable<PenalidadeModel[]> {
    return this.http.get<PenalidadeModel[]>(`${this.apiUrl}?${query}`).pipe(
      tap((dados) => {
        this.listarPenalidadesSignal.set(dados);
      }),
      catchError((error) => throwError(() => error)),
    );
  }
  buscar(id: string): Observable<PenalidadeModel> {
    return this.http.get<PenalidadeModel>(`${this.apiUrl}/${id}`).pipe(
      tap((dado) => {
        this.buscarPenalidadesSignal.set(dado);
      }),
      catchError((error) => throwError(() => error)),
    );
  }
  counter(query?: string): Observable<ContadorPenalidade> {
    return this.http.get<ContadorPenalidade>(`${this.apiUrl}/counter?${query}`).pipe(
      tap((dado) => {
        this.contadorPenalidadesSignal.set(dado);
      }),
      catchError((error) => throwError(() => error)),
    );
  }
  public limparBuscar() {
    this.buscarPenalidadesSignal.set(null);
    this.listarPenalidadesSignal.set([]);
    this.contadorPenalidadesSignal.set(null);
    this.alertaPenalidadesSignal.set(null);
  }
}
