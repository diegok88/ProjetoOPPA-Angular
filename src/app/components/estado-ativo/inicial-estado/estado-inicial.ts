import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-estado-inicial',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './estado-inicial.html',
  styleUrl: './estado-inicial.scss',
})
export class EstadoInicial {
  readonly icone = input<string>('dashboard_customize');
  readonly imagem = input<string | null>(null);
  readonly imagemAlt = input<string>('');
  readonly titulo = input<string>('');
  readonly descricao = input<string>('');
  readonly acaoRotulo = input<string>('');
  readonly acao = output<void>();
}
