import { Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { catchError, combineLatest, finalize, of, switchMap } from 'rxjs';
import { EficienciaOperadorResumo } from '../../anexos/eficiencia-operacional.model';
import { EficienciaOperacionalService } from '../../anexos/eficiencia-operacional.service';

@Component({
  selector: 'app-list-operadores-eficiencia',
  imports: [RouterLink, RouterLinkActive, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './list-operadores-eficiencia.html',
  styleUrl: './list-operadores-eficiencia.scss',
})
export class ListOperadoresEficiencia {
  private eficienciaService = inject(EficienciaOperacionalService);
  private destroyRef = inject(DestroyRef);

  public gestorId = input<string>('');

  protected busca = signal<string>('');
  protected carregando = signal<boolean>(true);
  protected operadores = signal<EficienciaOperadorResumo[]>([]);

  protected periodo = this.eficienciaService.periodoEficiencia;

  constructor() {
    combineLatest([
      toObservable(this.gestorId),
      toObservable(this.eficienciaService.periodoEficiencia),
    ])
      .pipe(
        switchMap(([gestorId]) => {
          if (!gestorId) {
            this.carregando.set(false);
            return of([] as EficienciaOperadorResumo[]);
          }

          this.carregando.set(true);

          return this.eficienciaService.listarOperadores(gestorId).pipe(
            catchError(() => of([] as EficienciaOperadorResumo[])),
            finalize(() => this.carregando.set(false)),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((lista) => this.operadores.set(lista));
  }

  protected filtrados = computed<EficienciaOperadorResumo[]>(() => {
    const termo = this.busca().trim().toLowerCase();
    const lista = this.operadores();

    if (!termo) return lista;

    return lista.filter(
      (o) => (o.nome ?? '').toLowerCase().includes(termo) || String(o.cracha ?? '').includes(termo),
    );
  });

  protected resumo = computed(() => {
    const lista = this.operadores();

    return {
      operadores: lista.length,
      comRegistro: lista.filter((o) => o.qtdRegistros > 0).length,
      media: (() => {
        const registros = lista.reduce((acc, o) => acc + o.qtdRegistros, 0);
        const soma = lista.reduce((acc, o) => acc + o.eficTotalSoma, 0);
        return registros > 0 ? Math.round((soma / registros) * 100) / 100 : 0;
      })(),
    };
  });

  protected filtrar(evento: Event): void {
    this.busca.set((evento.target as HTMLInputElement).value);
  }

  protected ordem(operador: EficienciaOperadorResumo): number {
    return Math.round(operador.eficTotalMedia * 100) / 100;
  }
}
