import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { DialogConfirmarService } from '../../../../services/dialog-confirmar.service';
import { DialogFinalizarService } from '../../../../services/dialog-finalizar.service';
import { AlocacaoOperacionalService } from '../../../../services/alocacao-operacional.service';
import { ConfigProcess } from '../../../../interfaces/config-process.interface';
import {
  OperationMap,
  OperationType,
  RecordMap,
  RecordType,
} from '../../../../constants/operation-map.const';
import {
  AlocacaoOperacionalModel,
  AlocacaoOperacionalUpdate,
  CondicaoAlocacao,
  INICIALIZAR_ALOCACAO_OPERACIONAL_ENTITY,
  SituacaoAlocacao,
} from '../../../../entities/alocacao-operacional.model';
import {
  FINALIZAR_CANCELAR,
  FINALIZAR_ERRO,
  FINALIZAR_ERRO_FIN,
  FINALIZAR_SUCESSO,
} from '../../../../entities/dialogo-finalizar.model';
import { CONFIRMAR_FINALIZAR } from '../../../../entities/dialogo-confirmar.model';
import { DataProcessAlocacao } from '../../../../constants/data-process.const';

interface ItemAlocacao {
  operacao: OperationType;
  item?: string;
}

@Component({
  selector: 'app-process-alocacao-operacional',
  imports: [FormsModule, MatButtonModule],
  templateUrl: './process-alocacao-operacional.html',
  styles: ``,
})
export class ProcessAlocacaoOperacional {
  private confirmarService = inject(DialogConfirmarService);
  private finalizarService = inject(DialogFinalizarService);
  private alocOperService = inject(AlocacaoOperacionalService);

  protected listaProcessoSignal = signal<ConfigProcess | null>(null);

  public operacaoAtual = input<OperationType | undefined>();
  public registroAtual = input<RecordType | undefined>();
  public buscar = input<AlocacaoOperacionalModel>(INICIALIZAR_ALOCACAO_OPERACIONAL_ENTITY());
  public onMudarOperacao = output<ItemAlocacao>();

  protected isSituacao = computed(
    () => this.registroAtual() === RecordMap.SITUACAO && this.buscar(),
  );

  protected isFinalizado = computed(
    () => this.buscar().situacao === SituacaoAlocacao.FINALIZADO.valor && this.isSituacao(),
  );

  ngOnInit(): void {
    this.carregarRegistro(RecordMap.SITUACAO);
  }

  protected identificar(): string {
    return this.buscar().tagAtivo?.descricao!;
  }

  protected executar(event: Event): void {
    event.preventDefault();

    const dados = this.buscar()!;

    const finalizar =
      this.buscar().situacao === SituacaoAlocacao.FINALIZADO.valor ||
      this.buscar().situacao === SituacaoAlocacao.DISPONIVEL.valor;

    if (this.isSituacao() && finalizar) {
      this.finalizarService.finalizar({
        ...FINALIZAR_ERRO_FIN,
        operacao: 'Finalização da Alocação Operacional',
        dados: dados.tagAtivo?.descricao,
      });
      return;
    }

    let atualizarSituacao: AlocacaoOperacionalUpdate;
    if (dados.situacao === SituacaoAlocacao.INDISPONIVEL.valor) {
      atualizarSituacao = {
        situacao: SituacaoAlocacao.FINALIZADO.valor,
        condicao: CondicaoAlocacao.INDISPONIBILIDADE.valor,
        finalizadoEm: new Date(),
      };
    } else {
      atualizarSituacao = { situacao: SituacaoAlocacao.FINALIZADO.valor, finalizadoEm: new Date() };
    }

    const operacaoInicial: ItemAlocacao = {
      operacao: OperationMap.INICIAL,
      item: this.buscar().tagAtivo?.ativo.setorId,
    };

    if (this.isSituacao()) {
      this.confirmarService
        .confirmar({
          ...CONFIRMAR_FINALIZAR,
          entidade: 'alocação operacional',
          dados: dados.tagAtivo?.descricao,
          acao: () => this.alocOperService.atualizar(dados.id!, atualizarSituacao),
        })
        .subscribe((confirmado) => {
          if (confirmado === 'finalizado') {
            this.onMudarOperacao.emit(operacaoInicial);
            this.finalizarService.finalizar({
              ...FINALIZAR_SUCESSO,
              operacao: 'Finalização da Alocação Operacional',
              dados: dados.tagAtivo?.descricao,
            });
          } else if (confirmado === 'erro') {
            this.finalizarService.finalizar({
              ...FINALIZAR_ERRO,
              operacao: 'Finalização da Alocação Operacional',
              dados: dados.tagAtivo?.descricao,
              erros: this.finalizarService.ultimosErros(),
            });
          } else {
            this.finalizarService.finalizar({
              ...FINALIZAR_CANCELAR,
              operacao: 'Cancelamento da Alocação Operacional',
              dados: dados.tagAtivo?.descricao,
            });
          }
        });
    }
  }

  protected carregarRegistro(registro: RecordType): void {
    let registros: string;
    if (registro === RecordMap.SITUACAO) registros = 'finalizar';
    const carregar = DataProcessAlocacao.find((r) => r.processo === registros)!;
    this.listaProcessoSignal.set(carregar);
  }
}
