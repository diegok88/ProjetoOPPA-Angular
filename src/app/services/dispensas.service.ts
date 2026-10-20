import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { RequestHttp } from '../constants/requests.const';
import { catchError, Observable, tap, throwError } from 'rxjs';
import { AlertaDispensaModel, DispensaForm, DispensaModel } from '../entities/dispensas.model';
import { ContadorDispensas } from '../interfaces/counter.interface';

@Injectable({
  providedIn: 'root',
})
export class DispensasService {
  private http = inject(HttpClient);
  private apiUrl = RequestHttp.dispensas;

  private listarDispensasSignal = signal<DispensaModel[] | []>([]);
  public listarDispensas = this.listarDispensasSignal.asReadonly();

  private buscarDispensasSignal = signal<DispensaModel | null>(null);
  public buscarDispensa = this.buscarDispensasSignal.asReadonly();

  private contadorDispensasSignal = signal<ContadorDispensas | null>(null);
  public contadorDispensas = this.contadorDispensasSignal.asReadonly();

  private alertaDispensasSignal = signal<AlertaDispensaModel | null>(null);
  public alertaDispensas = this.alertaDispensasSignal.asReadonly();

  cadastrar(dados: DispensaForm): Observable<DispensaModel> {
    return this.http.post<DispensaModel>(this.apiUrl, dados);
  }
  atualizar(id: string, dados: DispensaForm): Observable<DispensaModel> {
    return this.http.patch<DispensaModel>(`${this.apiUrl}/${id}`, dados);
  }
  atualizarSituacao(id: string): Observable<DispensaModel> {
    return this.http.patch<DispensaModel>(`${this.apiUrl}/situation/${id}`, {});
  }
  ativar(id: string): Observable<DispensaModel> {
    return this.http.patch<DispensaModel>(`${this.apiUrl}/active/${id}`, {});
  }
  inativar(id: string): Observable<DispensaModel> {
    return this.http.patch<DispensaModel>(`${this.apiUrl}/deactive/${id}`, {});
  }
  deletar(id: string): Observable<DispensaModel> {
    return this.http.delete<DispensaModel>(`${this.apiUrl}/${id}`);
  }
  verificarDatas(query: string): Observable<AlertaDispensaModel> {
    return this.http.get<AlertaDispensaModel>(`${this.apiUrl}/check-date?${query}`).pipe(
      tap((dados) => {
        this.alertaDispensasSignal.set(dados);
      }),
      catchError((error) => throwError(() => error)),
    );
  }
  listar(query?: string): Observable<DispensaModel[]> {
    return this.http.get<DispensaModel[]>(`${this.apiUrl}?${query}`).pipe(
      tap((dados) => {
        this.listarDispensasSignal.set(dados);
      }),
      catchError((error) => throwError(() => error)),
    );
  }
  buscar(id: string): Observable<DispensaModel> {
    return this.http.get<DispensaModel>(`${this.apiUrl}/${id}`).pipe(
      tap((dado) => {
        this.buscarDispensasSignal.set(dado);
      }),
      catchError((error) => throwError(() => error)),
    );
  }
  counter(query?: string): Observable<ContadorDispensas> { 
    return this.http.get<ContadorDispensas>(`${this.apiUrl}/counter?${query}`).pipe(
      tap((dado) => {
        this.contadorDispensasSignal.set(dado);
      }),
      catchError((error) => throwError(() => error)),
    );
  }
  public limparBuscar() {
    this.buscarDispensasSignal.set(null);
    this.listarDispensasSignal.set([]);
    this.contadorDispensasSignal.set(null);
    this.alertaDispensasSignal.set(null);
  }
}
