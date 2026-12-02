import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { catchError, combineLatest, finalize, of, switchMap } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { PainelEficiencia } from '../painel-eficiencia/painel-eficiencia';
import { EficienciaOperacionalService } from '../../anexos/eficiencia-operacional.service';
import {
  EficienciaConsolidada,
  EficienciaOperadorResumo,
} from '../../anexos/eficiencia-operacional.model';

@Component({
  selector: 'app-operador-eficiencia',
  imports: [PainelEficiencia, MatButtonModule, MatIconModule],
  templateUrl: './operador-eficiencia.html',
  styleUrl: './operador-eficiencia.scss',
})
export class OperadorEficiencia {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private eficienciaService = inject(EficienciaOperacionalService);
  private destroyRef = inject(DestroyRef);

  protected operadorId = toSignal(this.route.paramMap.pipe(map((p) => p.get('operadorId') ?? '')), {
    initialValue: this.route.snapshot.paramMap.get('operadorId') ?? '',
  });

  protected gestorId = toSignal(
    this.route.parent!.paramMap.pipe(map((p) => p.get('gestorId') ?? '')),
    { initialValue: this.route.parent!.snapshot.paramMap.get('gestorId') ?? '' },
  );

  protected periodo = this.eficienciaService.periodoEficiencia;
  protected carregando = signal<boolean>(true);
  protected consolidado = signal<EficienciaConsolidada | null>(null);
  protected operadores = signal<EficienciaOperadorResumo[]>([]);

  protected operador = computed<EficienciaOperadorResumo | null>(() => {
    const id = this.operadorId();
    return this.operadores().find((o) => o.operadorId === id) ?? null;
  });

  protected subtitulo = computed(() => {
    const dado = this.consolidado();
    if (!dado) return '';

    const cracha = this.operador()?.cracha;
    const prefixo = cracha ? `Crachá ${cracha} · ` : '';

    return `${prefixo}${dado.qtdRegistros} registros · ${dado.qtdDias} dias`;
  });

  constructor() {
    combineLatest([
      toObservable(this.operadorId),
      toObservable(this.eficienciaService.periodoEficiencia),
    ])
      .pipe(
        switchMap(([operadorId]) => {
          if (!operadorId) {
            this.carregando.set(false);
            return of(null);
          }

          this.carregando.set(true);

          return this.eficienciaService.buscarConsolidado(operadorId).pipe(
            catchError(() => of(null)),
            finalize(() => this.carregando.set(false)),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((dado) => this.consolidado.set(dado));

    combineLatest([
      toObservable(this.gestorId),
      toObservable(this.eficienciaService.periodoEficiencia),
    ])
      .pipe(
        switchMap(([gestorId]) =>
          gestorId
            ? this.eficienciaService
                .listarOperadores(gestorId)
                .pipe(catchError(() => of([] as EficienciaOperadorResumo[])))
            : of([] as EficienciaOperadorResumo[]),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((lista) => this.operadores.set(lista));
  }

  protected abrirRegistros(): void {
    this.router.navigate([
      '/dashboard-user/eficiencia-operacional/gestor',
      this.gestorId(),
      'operador',
      this.operadorId(),
      'registros',
    ]);
  }

  protected voltar(): void {
    this.router.navigate(['/dashboard-user/eficiencia-operacional/gestor', this.gestorId()]);
  }
}
