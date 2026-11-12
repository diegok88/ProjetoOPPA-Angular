import { Component, computed, inject, input, output, signal } from '@angular/core';
import { DialogConfirmarService } from '../../../../services/dialog-confirmar.service';
import { DialogFinalizarService } from '../../../../services/dialog-finalizar.service';
import {
  AlertaAlocacaoOperacionalModel,
  AlocacaoOperacionalForm,
  AlocacaoOperacionalModel,
  AlocacaoOperacionalType,
  AlocacaoOperacionalUpdate,
  CamposAlocacaoOperacional,
  ErrorAlocacaoOperacionalType,
  getErrorAlocacaoOperacionalMessage,
  INICIALIZAR_ALOCACAO_OPERACIONAL_ENTITY,
  INICIALIZAR_ALOCACAO_OPERACIONAL_FORMS,
  SituacaoAlocacao,
} from '../../../../entities/alocacao-operacional.model';
import { OperationMap, OperationType } from '../../../../constants/operation-map.const';
import { FormatarCampos } from '../../../../constants/capitalize-first.const';
import {
  FINALIZAR_ALERTA,
  FINALIZAR_CANCELAR,
  FINALIZAR_ERRO,
  FINALIZAR_ERRO_ALT,
  FINALIZAR_ERRO_FORM,
  FINALIZAR_SUCESSO,
} from '../../../../entities/dialogo-finalizar.model';
import {
  CONFIRMAR_ATUALIZAR,
  CONFIRMAR_CADASTRAR,
  CONFIRMAR_INDISPONIVEL,
} from '../../../../entities/dialogo-confirmar.model';
import { AlocacaoOperacionalService } from '../../../../services/alocacao-operacional.service';
import { CompetenciaOperacionalModel } from '../../../../entities/competencia-operacional.model';
import { CompetenciaOperacionalService } from '../../../../services/competencia-operacional.service';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { firstValueFrom } from 'rxjs';

interface ItemAlocacao {
  operacao: OperationType;
  item?: string;
}

@Component({
  selector: 'app-form-alocacao-operacional',
  imports: [FormsModule, MatFormFieldModule, MatSelectModule, MatButtonModule],
  templateUrl: './form-alocacao-operacional.html',
  styles: ``,
})
export class FormAlocacaoOperacional {
  /* MODAIS DE CONFIRMAÇÃO E VALIDAÇÃO */
  private confirmarService = inject(DialogConfirmarService);
  private finalizarService = inject(DialogFinalizarService);

  /* INJEÇÃO DE SERVICE */
  private alocOperService = inject(AlocacaoOperacionalService);
  private compOperService = inject(CompetenciaOperacionalService);

  protected operadorCompOper = this.compOperService.listarCompetencias;

  /* ENTRADA E SAIDA DE DADOS DO COMPONENTE */
  public operacaoAtual = input<OperationType>();
  public alocacao = input<AlocacaoOperacionalModel>(INICIALIZAR_ALOCACAO_OPERACIONAL_ENTITY());
  public onMudarOperacao = output<ItemAlocacao>();

  private isAlocar = signal<boolean>(true);

  /* MODELO DE ENTRADA DE DADOS DO FORMS */
  protected alocacaoOperacionalModel = signal<AlocacaoOperacionalForm>(
    INICIALIZAR_ALOCACAO_OPERACIONAL_FORMS(),
  );

  /* LISTA DE OPÇÕES DO SELECT - DERIVADA DAS CONSTANTES NO ARQUIVO model.ts */

  protected operadorOptions = computed(() =>
    (this.operadorCompOper() ?? []).map((c: CompetenciaOperacionalModel) => ({
      value: c.operadorId,
      viewValue: `${c.operador?.cracha} - ${c.operador?.nome}`,
    })),
  );

  protected isDisponivel = computed(
    () =>
      this.alocacao().situacao === SituacaoAlocacao.DISPONIVEL.valor &&
      this.operacaoAtual() === OperationMap.CADASTRAR &&
      this.isAlocar(),
  );

  /* VALIDAÇÕES DO MODELO */
  protected isAtualizar = computed(() => this.operacaoAtual() === OperationMap.REGISTRO);

  protected isAlerta = signal<boolean>(false);
  protected formSubmitted = signal<boolean>(false);
  protected touchedSubmitted = signal<boolean>(false);
  protected fieldTouched = signal<Record<string, boolean>>({});

  /* SIGNAL UNICO COM TODOS OS ERROS */
  protected erros = computed<Record<string, ErrorAlocacaoOperacionalType>>(() => {
    return CamposAlocacaoOperacional.reduce(
      (acc, campo) => {
        const touched = this.fieldTouched()[campo as string] ?? false;
        const submitted = this.formSubmitted();
        let erro: ErrorAlocacaoOperacionalType = null;
        if (touched || submitted) {
          const value = (this.alocacaoOperacionalModel()[campo] ?? '')
            .toString()
            .trim()
            .toUpperCase();
          if (!value) {
            erro = `empty${FormatarCampos(campo)}` as ErrorAlocacaoOperacionalType;
          }
        }
        return { ...acc, [campo]: erro };
      },
      {} as Record<string, ErrorAlocacaoOperacionalType>,
    );
  });

  /* FUNÇÃO QUE RETORNA O ERRO DE ACORDO COM OS ESPECIFICADOS NO MODEL */
  protected obterErro(campo: AlocacaoOperacionalType): string {
    return getErrorAlocacaoOperacionalMessage(this.erros()[campo] ?? null);
  }

  /* FUNÇÃO DE VALIDAÇÃO DO FORMULARIO */
  protected isFormValid = computed(() => {
    const erros = { ...this.erros() };
    return CamposAlocacaoOperacional.every((campo) => erros[campo as string] === null);
  });

  /* FUNÇÃO DINAMICA QUE IDENTIFICA QUANDO O CAMPO FOI TOCADO */
  protected onBlur(field: AlocacaoOperacionalType): void {
    if (!field) return;
    this.touchedSubmitted.set(true);
    this.fieldTouched.update((state) => ({
      ...state,
      [field]: true,
    }));
  }

  /* GETTER DA ENTIDADE */
  protected getField(field: keyof AlocacaoOperacionalForm) {
    const valor = this.alocacaoOperacionalModel()[field];
    return valor ?? '';
  }

  /* SETTER DA ENTIDADE */
  protected setField(field: keyof AlocacaoOperacionalForm, value: any): void {
    this.alocacaoOperacionalModel.update((model) => ({ ...model, [field]: value }));
  }

  ngOnInit(): void {
    this.carregarCompetenciaOperacional().subscribe();
  }

  private carregarCompetenciaOperacional() {
    const ativo = this.alocacao().tagAtivo?.ativo.id;
    const query = `ativoId=${ativo}&status=${true}&gestor=${true}&incluir=${'operador_parcial'}&decisao=${'alocacao_sel'}`;
    return this.compOperService.listar(query);
  }

  /* FUNÇÃO DE VERIFICAÇÃO DA QUANTIDADE DE ATIVOS QUE O OPERADOR ESTA ALOCADO
    - apenas para alerta de informação.
    - não interfere no cadastro.
  */
  private verificarRegistro(query: string) {
    return this.alocOperService.verificarAlocacao(query);
  }

  /* FUNÇÃO DE CADASTRO DO OPERADOR DE ALOCAÇÃO:
    - cadastra o operador na tag que foi selecionada.
    - faz o cadastro e retorna para a tela inicial.
  */
  protected async executar(event: Event): Promise<void> {
    event.preventDefault();

    const dados = this.alocacao()!;
    const alocacao: AlocacaoOperacionalUpdate = {
      operadorId: this.alocacaoOperacionalModel().operadorId!,
      situacao: SituacaoAlocacao.ALOCADO.valor,
      alocadoEm: new Date(),
    };

    const operacaoInicial: ItemAlocacao = {
      operacao: OperationMap.INICIAL,
      item: dados.tagAtivo?.ativo.setorId,
    };

    if (this.isFormValid() && !this.isAtualizar()) {
      this.formSubmitted.set(true);
    }

    if (!this.isFormValid() && !this.isAtualizar()) {
      this.finalizarService.finalizar({
        ...FINALIZAR_ERRO_FORM,
        operacao: 'Cadastro da alocação operacional',
        dados: dados.tagAtivo?.descricao,
      });
      return;
    }

    if (!this.touchedSubmitted()) {
      this.finalizarService.finalizar({
        ...FINALIZAR_ERRO_ALT,
        operacao: 'Atualização da alocação operacional',
        dados: dados.tagAtivo?.descricao,
      });
      return;
    }

    let alerta: AlertaAlocacaoOperacionalModel;
    try {
      const query = `operadorId=${alocacao.operadorId!}&situacao=${SituacaoAlocacao.ALOCADO.valor}&status=${true}`;
      alerta = await firstValueFrom(this.verificarRegistro(query));
    } catch (error) {
      this.finalizarService.finalizar({
        ...FINALIZAR_ERRO,
        operacao: 'Operação de alocação operacional',
        dados: dados.tagAtivo?.descricao,
        erros: this.finalizarService.ultimosErros(),
      });
      return;
    }

    const temConflito = (alerta.alocacao ?? 0) > 0;

    if (!this.isAlerta() && temConflito) {
      this.finalizarService.finalizar({
        ...FINALIZAR_ALERTA,
        operacao: 'Operação de alocação operacional: ',
        dados: `Operador possui alocação: ${alerta.alocacao}`,
      });
      this.isAlerta.set(true);
      return;
    } else if (!this.isAlerta() && !temConflito) {
      this.isAlerta.set(true);
    }

    if (this.isAlerta()) {
      this.confirmarService
        .confirmar({
          ...CONFIRMAR_CADASTRAR,
          entidade: 'alocação operacional',
          dados: dados.tagAtivo?.descricao,
          acao: () => this.alocOperService.atualizar(dados.id!, alocacao),
        })
        .subscribe((confirmado) => {
          if (confirmado === 'finalizado') {
            this.finalizarService.finalizar({
              ...FINALIZAR_SUCESSO,
              operacao: 'Cadastro da alocação operacional',
              dados: dados.tagAtivo?.descricao,
            });
            this.onMudarOperacao.emit(operacaoInicial);
            this.isAlerta.set(false);
          } else if (confirmado === 'erro') {
            this.finalizarService.finalizar({
              ...FINALIZAR_ERRO,
              operacao: 'Cadastro da alocação operacional',
              dados: dados.tagAtivo?.descricao,
              erros: this.finalizarService.ultimosErros(),
            });
            this.isAlerta.set(false);
          } else {
            this.finalizarService.finalizar({
              ...FINALIZAR_CANCELAR,
              operacao: 'Cadastro da alocação operacional',
              dados: dados.tagAtivo?.descricao,
            });
            this.isAlerta.set(false);
          }
        });
    }
  }

  /* FUNÇÃO DE DECLARAÇÃO DE INDISPONIBILIDADE DE ALOCAÇÃO:
    - declara que o ativo da tag está indisponivel para cadastro.
    - faz o cadastro da indisponibilidade e retorna para a tela inicial.
  */
  protected executarIndisponibilidade(event: Event): void {
    event.preventDefault();

    const dados = this.alocacao()!;
    const indisponivel = {
      situacao: SituacaoAlocacao.INDISPONIVEL.valor,
      alocadoEm: new Date(),
    };
    const operacaoInicial: ItemAlocacao = {
      operacao: OperationMap.INICIAL,
      item: dados.tagAtivo?.ativo.setorId,
    };

    this.confirmarService
      .confirmar({
        ...CONFIRMAR_INDISPONIVEL,
        entidade: 'alocação operacional',
        dados: dados.tagAtivo?.descricao,
        acao: () => this.alocOperService.atualizar(dados.id!, indisponivel),
      })
      .subscribe((confirmado) => {
        if (confirmado === 'finalizado') {
          this.finalizarService.finalizar({
            ...FINALIZAR_SUCESSO,
            operacao: 'Atualização da alocação operacional',
            dados: dados.tagAtivo?.descricao,
          });
          this.onMudarOperacao.emit(operacaoInicial);
          this.isAlerta.set(false);
        } else if (confirmado === 'erro') {
          this.finalizarService.finalizar({
            ...FINALIZAR_ERRO,
            operacao: 'Atualização da alocação operacional',
            dados: dados.tagAtivo?.descricao,
            erros: this.finalizarService.ultimosErros(),
          });
          this.isAlerta.set(false);
        } else {
          this.finalizarService.finalizar({
            ...FINALIZAR_CANCELAR,
            operacao: 'Atualização da alocação operacional',
            dados: dados.tagAtivo?.descricao,
          });
          this.isAlerta.set(false);
        }
      });
  }

  /* FUNÇÃO DE DECLARAÇÃO DE ALOCAÇÃO:
    - declara que o ativo da tag está disponivel para cadastro.
    - faz a troca da tela para o formulario de escolha do operador.
  */
  protected cadastrarAlocacao(): void {
    this.isAlocar.set(false);
  }

  /* FUNÇÃO DE LIMPEZA DO CAMPO */
  protected clearField(field: keyof AlocacaoOperacionalForm): void {
    const valorAtual = this.alocacaoOperacionalModel()[field];
    const emptyValue = this.getEmptyValue(valorAtual);
    this.alocacaoOperacionalModel.update((model) => ({ ...model, [field]: emptyValue }));
  }

  /* FUNÇÃO PARA IDENTIFICAR O TIPO DE DADOS O CAMPO PERTENCE */
  private getEmptyValue(value: any): any {
    if (typeof value === 'string') return '';
    if (typeof value === 'number') return 0;
    if (typeof value === 'boolean') return false;
    return null;
  }
}
