import {
  ChangeDetectorRef,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DATE_LOCALE,
  DateAdapter,
  MAT_DATE_FORMATS,
  MAT_NATIVE_DATE_FORMATS,
} from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatSelectModule } from '@angular/material/select';
import { DateBrAdapter } from '../../../../services/data-br-adaptador.service';
import { DialogConfirmarService } from '../../../../services/dialog-confirmar.service';
import { DialogFinalizarService } from '../../../../services/dialog-finalizar.service';
import { FormatarCampos } from '../../../../constants/capitalize-first.const';
import {
  OperationType,
  RecordType,
  OperationMap,
  RecordMap,
} from '../../../../constants/operation-map.const';
import {
  CONFIRMAR_ATUALIZAR,
  CONFIRMAR_CADASTRAR,
} from '../../../../entities/dialogo-confirmar.model';
import {
  FINALIZAR_ERRO_FORM,
  FINALIZAR_ERRO_ALT,
  FINALIZAR_SUCESSO,
  FINALIZAR_ERRO,
  FINALIZAR_CANCELAR,
  FINALIZAR_ALERTA,
} from '../../../../entities/dialogo-finalizar.model';
import {
  DispensaModel,
  INICIALIZAR_DISPENSAS_ENTITY,
  DispensaForm,
  INICIALIZAR_DISPENSAS_FORMS,
  TipoDispensa,
  ErrorDispensaType,
  CamposDispensas,
  CamposDispensasData,
  DispensaType,
  getErrorDispensaMessage,
  AlertaDispensaModel,
  TipoDispensaType,
  SituacaoDispensa,
} from '../../../../entities/dispensas.model';
import { DispensasService } from '../../../../services/dispensas.service';
import { firstValueFrom } from 'rxjs';
import { Bloqueado } from '../../../bloqueado/bloqueado';

@Component({
  selector: 'app-form-dispensas',
  imports: [
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatDatepickerModule,
    MatSelectModule,
    Bloqueado,
  ],
  templateUrl: './form-dispensas.html',
  styles: ``,
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: 'pt-BR' },
    { provide: DateAdapter, useClass: DateBrAdapter, deps: [MAT_DATE_LOCALE] },
    { provide: MAT_DATE_FORMATS, useValue: MAT_NATIVE_DATE_FORMATS },
  ],
})
export class FormDispensas {
  /* MODAIS DE CONFIRMAÇÃO E VALIDAÇÃO */
  private confirmarService = inject(DialogConfirmarService);
  private finalizarService = inject(DialogFinalizarService);

  /* SERVIÇO DE COMUNICAÇÃO COM O BACKEND */
  private dispensaService = inject(DispensasService);

  /* INJEÇÃO DE DEPENDENCIA PARA BUG NO ATUALIZAR, NÃO DETECTAVA A FLUTUAÇÃO DA LABEL */
  private cdr = inject(ChangeDetectorRef);

  /* ENTRADA E SAIDA DE DADOS DO COMPONENTE */
  public operacaoAtual = input<OperationType>();
  public registroAtual = input<RecordType>();
  public buscar = input<DispensaModel>(INICIALIZAR_DISPENSAS_ENTITY());
  public colaborador = input<string | null>(null);
  public onMudarOperacao = output<OperationType>();

  /* MODELO DE ENTRADA DE DADOS DO FORMS */
  protected dispensaModel = signal<DispensaForm>(INICIALIZAR_DISPENSAS_FORMS());

  /* LISTA DE OPÇÕES DO SELECT - DERIVADA DAS CONSTANTES NO ARQUIVO model.ts */
  protected tipoDispensaOptions = Object.values(TipoDispensa).map(({ valor, label }) => ({
    value: valor,
    viewValue: label,
  }));

  /* VALIDAÇÕES DO MODELO */
  protected isAtualizar = computed(
    () =>
      this.operacaoAtual() === OperationMap.REGISTRO &&
      this.registroAtual() === RecordMap.ATUALIZAR,
  );

  protected isFinalizado = computed(
    () =>
      this.buscar().situacaoDispensa === SituacaoDispensa.FINALIZADA.valor &&
      this.registroAtual() === RecordMap.ATUALIZAR,
  );

  protected isAlerta = signal<boolean>(false);
  protected formSubmitted = signal<boolean>(false);
  protected touchedSubmitted = signal<boolean>(false);
  protected fieldTouched = signal<Record<string, boolean>>({});
  protected invalidDateFields = signal<Record<string, boolean>>({});

  /* SIGNAL UNICO COM TODOS OS ERROS */
  protected erros = computed<Record<string, ErrorDispensaType>>(() => {
    return CamposDispensas.reduce(
      (acc, campo) => {
        const touched = this.fieldTouched()[campo as string] ?? false;
        const submitted = this.formSubmitted();
        let erro: ErrorDispensaType = null;
        if (touched || submitted) {
          const isDate = CamposDispensasData.includes(campo as keyof DispensaForm);
          const dataInvalida = this.invalidDateFields()[campo as string] ?? false;
          const value = isDate
            ? this.dataParaIso(this.dispensaModel()[campo])
            : (this.dispensaModel()[campo] ?? '').toString().trim().toUpperCase();
          const original = isDate
            ? this.dataParaIso(this.converterData(this.buscar()[campo] as unknown))
            : (this.buscar()[campo] ?? '').toString().trim().toUpperCase();
          if (isDate && dataInvalida) {
            erro = `invalidDate${FormatarCampos(campo)}` as ErrorDispensaType;
          } else if (!value) {
            erro = `empty${FormatarCampos(campo)}` as ErrorDispensaType;
          } else if (value === original) {
            erro = `equal${FormatarCampos(campo)}` as ErrorDispensaType;
          } else if (campo === 'dataFinal' && this.isDataInicialMaior(this.dispensaModel())) {
            erro = `minorDate${FormatarCampos(campo)}` as ErrorDispensaType;
          }
        }
        return { ...acc, [campo]: erro };
      },
      {} as Record<string, ErrorDispensaType>,
    );
  });

  /* FUNÇÃO QUE RETORNA O ERRO DE ACORDO COM OS ESPECIFICADOS NO MODEL */
  protected obterErro(campo: DispensaType): string {
    return getErrorDispensaMessage(this.erros()[campo] ?? null);
  }

  /* FUNÇÃO DE VALIDAÇÃO DO FORMULARIO */
  protected isFormValid = computed(() => {
    const erros = { ...this.erros() };
    return CamposDispensas.every((campo) => erros[campo as string] === null);
  });

  /* FUNÇÃO DINAMICA QUE IDENTIFICA QUANDO O CAMPO FOI TOCADO */
  protected onBlur(field: DispensaType): void {
    if (!field) return;
    this.touchedSubmitted.set(true);
    this.fieldTouched.update((state) => ({
      ...state,
      [field]: true,
    }));
  }

  /* GETTER DA ENTIDADE */
  protected getField(field: keyof DispensaForm) {
    const valor = this.dispensaModel()[field];
    if (CamposDispensasData.includes(field)) {
      return valor ?? null;
    }
    return valor ?? '';
  }

  /* SETTER DA ENTIDADE */
  protected setField(field: keyof DispensaForm, value: unknown): void {
    if (CamposDispensasData.includes(field)) {
      const data = this.converterData(value);
      if (data !== null || value === null || value === '') {
        this.dispensaModel.update((model) => ({ ...model, [field]: data }));
      }
      if (data !== null) {
        this.invalidDateFields.update((state) => {
          const novo = { ...state };
          delete novo[field as string];
          return novo;
        });
      }
    } else {
      this.dispensaModel.update((model) => ({ ...model, [field]: value }));
    }
  }

  /* FUNÇÃO DE CONVERSÃO DE OBJETO DESCONHECIDO EM TIPO DATE */
  private converterData(value: unknown): Date | null {
    if (value instanceof Date) {
      return isNaN(value.getTime()) ? null : value;
    }
    if (typeof value !== 'string') return null;
    const valor = value.trim();
    if (valor === '') return null;
    const br = valor.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (br) {
      const day = Number(br[1]);
      const month = Number(br[2]);
      const year = Number(br[3]);
      if (month < 1 || month > 12 || day < 1 || day > 31) return null;
      const data = new Date(year, month - 1, day);
      if (data.getDate() !== day || data.getMonth() !== month - 1) return null;
      return data;
    }
    const iso = valor.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (iso) {
      const data = new Date(+iso[1], +iso[2] - 1, +iso[3]);
      return isNaN(data.getTime()) ? null : data;
    }
    return null;
  }

  /* FUNÇÃO DE APLICAÇÃO DE MASCARA DE DIGITAÇÃO E VALIDADOR DE DATA */
  protected filtrarDataInput(event: Event, campo: string): void {
    const input = event.target as HTMLInputElement;
    const limpo = input.value.replace(/[^\d]/g, '').slice(0, 8);
    const formatado =
      limpo.slice(0, 2) +
      (limpo.length > 2 ? '/' + limpo.slice(2, 4) : '') +
      (limpo.length > 4 ? '/' + limpo.slice(4, 8) : '');
    if (formatado !== input.value) {
      input.value = formatado;
    }
    const digitadaCompleta = /^\d{2}\/\d{2}\/\d{4}$/.test(input.value);
    const data = this.converterData(input.value);
    this.invalidDateFields.update((state) => {
      const novo = { ...state };
      if (digitadaCompleta && data === null) {
        novo[campo] = true;
      } else if (digitadaCompleta) {
        delete novo[campo];
      }
      return novo;
    });
  }

  /* FUNÇÃO DE CONVERSÃO PARA STRING EM FORMATO ISO */
  private dataParaIso(valor: unknown): string {
    if (valor instanceof Date && !isNaN(valor.getTime())) {
      const mes = String(valor.getMonth() + 1).padStart(2, '0');
      const dia = String(valor.getDate()).padStart(2, '0');
      return `${valor.getFullYear()}-${mes}-${dia}`;
    }
    return '';
  }

  /* VALIDA SE A DATA INICIAL É POSTERIOR À DATA FINAL */
  private isDataInicialMaior(model: DispensaForm): boolean {
    const inicial = this.dataParaIso(model.dataInicial);
    const final = this.dataParaIso(model.dataFinal);
    if (!inicial || !final) return false;
    return inicial > final;
  }

  ngOnInit(): void {
    if (this.isAtualizar() && this.buscar()?.id) {
      const dados = this.preencherFormulario();
      this.dispensaModel.set(dados);
      setTimeout(() => {
        this.cdr.detectChanges();
      }, 0);
    } else {
      this.dispensaModel.set(INICIALIZAR_DISPENSAS_FORMS());
    }
  }

  // FUNÇÃO QUE SELECIONA OS ATRIBUTOS
  private preencherFormulario(): DispensaForm {
    const fieldDate = new Set<string>(CamposDispensasData);
    const source = this.buscar() as unknown as Record<string, unknown>;
    const fieldsFormat = CamposDispensas.reduce((acc, c) => {
      const value = source[c];
      if (value != null && value !== '') {
        (acc as Record<string, unknown>)[c] = fieldDate.has(c) ? this.converterData(value) : value;
      }
      return acc;
    }, {} as Partial<DispensaForm>);
    return { ...INICIALIZAR_DISPENSAS_FORMS(), ...fieldsFormat } as DispensaForm;
  }

  /* FUNÇÃO DE VERIFICAÇÃO DE REGISTROS DE DISPENSAS E PENALIDADES PARA DETERMINADAS DATAS */
  private verificarRegistros(inicial: string, final: string) {
    const dataInicial = this.dataParaIso(inicial);
    const dataFinal = this.dataParaIso(final);
    console.log(dataInicial, ' | ', dataFinal, ' | ', this.isAlerta());
    const query = `dataInicial=${dataInicial}&dataFinal=${dataFinal}`;
    return this.dispensaService.verificarDatas(query);
  }

  /* FUNÇÃO DE EXIBIR OS DADOS DO TIPO DE DISPENSAS */
  protected exibirTipoDispensa(tipo: TipoDispensaType): string {
    return Object.values(TipoDispensa).find((item) => item.valor === tipo)?.label ?? tipo;
  }

  protected identificar(): string {
    return this.exibirTipoDispensa(this.buscar().tipoDispensa);
  }

  private identificarModel(tipo: TipoDispensaType): string {
    return this.exibirTipoDispensa(tipo);
  }

  /* FUNÇÃO DE CADASTRO E ATUALIZAR ASSINCRONA 
  - aplicado pois há uma busca antes para identificar possiveis registros.
  */
  protected async executar(event: Event): Promise<void> {
    event.preventDefault();

    const id = this.buscar()?.id;
    const isAtualizar = this.isAtualizar();
    const dispensa = this.dispensaModel();

    const tipoDispensa =
      dispensa.tipoDispensa !== '' ? this.identificarModel(dispensa.tipoDispensa) : '';

    if (this.isFormValid() && !this.isAtualizar()) {
      this.formSubmitted.set(true);
    }

    if (!this.isFormValid() && !this.isAtualizar()) {
      this.finalizarService.finalizar({
        ...FINALIZAR_ERRO_FORM,
        operacao: 'Cadastro da dispensa',
        dados: tipoDispensa,
      });
      return;
    }

    if (!this.touchedSubmitted()) {
      this.finalizarService.finalizar({
        ...FINALIZAR_ERRO_ALT,
        operacao: 'Atualização da dispensa',
        dados: tipoDispensa,
      });
      return;
    }

    if (this.colaborador()) {
      this.dispensaModel().colaboradorId = this.colaborador()!;
    }

    if (isAtualizar) {
      this.dispensaModel().colaboradorId = this.buscar().colaboradorId;
    }

    let alerta: AlertaDispensaModel;
    try {
      alerta = await firstValueFrom(
        this.verificarRegistros(dispensa.dataInicial, dispensa.dataFinal),
      );
    } catch {
      this.finalizarService.finalizar({
        ...FINALIZAR_ERRO,
        operacao: 'Operação da dispensa',
        dados: tipoDispensa,
        erros: this.finalizarService.ultimosErros(),
      });
      return;
    }

    const temConflito = (alerta.dispensa ?? 0) > 0 || (alerta.penalidade ?? 0) > 0;

    if (!this.isAlerta() && temConflito) {
      this.finalizarService.finalizar({
        ...FINALIZAR_ALERTA,
        operacao: 'Operação da dispensa: ',
        dados: `Penalidades: ${alerta.penalidade} e Dispensas: ${alerta.dispensa}`,
      });
      console.log('alerta');
      this.isAlerta.set(true);
      return;
    } else if (!this.isAlerta() && !temConflito) {
      this.isAlerta.set(true);
    }

    if (this.isAlerta()) {
      this.confirmarService
        .confirmar({
          ...(isAtualizar ? CONFIRMAR_ATUALIZAR : CONFIRMAR_CADASTRAR),
          entidade: 'dispensa',
          dados: tipoDispensa,
          acao: () =>
            isAtualizar
              ? this.dispensaService.atualizar(id!, dispensa)
              : this.dispensaService.cadastrar(dispensa),
        })
        .subscribe((confirmado) => {
          if (confirmado === 'finalizado') {
            this.finalizarService.finalizar({
              ...FINALIZAR_SUCESSO,
              operacao: isAtualizar ? 'Atualização da dispensa' : 'Cadastro da dispensa',
              dados: tipoDispensa,
            });
            isAtualizar
              ? this.onMudarOperacao.emit(OperationMap.REGISTRO)
              : this.onMudarOperacao.emit(OperationMap.SUB_LISTA);
            this.isAlerta.set(false);
          } else if (confirmado === 'erro') {
            this.finalizarService.finalizar({
              ...FINALIZAR_ERRO,
              operacao: isAtualizar ? 'Atualização da dispensa' : 'Cadastro da dispensa',
              dados: tipoDispensa,
              erros: this.finalizarService.ultimosErros(),
            });
            this.isAlerta.set(false);
          } else {
            this.finalizarService.finalizar({
              ...FINALIZAR_CANCELAR,
              operacao: isAtualizar ? 'Atualização da dispensa' : 'Cadastro da dispensa',
              dados: tipoDispensa,
            });
            this.isAlerta.set(false);
          }
        });
    }
  }

  /* FUNÇÃO DE LIMPEZA DO CAMPO */
  protected clearField(field: keyof DispensaForm): void {
    const valorAtual = this.dispensaModel()[field];
    if (CamposDispensasData.includes(field)) {
      this.dispensaModel.update((model) => ({ ...model, [field]: null }));
      this.invalidDateFields.update((state) => {
        const novo = { ...state };
        delete novo[field as string];
        return novo;
      });
    } else {
      const emptyValue = this.getEmptyValue(valorAtual);
      this.dispensaModel.update((model) => ({ ...model, [field]: emptyValue }));
    }
  }

  /* FUNÇÃO PARA IDENTIFICAR O TIPO DE DADOS O CAMPO PERTENCE */
  private getEmptyValue(value: any): any {
    if (typeof value === 'string') return '';
    if (typeof value === 'number') return 0;
    if (typeof value === 'boolean') return false;
    if (value instanceof Date) return null;
    return null;
  }
}
