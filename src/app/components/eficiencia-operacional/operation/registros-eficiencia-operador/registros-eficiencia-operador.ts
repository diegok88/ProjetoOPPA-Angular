import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { catchError, combineLatest, finalize, of, switchMap } from 'rxjs';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { EficienciaOperacionalService } from '../../anexos/eficiencia-operacional.service';
import {
  EficienciaOperadorResumo,
  RegistroEficiencia,
} from '../../anexos/eficiencia-operacional.model';
import { HmsPipe } from '../../../../pipes/formatar-segundos.pipe';

@Component({
  selector: 'app-registros-eficiencia-operador',
  imports: [MatTableModule, MatIconModule, MatButtonModule, HmsPipe],
  templateUrl: './registros-eficiencia-operador.html',
  styleUrl: './registros-eficiencia-operador.scss',
})
export class RegistrosEficienciaOperador {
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
  protected registros = signal<RegistroEficiencia[]>([]);
  protected operadores = signal<EficienciaOperadorResumo[]>([]);

  protected colunas = [
    'codigo',
    'dia',
    'produzindo',
    'falha',
    'parada',
    'falta',
    'atraso',
    'antecipado',
    'advertencia',
    'suspensao',
    'desFalha',
    'total',
  ];

  protected totalPeriodo = computed(
    () =>
      Math.round(this.registros().reduce((acc, r) => acc + Number(r.eficTotal ?? 0), 0) * 100) /
      100,
  );

  protected titulo = computed(() =>
    this.operadorId() ? 'Registros Diários do Operador' : 'Registros de Eficiência da Equipe',
  );

  protected nomeOperador = computed(() => {
    const id = this.operadorId();
    if (!id) return null;

    return this.operadores().find((o) => o.operadorId === id)?.nome ?? null;
  });

  constructor() {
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

    combineLatest([
      toObservable(this.operadorId),
      toObservable(this.gestorId),
      toObservable(this.eficienciaService.periodoEficiencia),
    ])
      .pipe(
        switchMap(([operadorId, gestorId]) => {
          this.carregando.set(true);

          if (operadorId) {
            return this.eficienciaService.listarRegistros(operadorId, []).pipe(
              map((res) => res?.dados ?? []),
              catchError(() => of([] as RegistroEficiencia[])),
              finalize(() => this.carregando.set(false)),
            );
          }

          if (!gestorId) {
            this.carregando.set(false);
            return of([] as RegistroEficiencia[]);
          }

          return this.eficienciaService.listarOperadores(gestorId).pipe(
            switchMap((lista) => {
              const ids = lista.map((o) => o.operadorId);

              return ids.length
                ? this.eficienciaService.listarRegistros(null, ids)
                : of({ dados: [] } as { dados: RegistroEficiencia[] });
            }),
            map((res) => res?.dados ?? []),
            catchError(() => of([] as RegistroEficiencia[])),
            finalize(() => this.carregando.set(false)),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((lista) => this.registros.set(lista));
  }

  protected nomePorId(operadorId: string): string {
    return (
      this.operadores().find((o) => o.operadorId === operadorId)?.nome ?? operadorId.slice(0, 8)
    );
  }

  protected numero(valor: number | string | null | undefined): number {
    const convertido = Number(valor ?? 0);
    return Number.isFinite(convertido) ? convertido : 0;
  }

  protected totalNegativo(valor: number | string | null | undefined): boolean {
    return this.numero(valor) < 0;
  }

  protected voltar(): void {
    const operadorId = this.operadorId();

    if (operadorId) {
      this.router.navigate([
        '/dashboard-user/eficiencia-operacional/gestor',
        this.gestorId(),
        'operador',
        operadorId,
      ]);
      return;
    }

    this.router.navigate(['/dashboard-user/eficiencia-operacional/gestor', this.gestorId()]);
  }
}
