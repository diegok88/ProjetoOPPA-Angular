import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { ListSetores } from './list-setores/list-setores';
import { CompetenciaSetorialGestorService } from './anexos/competencia-setorial-gestor.service';

@Component({
  selector: 'app-estado-ativo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListSetores, RouterOutlet],
  templateUrl: './estado-ativo.html',
  styleUrl: './estado-ativo.scss',
})
export class EstadoAtivo {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly setoresService = inject(CompetenciaSetorialGestorService);

  private readonly navegacao = toSignal(
    this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd)),
    { initialValue: null },
  );

  protected readonly setorId = computed(() => {
    this.navegacao();
    return this.route.firstChild?.snapshot.paramMap.get('setorId') ?? '';
  });

  protected readonly totalSetores = computed(() => this.setoresService.totalSetores());

  protected readonly totalAtivos = computed(() => this.setoresService.totalAtivos());
}
