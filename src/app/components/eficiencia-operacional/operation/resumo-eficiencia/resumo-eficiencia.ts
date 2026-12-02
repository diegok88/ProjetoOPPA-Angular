import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { catchError, combineLatest, finalize, of, switchMap } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { EficienciaGestorTotal } from '../../anexos/eficiencia-operacional.model';
import { EficienciaOperacionalService } from '../../anexos/eficiencia-operacional.service';
import { PainelEficiencia } from '../painel-eficiencia/painel-eficiencia';

@Component({
  selector: 'app-resumo-eficiencia',
  imports: [PainelEficiencia, MatButtonModule, MatIconModule],
  templateUrl: './resumo-eficiencia.html',
  styleUrl: './resumo-eficiencia.scss',
})
export class ResumoEficiencia {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private eficienciaService = inject(EficienciaOperacionalService);
  private destroyRef = inject(DestroyRef);

  protected gestorId = toSignal(
    this.route.parent!.paramMap.pipe(map((p) => p.get('gestorId') ?? '')),
    { initialValue: this.route.parent!.snapshot.paramMap.get('gestorId') ?? '' },
  );

  protected periodo = this.eficienciaService.periodoEficiencia;
  protected carregando = signal<boolean>(true);
  protected total = signal<EficienciaGestorTotal | null>(null);

  protected subtitulo = computed(() => {
    const dado = this.total();
    if (!dado) return '';

    return `${dado.qtdOperadores} operadores · ${dado.qtdOperadoresComRegistro} com registro · ${dado.qtdRegistros} lançamentos`;
  });

  constructor() {
    combineLatest([
      toObservable(this.gestorId),
      toObservable(this.eficienciaService.periodoEficiencia),
    ])
      .pipe(
        switchMap(([gestorId]) => {
          if (!gestorId) {
            this.carregando.set(false);
            return of(null);
          }

          this.carregando.set(true);

          return this.eficienciaService.buscarTotalGestor(gestorId).pipe(
            catchError(() => of(null)),
            finalize(() => this.carregando.set(false)),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((dado) => this.total.set(dado));
  }

  protected abrirRegistros(): void {
    this.router.navigate([
      '/dashboard-user/eficiencia-operacional/gestor',
      this.gestorId(),
      'registros',
    ]);
  }
}
