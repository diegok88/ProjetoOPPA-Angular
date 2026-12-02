import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';
import { ListOperadoresEficiencia } from './operation/list-operadores-eficiencia/list-operadores-eficiencia';
import { PeriodoEficiencia } from './operation/periodo-eficiencia/periodo-eficiencia';

@Component({
  selector: 'app-eficiencia-operacional',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, ListOperadoresEficiencia, PeriodoEficiencia],
  templateUrl: './eficiencia-operacional.html',
  styleUrl: './eficiencia-operacional.scss',
})
export class EficienciaOperacional {
  private route = inject(ActivatedRoute);

  protected gestorId = toSignal(this.route.paramMap.pipe(map((p) => p.get('gestorId') ?? '')), {
    initialValue: this.route.snapshot.paramMap.get('gestorId') ?? '',
  });

  protected temGestor = computed(() => !!this.gestorId());
}
