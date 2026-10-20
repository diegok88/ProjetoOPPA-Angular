import { Component, computed, inject, input, OnInit, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { DialogConfirmarService } from '../../../../services/dialog-confirmar.service';
import { DialogFinalizarService } from '../../../../services/dialog-finalizar.service';
import { ConfigProcess } from '../../../../interfaces/config-process.interface';
import {
  OperationMap,
  OperationType,
  RecordMap,
  RecordType,
} from '../../../../constants/operation-map.const';
import {
  CONFIRMAR_ATIVAR,
  CONFIRMAR_CANCELAMENTO,
  CONFIRMAR_ELIMINAR,
  CONFIRMAR_EXECUCAO,
} from '../../../../entities/dialogo-confirmar.model';
import {
  FINALIZAR_CANCELAR,
  FINALIZAR_ERRO,
  FINALIZAR_ERRO_ACT,
  FINALIZAR_SUCESSO,
} from '../../../../entities/dialogo-finalizar.model';
import { AuthService } from '../../../../services/auth.service';

import { DataProcessDispensas } from '../../../../constants/data-process.const';
import { DispensasService } from '../../../../services/dispensas.service';
import {
  DispensaModel,
  INICIALIZAR_DISPENSAS_ENTITY,
  SituacaoDispensa,
  TipoDispensaType,
  TipoDispensa,
} from '../../../../entities/dispensas.model';
import { Bloqueado } from '../../../bloqueado/bloqueado';

@Component({
  selector: 'app-process-dispensas',
  imports: [FormsModule, MatButtonModule, Bloqueado],
  templateUrl: './process-dispensas.html',
  styles: ``,
})
export class ProcessDispensas implements OnInit {
  private confirmarService = inject(DialogConfirmarService);
  private finalizarService = inject(DialogFinalizarService);
  private dispensasService = inject(DispensasService);
  private authService = inject(AuthService);

  protected listaProcessoSignal = signal<ConfigProcess | null>(null);

  public operacaoAtual = input<OperationType | undefined>();
  public registroAtual = input<RecordType | undefined>();
  public buscar = input<DispensaModel>(INICIALIZAR_DISPENSAS_ENTITY());
  public onMudarOperacao = output<OperationType>();

  protected isStatus = computed(() => this.registroAtual() === RecordMap.STATUS && this.buscar());
  protected isSituacao = computed(
    () => this.registroAtual() === RecordMap.SITUACAO && this.buscar(),
  );
  protected isEliminar = computed(
    () => this.registroAtual() === RecordMap.ELIMINAR && this.buscar(),
  );
  protected isAtivo = computed(() => this.buscar().status === true);
  protected isCancelar = computed(
    () => this.buscar().situacaoDispensa === SituacaoDispensa.CANCELADA.valor,
  );
  protected isFinalizado = computed(
    () => this.buscar().situacaoDispensa === SituacaoDispensa.FINALIZADA.valor && this.isSituacao(),
  );

  ngOnInit(): void {
    if (this.isSituacao()) {
      if (this.isCancelar()) {
        this.carregarRegistro(RecordMap.RETOMAR);
      } else {
        this.carregarRegistro(RecordMap.CANCELAR);
      }
    } else if (this.isStatus()) {
      if (this.isAtivo()) {
        this.carregarRegistro(RecordMap.INATIVAR);
      } else {
        this.carregarRegistro(RecordMap.ATIVAR);
      }
    } else {
      this.carregarRegistro(RecordMap.ELIMINAR);
    }
  }

  protected exibirTipoDispensa(tipo: TipoDispensaType): string {
    return Object.values(TipoDispensa).find((item) => item.valor === tipo)?.label ?? tipo;
  }

  protected identificar(): string {
    return this.exibirTipoDispensa(this.buscar().tipoDispensa);
  }

  protected carregar() {
    const empresa = this.authService.getPerfil()?.empresaId;
    const campos = 'id,codigo,tipoDispensa,situacaoDispensa,dataInicial,dataFinal,status';
    const query = `empresaId=${empresa}&campos=${campos}`;
    return this.dispensasService.listar(query);
  }

  protected carregarContador() {
    return this.dispensasService.counter();
  }

  protected executar(event: Event): void {
    event.preventDefault();

    const ativado = this.buscar().status === true;

    if (this.isEliminar() && ativado) {
      this.finalizarService.finalizar({
        ...FINALIZAR_ERRO_ACT,
        operacao: 'Eliminação da dispensa',
        dados: this.identificar(),
      });
      return;
    }

    const id = this.buscar().id!;

    if (this.isSituacao()) {
      this.confirmarService
        .confirmar({
          ...(this.isCancelar() ? CONFIRMAR_EXECUCAO : CONFIRMAR_CANCELAMENTO),
          entidade: 'dispensa',
          dados: this.identificar(),
          acao: () => this.dispensasService.atualizarSituacao(id!),
        })
        .subscribe((confirmado) => {
          if (confirmado === 'finalizado') {
            this.onMudarOperacao.emit(OperationMap.REGISTRO);
            this.finalizarService.finalizar({
              ...FINALIZAR_SUCESSO,
              operacao: this.isCancelar() ? 'Execução da dispensa' : 'Cancelamento da dispensa',
              dados: this.identificar(),
            });
          } else if (confirmado === 'erro') {
            this.finalizarService.finalizar({
              ...FINALIZAR_ERRO,
              operacao: this.isCancelar() ? 'Execução da dispensa' : 'Cancelamento da dispensa',
              dados: this.identificar(),
              erros: this.finalizarService.ultimosErros(),
            });
          } else {
            this.finalizarService.finalizar({
              ...FINALIZAR_CANCELAR,
              operacao: this.isCancelar() ? 'Execução da dispensa' : 'Cancelamento da dispensa',
              dados: this.identificar(),
            });
          }
        });
    } else if (this.isStatus()) {
      this.confirmarService
        .confirmar({
          ...CONFIRMAR_ATIVAR,
          entidade: 'dispensa',
          dados: this.identificar(),
          acao: () =>
            this.isAtivo() ? this.dispensasService.inativar(id) : this.dispensasService.ativar(id),
        })
        .subscribe((confirmado) => {
          if (confirmado === 'finalizado') {
            this.onMudarOperacao.emit(OperationMap.REGISTRO);
            this.carregar().subscribe();
            this.carregarContador().subscribe();
            this.finalizarService.finalizar({
              ...FINALIZAR_SUCESSO,
              operacao: this.isAtivo() ? 'Inativação da dispensa' : 'Ativação da dispensa',
              dados: this.identificar(),
            });
          } else if (confirmado === 'erro') {
            this.finalizarService.finalizar({
              ...FINALIZAR_ERRO,
              operacao: this.isAtivo() ? 'Inativação da dispensa' : 'Ativação da dispensa',
              dados: this.identificar(),
              erros: this.finalizarService.ultimosErros(),
            });
          } else {
            this.finalizarService.finalizar({
              ...FINALIZAR_CANCELAR,
              operacao: this.isAtivo() ? 'Inativação da dispensa' : 'Ativação da dispensa',
              dados: this.identificar(),
            });
          }
        });
    } else if (this.isEliminar()) {
      this.confirmarService
        .confirmar({
          ...CONFIRMAR_ELIMINAR,
          entidade: 'dispensa',
          dados: this.identificar(),
          acao: () => this.dispensasService.deletar(id!),
        })
        .subscribe((confirmado) => {
          if (confirmado === 'finalizado') {
            this.carregar().subscribe();
            this.carregarContador().subscribe();
            this.finalizarService.finalizar({
              ...FINALIZAR_SUCESSO,
              operacao: 'Eliminação da dispensa',
              dados: this.identificar(),
            });
            this.onMudarOperacao.emit(OperationMap.SUB_LISTA);
          } else if (confirmado === 'erro') {
            this.finalizarService.finalizar({
              ...FINALIZAR_ERRO,
              operacao: 'Eliminação da dispensa',
              dados: this.identificar(),
              erros: this.finalizarService.ultimosErros(),
            });
          } else {
            this.finalizarService.finalizar({
              ...FINALIZAR_CANCELAR,
              operacao: 'Eliminação da dispensa',
              dados: this.identificar(),
            });
          }
        });
    }
  }

  protected carregarRegistro(registro: RecordType): void {
    const carregar = DataProcessDispensas.find((r) => r.processo === registro)!;
    this.listaProcessoSignal.set(carregar);
  }
}
