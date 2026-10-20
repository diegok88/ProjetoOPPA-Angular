import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { RequestHttp } from '../constants/requests.const';
import { catchError, Observable, tap, throwError } from 'rxjs';
import { GestorModel } from '../entities/gestor.model';
import { Contador } from '../interfaces/counter.interface';

@Injectable({
  providedIn: 'root',
})
export class GestorService {
  private http = inject(HttpClient);
  private apiUrl = RequestHttp.gestor;

  private listarGestorSignal = signal<GestorModel[] | []>([]);
  public listarGestor = this.listarGestorSignal.asReadonly();

  private listarGestorCompetenciaSignal = signal<GestorModel[] | []>([]);
  public listarGestorCompetencia = this.listarGestorCompetenciaSignal.asReadonly();

  private contadorGestorSignal = signal<Contador | null>(null);
  public contadorGestor = this.contadorGestorSignal.asReadonly();

  listar(query?: string): Observable<GestorModel[]> {
    return this.http.get<GestorModel[]>(`${this.apiUrl}?${query}`).pipe(
      tap((dados) => {
        this.listarGestorSignal.set(dados);
      }),
      catchError((error) => throwError(() => error)),
    );
  }

  /* BUSCA O DADOS PARA A TABELA COM APENAS DADOS NECESSARIOS */
  listarTabela(): Observable<GestorModel[]> {
    return this.http.get<GestorModel[]>(`${this.apiUrl}/list`).pipe(
      tap((dados) => {
        this.listarGestorSignal.set(dados);
      }),
      catchError((error) => throwError(() => error)),
    );
  }

  /* BUSCA O DADOS PARA A TABELA COM APENAS DADOS NECESSARIOS - competencia setorial */
  listarCompetencia(): Observable<GestorModel[]> {
    return this.http.get<GestorModel[]>(`${this.apiUrl}/list_competencia`).pipe(
      tap((dados) => {
        this.listarGestorCompetenciaSignal.set(dados);
      }),
      catchError((error) => throwError(() => error)),
    );
  }

  /* CONTADOR DE REGISTROS TOTAIS, ATIVOS E INATIVOS */
  counter(): Observable<Contador> {
    return this.http.get<Contador>(`${this.apiUrl}/counter`).pipe(
      tap((dado) => {
        console.log(dado);
        this.contadorGestorSignal.set(dado);
      }),
      catchError((error) => throwError(() => error)),
    );
  }

  /* LIMPEZA DOS SIGNALS DE LISTAR E BUSCAR */
  public limparBuscar() {
    this.listarGestorSignal.set([]);
    this.listarGestorCompetenciaSignal.set([]);
    this.contadorGestorSignal.set(null);
  }
}
