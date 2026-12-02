import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-sem-ativos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  templateUrl: './sem-ativos.html',
  styleUrl: './sem-ativos.scss',
})
export class SemAtivos {
  readonly imagem = input<string>('images/robotic-arm-empty.png');
  readonly imagemAlt = input<string>('Ativo');

  readonly titulo = input<string>('Nenhum ativo em execução');
  readonly descricao = input<string>(
    'Assim que um ativo receber estado neste setor, ele aparece aqui.',
  );
}
