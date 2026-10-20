import { Component, computed, effect, inject, input, OnInit, output, signal } from '@angular/core';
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
import { MatTableModule } from '@angular/material/table';
import { DateBrAdapter } from '../../../../services/data-br-adaptador.service';
import {
  CamposDispensas,
  CamposDispensasData,
  DispensaForm,
  DispensaModel,
  DispensaType,
  ErrorDispensaType,
  FiltroDispensa,
  FiltroDispensaType,
  getErrorDispensaMessage,
  INICIALIZAR_DISPENSAS_FORMS,
  SituacaoDispensa,
  SituacaoDispensaType,
  TipoDispensa,
  TipoDispensaType,
} from '../../../../entities/dispensas.model';
import { DispensasService } from '../../../../services/dispensas.service';
import { FormatarCampos } from '../../../../constants/capitalize-first.const';
import { Subscription, timer } from 'rxjs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DatePipe } from '@angular/common';

interface DispensaQuery {
  dataInicial?: string;
  dataFinal?: string;
  gestor?: boolean;
  tipoDispensa?: TipoDispensaType;
  situacaoDispensa?: SituacaoDispensaType;
}

const VALORES_TIPO = new Set<string>(Object.values(TipoDispensa).map((t) => t.valor));

const VALORES_SITUACAO = new Set<string>(Object.values(SituacaoDispensa).map((s) => s.valor));

const CAMPOS_DISPENSA = 'id,codigo,tipoDispensa,situacaoDispensa,dataInicial,dataFinal';

@Component({
  selector: 'app-filter-dispensas',
  imports: [
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTableModule,
    MatIconModule,
    MatDatepickerModule,
    MatProgressSpinnerModule,
    DatePipe,
  ],
  templateUrl: './filter-dispensas.html',
  styles: `
    th.mat-mdc-header-cell:nth-child(1),
    td.mdc-data-table__cell:nth-child(1) {
      width: 10%;
    }
    th.mat-mdc-header-cell:nth-child(6),
    td.mdc-data-table__cell:nth-child(6) {
      width: 10%;
    }
  `,
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: 'pt-BR' },
    { provide: DateAdapter, useClass: DateBrAdapter, deps: [MAT_DATE_LOCALE] },
    { provide: MAT_DATE_FORMATS, useValue: MAT_NATIVE_DATE_FORMATS },
  ],
})
export class FilterDispensas implements OnInit {
  private dispensaService = inject(DispensasService);

  public tipoFiltro = input<FiltroDispensaType>();
  public abrirRegistro = output<string>();

  protected listar = this.dispensaService.listarDispensas;

  protected dispensaModel = signal<DispensaForm>(INICIALIZAR_DISPENSAS_FORMS());

  protected invalidDateFields = signal<Record<string, boolean>>({});

  protected displayedColumns: string[] = [
    'codigo',
    'tipo-dispensa',
    'situacao-dispensa',
    'dataInicial',
    'dataFinal',
    'acao',
  ];

  private readonly dadosRecebidos = signal<boolean>(false);
  private readonly tempoMinimo = signal<boolean>(false);

  private ultimoValor?: DispensaModel[];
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

  protected exibirTipoDispensa(tipo: TipoDispensaType): string {
    return Object.values(TipoDispensa).find((item) => item.valor === tipo)?.label ?? tipo;
  }

  protected exibirSituacaoDispensa(situacao: SituacaoDispensaType): string {
    return (
      Object.values(SituacaoDispensa).find((item) => item.valor === situacao)?.label ?? situacao
    );
  }

  /* SIGNAL UNICO COM TODOS OS ERROS */
  protected erros = computed<Record<string, ErrorDispensaType>>(() => {
    return CamposDispensas.reduce(
      (acc, campo) => {
        let erro: ErrorDispensaType = null;

        const isDate = CamposDispensasData.includes(campo as keyof DispensaForm);
        const dataInvalida = this.invalidDateFields()[campo as string] ?? false;
        if (isDate && dataInvalida) {
          erro = `invalidDate${FormatarCampos(campo)}` as ErrorDispensaType;
        } else if (campo === 'dataFinal' && this.isDataInicialMaior(this.dispensaModel())) {
          erro = `minorDate${FormatarCampos(campo)}` as ErrorDispensaType;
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
      console.log(data);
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
    this.carregarDispensas().subscribe();
  }

  ngOnDestroy(): void {
    this.inscricaoTimer?.unsubscribe();
  }

  // Chamado pelo (ngSubmit) do botão Filtrar
  protected executar(event?: Event): void {
    event?.preventDefault();
    if (!this.isFormValid()) return;
    this.carregarDispensas().subscribe();
  }

  private isTipoDispensa(filtro: FiltroDispensaType): filtro is TipoDispensaType {
    return VALORES_TIPO.has(filtro);
  }

  private isSituacaoDispensa(filtro: FiltroDispensaType): filtro is SituacaoDispensaType {
    return VALORES_SITUACAO.has(filtro);
  }

  /* FUNÇÃO DE MONTAGEM DA QUERY DE CONSULTA */
  private montarQuery(): DispensaQuery {
    let query: DispensaQuery = {};
    const form = this.dispensaModel();
    const filtro = this.tipoFiltro()!;

    query.gestor = true;

    if (form.dataInicial) {
      query.dataInicial = this.dataParaIso(form.dataInicial);
    } else if (form.dataFinal) {
      query.dataFinal = this.dataParaIso(form.dataFinal);
    }

    if (filtro === FiltroDispensa.TOTAIS.valor) {
      return query;
    }

    if (this.isTipoDispensa(filtro) && filtro) {
      query.tipoDispensa = filtro;
    } else if (this.isSituacaoDispensa(filtro)) {
      query.situacaoDispensa = filtro;
    }

    return query;
  }

  /* FUNÇÃO DE TRANSFORMAÇÃO PARA STRING A QUERY DE CONSULTA */
  private transformarQuery(query: DispensaQuery): string {
    const params = new URLSearchParams({ campos: CAMPOS_DISPENSA });
    Object.entries(query).forEach(([chave, valor]) => {
      if (valor !== undefined) params.set(chave, valor);
    });
    return params.toString();
  }

  /* FUNÇÃO DE CARREGAMENTO DA LISTA */
  private carregarDispensas() {
    const query = this.transformarQuery(this.montarQuery());
    return this.dispensaService.listar(query);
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

  protected onAbrirRegistro(id: string): void {
    this.abrirRegistro.emit(id);
  }
}
