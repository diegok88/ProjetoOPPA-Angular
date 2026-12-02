import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CompetenciaSetorialGestorService } from '../anexos/competencia-setorial-gestor.service';

@Component({
  selector: 'app-sem-setor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  templateUrl: './sem-setor.html',
  styleUrl: './sem-setor.scss',
})
export class SemSetor {
  private readonly service = inject(CompetenciaSetorialGestorService);

  protected setores = computed(() => this.service.totalSetores());
  protected ativos = computed(() => this.service.totalAtivos());
  protected produzindo = computed(() => this.service.totalProduzindo());
  protected falhas = computed(() => this.service.totalFalhas());
}
