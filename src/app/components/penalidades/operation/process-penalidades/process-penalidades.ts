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
  CONFIRMAR_INATIVAR,
} from '../../../../entities/dialogo-confirmar.model';
import {
  FINALIZAR_CANCELAR,
  FINALIZAR_ERRO,
  FINALIZAR_ERRO_ACT,
  FINALIZAR_SUCESSO,
} from '../../../../entities/dialogo-finalizar.model';
import { Bloqueado } from '../../../bloqueado/bloqueado';
import { AuthService } from '../../../../services/auth.service';

import { DataProcessPenalidades } from '../../../../constants/data-process.const';
import { PenalidadesService } from '../../../../services/penalidades.service';
import {
  INICIALIZAR_PENALIDADES_ENTITY,
  PenalidadeModel,
  SituacaoPenalidade,
  TipoPenalidade,
  TipoPenalidadeType,
} from '../../../../entities/penalidades.model';

@Component({
  selector: 'app-process-penalidades',
  imports: [FormsModule, MatButtonModule, Bloqueado],
  templateUrl: './process-penalidades.html',
  styles: ``,
})
export class ProcessPenalidades implements OnInit {
  private confirmarService = inject(DialogConfirmarService);
  private finalizarService = inject(DialogFinalizarService);
  private penalidadesService = inject(PenalidadesService);
  private authService = inject(AuthService);

  protected listaProcessoSignal = signal<ConfigProcess | null>(null);

  public operacaoAtual = input<OperationType | undefined>();
  public registroAtual = input<RecordType | undefined>();
  public buscar = input<PenalidadeModel>(INICIALIZAR_PENALIDADES_ENTITY());
  public onMudarOperacao = output<OperationType>();

  protected isStatus = computed(() => this.registroAtual() === RecordMap.STATUS && !!this.buscar());
  protected isSituacao = computed(
    () => this.registroAtual() === RecordMap.SITUACAO && this.buscar(),
  );
  protected isEliminar = computed(
    () => this.registroAtual() === RecordMap.ELIMINAR && this.buscar(),
  );
  protected isAtivo = computed(() => this.buscar().status === true);
  protected isCancelar = computed(
    () => this.buscar().situacaoPenalidade === SituacaoPenalidade.CANCELADA.valor,
  );
  protected isFinalizado = computed(
    () =>
      this.buscar().situacaoPenalidade === SituacaoPenalidade.FINALIZADA.valor && this.isSituacao(),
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

  protected exibirTipoPenalidade(tipo: TipoPenalidadeType): string {
    return Object.values(TipoPenalidade).find((item) => item.valor === tipo)?.label ?? tipo;
  }

  protected identificar(): string {
    return this.exibirTipoPenalidade(this.buscar().tipoPenalidade);
  }

  protected carregar() {
    const empresa = this.authService.getPerfil()?.empresaId;
    const campos = 'id,codigo,tipoPenalidade,situacaoPenalidade,dataInicial,dataFinal,status';
    const query = `empresaId=${empresa}&campos=${campos}`;
    return this.penalidadesService.listar(query);
  }

  protected carregarContador() {
    return this.penalidadesService.counter();
  }

  protected executar(event: Event): void {
    event.preventDefault();

    if (this.isEliminar() && this.isAtivo()) {
      this.finalizarService.finalizar({
        ...FINALIZAR_ERRO_ACT,
        operacao: 'Eliminação da penalidade',
        dados: this.identificar(),
      });
      return;
    }

    const id = this.buscar().id!;

    if (this.isSituacao()) {
      this.confirmarService
        .confirmar({
          ...(this.isCancelar() ? CONFIRMAR_EXECUCAO : CONFIRMAR_CANCELAMENTO),
          entidade: 'penalidade',
          dados: this.identificar(),
          acao: () => this.penalidadesService.atualizarSituacao(id),
        })
        .subscribe((confirmado) => {
          if (confirmado === 'finalizado') {
            this.onMudarOperacao.emit(OperationMap.REGISTRO);
            this.finalizarService.finalizar({
              ...FINALIZAR_SUCESSO,
              operacao: this.isCancelar() ? 'Execução da penalidade' : 'Cancelamento da penalidade',
              dados: this.identificar(),
            });
          } else if (confirmado === 'erro') {
            this.finalizarService.finalizar({
              ...FINALIZAR_ERRO,
              operacao: this.isCancelar() ? 'Execução da penalidade' : 'Cancelamento da penalidade',
              dados: this.identificar(),
              erros: this.finalizarService.ultimosErros(),
            });
          } else {
            this.finalizarService.finalizar({
              ...FINALIZAR_CANCELAR,
              operacao: this.isCancelar() ? 'Execução da penalidade' : 'Cancelamento da penalidade',
              dados: this.identificar(),
            });
          }
        });
    } else if (this.isStatus()) {
      this.confirmarService
        .confirmar({
          ...(this.isAtivo() ? CONFIRMAR_INATIVAR : CONFIRMAR_ATIVAR),
          entidade: 'penalidade',
          dados: this.identificar(),
          acao: () =>
            this.isAtivo()
              ? this.penalidadesService.inativar(id)
              : this.penalidadesService.ativar(id),
        })
        .subscribe((confirmado) => {
          if (confirmado === 'finalizado') {
            this.onMudarOperacao.emit(OperationMap.REGISTRO);
            this.carregar().subscribe();
            this.carregarContador().subscribe();
            this.finalizarService.finalizar({
              ...FINALIZAR_SUCESSO,
              operacao: this.isAtivo() ? 'Inativação da penalidade' : 'Ativação da penalidade',
              dados: this.identificar(),
            });
          } else if (confirmado === 'erro') {
            this.finalizarService.finalizar({
              ...FINALIZAR_ERRO,
              operacao: this.isAtivo() ? 'Inativação da penalidade' : 'Ativação da penalidade',
              dados: this.identificar(),
              erros: this.finalizarService.ultimosErros(),
            });
          } else {
            this.finalizarService.finalizar({
              ...FINALIZAR_CANCELAR,
              operacao: this.isAtivo() ? 'Inativação da penalidade' : 'Ativação da penalidade',
              dados: this.identificar(),
            });
          }
        });
    } else if (this.isEliminar()) {
      this.confirmarService
        .confirmar({
          ...CONFIRMAR_ELIMINAR,
          entidade: 'penalidade',
          dados: this.identificar(),
          acao: () => this.penalidadesService.deletar(id),
        })
        .subscribe((confirmado) => {
          if (confirmado === 'finalizado') {
            this.carregar().subscribe();
            this.carregarContador().subscribe();
            this.finalizarService.finalizar({
              ...FINALIZAR_SUCESSO,
              operacao: 'Eliminação da penalidade',
              dados: this.identificar(),
            });
            this.onMudarOperacao.emit(OperationMap.SUB_LISTA);
          } else if (confirmado === 'erro') {
            this.finalizarService.finalizar({
              ...FINALIZAR_ERRO,
              operacao: 'Eliminação da penalidade',
              dados: this.identificar(),
              erros: this.finalizarService.ultimosErros(),
            });
          } else {
            this.finalizarService.finalizar({
              ...FINALIZAR_CANCELAR,
              operacao: 'Eliminação da penalidade',
              dados: this.identificar(),
            });
          }
        });
    }
  }

  protected carregarRegistro(registro: RecordType): void {
    const carregar = DataProcessPenalidades.find((r) => r.processo === registro)!;
    this.listaProcessoSignal.set(carregar);
  }
}
