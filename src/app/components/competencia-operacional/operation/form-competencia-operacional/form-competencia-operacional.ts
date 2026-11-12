import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { DialogConfirmarService } from '../../../../services/dialog-confirmar.service';
import { DialogFinalizarService } from '../../../../services/dialog-finalizar.service';
import { CompetenciaOperacionalService } from '../../../../services/competencia-operacional.service';
import { AtivosService } from '../../../../services/ativos.service';
import { OperationType } from '../../../../constants/operation-map.const';
import {
  CamposCompetenciaOperacional,
  CompetenciaOperacionalForm,
  CompetenciaOperacionalModel,
  CompetenciaOperacionalType,
  ErrorCompetenciaOperacionalType,
  getErrorCompetenciaOperacionalMessage,
  INICIALIZAR_COMPETENCIA_OPERACIONAL_FORMS,
} from '../../../../entities/competencia-operacional.model';
import { AtivosModel } from '../../../../entities/ativos.model';
import { FormatarCampos } from '../../../../constants/capitalize-first.const';
import {
  FINALIZAR_CANCELAR,
  FINALIZAR_ERRO,
  FINALIZAR_ERRO_FORM,
  FINALIZAR_SUCESSO,
} from '../../../../entities/dialogo-finalizar.model';
import {
  CONFIRMAR_CADASTRAR,
  CONFIRMAR_INATIVAR,
} from '../../../../entities/dialogo-confirmar.model';
import { Subscription, timer } from 'rxjs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

interface Forms {
  operadorId: string;
  ativoId: string;
}

@Component({
  selector: 'app-form-competencia-operacional',
  imports: [
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTableModule,
    MatIconModule,
    MatSelectModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './form-competencia-operacional.html',
  styles: `
    th.mat-mdc-header-cell:nth-child(1),
    td.mdc-data-table__cell:nth-child(1) {
      width: 15%;
    }

    th.mat-mdc-header-cell:nth-child(3),
    td.mdc-data-table__cell:nth-child(3) {
      width: 15%;
    }

    th.mat-mdc-header-cell:nth-child(4),
    td.mdc-data-table__cell:nth-child(4) {
      width: 20%;
    }
  `,
})
export class FormCompetenciaOperacional {
  /* MODAIS DE CONFIRMAÇÃO E VALIDAÇÃO */
  private confirmarService = inject(DialogConfirmarService);
  private finalizarService = inject(DialogFinalizarService);

  /* SERVIÇO DE COMUNICAÇÃO COM O BACKEND */
  private competenciaOperacionalService = inject(CompetenciaOperacionalService);

  /* DADOS RETORNADOS DO SERVICE */
  protected readonly listar = this.competenciaOperacionalService.listarCompetencias;
  protected readonly ativos = this.competenciaOperacionalService.listarAtivos;

  /* PARAMETROS DA TABELA */
  protected displayedColumns: string[] = ['codigo', 'ativo', 'status', 'acao'];

  /* ENTRADA E SAIDA DE DADOS DO COMPONENTE */
  public usuarioId = input<string | null>(null);
  public onMudarOperacao = output<OperationType>();

  private readonly dadosRecebidos = signal<boolean>(false);
  private readonly tempoMinimo = signal<boolean>(false);

  private ultimoValor?: CompetenciaOperacionalModel[];
  private inscricaoTimer?: Subscription;

  protected carregando = computed(() => !(this.dadosRecebidos() && this.tempoMinimo()));

  private readonly efeitoCarregamento = effect(() => {
    const atual = this.listar();

    if (atual === this.ultimoValor) return;
    this.ultimoValor = atual;

    this.iniciarCiclo();
  });

  private iniciarCiclo(): void {
    this.dadosRecebidos.set(false);
    this.tempoMinimo.set(false);
    this.dadosRecebidos.set(true);

    this.inscricaoTimer?.unsubscribe();
    this.inscricaoTimer = timer(1500).subscribe(() => this.tempoMinimo.set(true));
  }

  /* MODELO DE ENTRADA DE DADOS */
  protected competenciaOperacionalModel = signal<CompetenciaOperacionalForm>(
    INICIALIZAR_COMPETENCIA_OPERACIONAL_FORMS(),
  );

  /* LISTA DE OPÇÕES DO SELECT - DERIVADA DOS SERVICES DA API */
  protected ativosOptions = computed(() =>
    (this.ativos() ?? []).map((a: AtivosModel) => ({
      value: a.id,
      viewValue: `${a.descricao} - ${a.modelo}`,
    })),
  );

  protected usuarioValid = computed(() => {
    return this.usuario() !== this.usuarioId();
  });

  /* VALIDAÇÕES DO MODELO */
  protected usuario = signal<string | null>(null);

  protected formSubmitted = signal<boolean>(false);

  protected touchedSubmitted = signal<boolean>(false);

  protected fieldTouched = signal<Record<string, boolean>>({});

  /* SIGNAL UNICO COM TODOS OS ERROS */
  protected erros = computed<Record<string, ErrorCompetenciaOperacionalType>>(() => {
    return CamposCompetenciaOperacional.reduce(
      (acc, campo) => {
        const touched = this.fieldTouched()[campo as string] ?? false;
        const submitted = this.formSubmitted();

        let erro: ErrorCompetenciaOperacionalType = null;

        if (touched || submitted) {
          const value = (this.competenciaOperacionalModel()[campo] ?? '')
            .toString()
            .trim()
            .toUpperCase();

          if (!value) erro = `empty${FormatarCampos(campo)}` as ErrorCompetenciaOperacionalType;
        }

        return { ...acc, [campo]: erro };
      },
      {} as Record<string, ErrorCompetenciaOperacionalType>,
    );
  });

  /* FUNÇÃO QUE RETORNA O ERRO DE ACORDO COM OS ESPECIFICADOS NO MODEL */
  protected obterErro(campo: CompetenciaOperacionalType): string {
    return getErrorCompetenciaOperacionalMessage(this.erros()[campo] ?? null);
  }

  /* FUNÇÃO DE VALIDAÇÃO DO FORMULARIO */
  protected isFormValid = computed(() => {
    const erros = this.erros();

    return CamposCompetenciaOperacional.every((campo) => erros[campo as string] === null);
  });

  /* FUNÇÃO DINAMICA QUE IDENTIFICA QUANDO O CAMPO FOI TOCADO */
  protected onBlur(field: CompetenciaOperacionalType): void {
    if (!field) return;
    this.touchedSubmitted.set(true);
    this.fieldTouched.update((state) => ({
      ...state,
      [field]: true,
    }));
  }

  /* GETTER E SETTER DA ENTIDADE */
  protected getField(field: keyof CompetenciaOperacionalForm) {
    return this.competenciaOperacionalModel()[field] ?? '';
  }

  protected setField(field: keyof CompetenciaOperacionalForm, value: string): void {
    this.competenciaOperacionalModel.update((model) => ({ ...model, [field]: value }));
  }

  /* RESETA O FORM QUANDO UM NOVO USUÁRIO É SELECIONADO NA LISTA */
  constructor() {
    effect(() => {
      const id = this.usuarioId();
      if (id) {
        this.resetForm();
        this.iniciarCiclo();
        this.carregarCompetencias(id).subscribe();
        this.carregarAtivos(id).subscribe();
      }
    });
  }

  /* INICIALIZADOR DO COMPONENTE */
  ngOnInit(): void {
    const id = this.usuarioId();
    if (id) {
      this.iniciarCiclo();
      this.carregarCompetencias(id).subscribe();
      this.carregarAtivos(id).subscribe();
    }
  }

  /* FUNÇÃO DE CARREGAMENTO OS DADOS DA ENTIDADE */
  protected carregarCompetencias(id: string) {
    const query = `operadorId=${id}&status=${true}&incluir=${'todos_parcial'}`;
    return this.competenciaOperacionalService.listar(query);
    ('');
  }

  /* FUNÇÃO DE CARREGAMENTO OS DADOS DA ENTIDADE */
  protected carregarAtivos(id: string) {
    return this.competenciaOperacionalService.listarAtivosDesalocados(id);
  }

  /* FUNÇÃO DE CADASTRO E ATUALIZAR */
  protected executar(event: Event): void {
    event.preventDefault();

    if (!this.isFormValid()) {
      this.finalizarService.finalizar({
        ...FINALIZAR_ERRO_FORM,
        operacao: 'Cadastro de Competência Operacional',
        dados: this.competenciaOperacionalModel().ativoId.toLocaleUpperCase(),
      });
      return;
    }

    const id = this.usuarioId()!;
    const ativo = this.competenciaOperacionalModel().ativoId;
    const operador = id;
    const forms: Forms = { operadorId: operador, ativoId: ativo };
    const ativos = this.ativos()!
      .filter((s) => s.id === ativo)
      .map((s) => s.descricao);

    this.confirmarService
      .confirmar({
        ...CONFIRMAR_CADASTRAR,
        entidade: 'competência operacional',
        dados: ativos[0].toUpperCase(),
        acao: () => this.competenciaOperacionalService.cadastrar(forms),
      })
      .subscribe((confirmado) => {
        if (confirmado === 'finalizado') {
          this.resetForm();
          this.carregarCompetencias(id).subscribe();
          this.carregarAtivos(id).subscribe();
          this.finalizarService.finalizar({
            ...FINALIZAR_SUCESSO,
            operacao: 'Cadastro do competência operacional',
            dados: ativos[0].toUpperCase(),
          });
        } else if (confirmado === 'erro') {
          this.finalizarService.finalizar({
            ...FINALIZAR_ERRO,
            operacao: 'Cadastro do competência operacional',
            dados: ativos[0].toUpperCase(),
            erros: this.finalizarService.ultimosErros(),
          });
        } else {
          this.finalizarService.finalizar({
            ...FINALIZAR_CANCELAR,
            operacao: 'Cadastro do competência operacional',
            dados: ativos[0].toUpperCase(),
          });
        }
      });
  }

  protected inativar(dado: CompetenciaOperacionalModel): void {
    const id = this.usuarioId()!;

    this.confirmarService
      .confirmar({
        ...CONFIRMAR_INATIVAR,
        entidade: 'competência operacional',
        dados: ` - Ativo: ${dado.ativo?.descricao.toUpperCase()}`,
        acao: () => this.competenciaOperacionalService.inativar(dado.id!),
      })
      .subscribe((confirmado) => {
        if (confirmado === 'finalizado') {
          this.carregarCompetencias(id).subscribe();
          this.carregarAtivos(id).subscribe();
          this.finalizarService.finalizar({
            ...FINALIZAR_SUCESSO,
            operacao: 'Inativação da Competência Setorial',
            dados: ` - Ativo: ${dado.ativo?.descricao.toUpperCase()}`,
          });
        } else if (confirmado === 'erro') {
          this.finalizarService.finalizar({
            ...FINALIZAR_ERRO,
            operacao: 'Inativação da Competência Setorial',
            dados: ` - Ativo: ${dado.ativo?.descricao.toUpperCase()}`,
            erros: this.finalizarService.ultimosErros(),
          });
        } else {
          this.finalizarService.finalizar({
            ...FINALIZAR_CANCELAR,
            operacao: 'Inativação da Competência Setorial',
            dados: ` - Ativo: ${dado.ativo?.descricao.toUpperCase()}`,
          });
        }
      });
  }

  /* FUNÇÃO PARA RESETAR TODO O COMPONENTE */
  private resetForm(): void {
    this.competenciaOperacionalModel.set(INICIALIZAR_COMPETENCIA_OPERACIONAL_FORMS());
    this.formSubmitted.set(false);
    this.touchedSubmitted.set(false);
    this.fieldTouched.set({});
  }
}
