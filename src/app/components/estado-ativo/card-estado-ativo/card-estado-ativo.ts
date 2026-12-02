import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { EstadoAtivoListagemModel } from '../anexos/estado-ativo.model';
import { classeEstado, formatarDuracao, rotuloEstado } from '../anexos/estado-ativo.util';

@Component({
  selector: 'app-card-estado-ativo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  templateUrl: './card-estado-ativo.html',
  styleUrl: './card-estado-ativo.scss',
})
export class CardEstadoAtivoComponent {
  readonly titulo = input<string>('Estado da Máquina');
  readonly subtitulo = input<string | null>(null);
  readonly estado = input<EstadoAtivoListagemModel | null>(null);
  readonly tempo = input<number>(0);
  readonly online = input<boolean>(true);
  readonly destaque = input<boolean>(false);

  readonly escolhido = output<EstadoAtivoListagemModel>();

  protected tipoEstado = computed(() => this.estado()?.tipoEstado ?? '');
  protected currentState = computed(() => rotuloEstado(this.tipoEstado()));
  protected variante = computed(() => classeEstado(this.tipoEstado()));
  protected duracao = computed(() => formatarDuracao(this.tempo()));

  /** Operador alocado no turno; cai para o gestor se não houver operador */
  protected operador = computed(() => {
    const aloc = this.estado()?.alocacaoOperacional;
    return aloc?.operador ?? aloc?.gestor ?? null;
  });

  abrir(): void {
    const atual = this.estado();
    if (atual) this.escolhido.emit(atual);
  }
}
