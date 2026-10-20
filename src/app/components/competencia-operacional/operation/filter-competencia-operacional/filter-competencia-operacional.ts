import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { Subscription, timer } from 'rxjs';
import { CompetenciaOperacionalService } from '../../../../services/competencia-operacional.service';
import {
  CompetenciaOperacionalForm,
  CompetenciaOperacionalModel,
  FiltroCompetenciaOperacional,
  FiltroCompetenciaOperacionalType,
  INICIALIZAR_COMPETENCIA_OPERACIONAL_FORMS,
} from '../../../../entities/competencia-operacional.model';
import { AtivosService } from '../../../../services/ativos.service';
import { AtivosModel } from '../../../../entities/ativos.model';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

interface CompetenciaQuery {
  ativoId?: string;
  status?: boolean;
  gestor?: boolean;
  incluir?: string;
}

const CAMPOS_COMPETENCIA = '';
const CAMPOS_ATIVO = 'id,codigo,descricao,modelo';

@Component({
  selector: 'app-filter-competencia-operacional',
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
  templateUrl: './filter-competencia-operacional.html',
  styles: `
    th.mat-mdc-header-cell:nth-child(1),
    td.mdc-data-table__cell:nth-child(1) {
      width: 15%;
    }
    th.mat-mdc-header-cell:nth-child(4),
    td.mdc-data-table__cell:nth-child(4) {
      width: 15%;
    }
  `,
})
export class FilterCompetenciaOperacional {
  private competenciaOperacionalService = inject(CompetenciaOperacionalService);
  private ativosService = inject(AtivosService);

  public tipoFiltro = input<FiltroCompetenciaOperacionalType>();

  protected listar = this.competenciaOperacionalService.listarCompetencias;
  protected listarAtivos = this.ativosService.listarAtivos;

  protected competenciaOperacionalModel = signal<CompetenciaOperacionalForm>(
    INICIALIZAR_COMPETENCIA_OPERACIONAL_FORMS(),
  );

  protected ativosOptions = computed(() =>
    (this.listarAtivos() ?? []).map((a: AtivosModel) => ({
      value: a.id,
      viewValue: `${a.descricao} - ${a.modelo}`,
    })),
  );

  protected displayedColumns: string[] = ['codigo', 'operador-id', 'ativo-id', 'status'];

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

  /* GETTER DA ENTIDADE */
  protected getField(field: keyof CompetenciaOperacionalForm) {
    const valor = this.competenciaOperacionalModel()[field];
    return valor ?? '';
  }

  /* SETTER DA ENTIDADE */
  protected setField(field: keyof CompetenciaOperacionalForm, value: string): void {
    this.competenciaOperacionalModel.update((model) => ({ ...model, [field]: value }));
  }

  ngOnInit(): void {
    this.carregarCompetencias().subscribe();
    this.carregarAtivos().subscribe();
  }

  ngOnDestroy(): void {
    this.inscricaoTimer?.unsubscribe();
  }

  // Chamado pelo (ngSubmit) do botão Filtrar
  protected executar(event?: Event): void {
    event?.preventDefault();
    this.carregarCompetencias().subscribe();
  }

  /* FUNÇÃO DE MONTAGEM DA QUERY DE CONSULTA */
  private montarQuery(): CompetenciaQuery {
    let query: CompetenciaQuery = {};
    const form = this.competenciaOperacionalModel().ativoId;
    const filtro = this.tipoFiltro()!;

    query.gestor = true;
    query.incluir = 'todos_parcial';

    if (form) {
      query.ativoId = form;
    }

    if (filtro === FiltroCompetenciaOperacional.ATIVOS.valor) {
      query.status = true;
    } else if (filtro === FiltroCompetenciaOperacional.INATIVOS.valor) {
      query.status = false;
    } else {
      return query;
    }

    return query;
  }

  /* FUNÇÃO DE TRANSFORMAÇÃO PARA STRING A QUERY DE CONSULTA */
  private transformarQuery(query: CompetenciaQuery): string {
    const params = new URLSearchParams({ campos: CAMPOS_COMPETENCIA });
    Object.entries(query).forEach(([chave, valor]) => {
      if (valor !== undefined) params.set(chave, valor);
    });
    return params.toString();
  }

  /* FUNÇÃO DE CARREGAMENTO DA LISTA */
  private carregarCompetencias() {
    const query = this.transformarQuery(this.montarQuery());
    return this.competenciaOperacionalService.listar(query);
  }

  private carregarAtivos() {
    const query = `campos=${CAMPOS_ATIVO}&gestor=${true}`;
    return this.ativosService.listar(query);
  }

  /* FUNÇÃO DE LIMPEZA DO CAMPO */
  protected clearField(field: keyof CompetenciaOperacionalForm): void {
    const valorAtual = this.competenciaOperacionalModel()[field];
    const emptyValue = this.getEmptyValue(valorAtual);
    this.competenciaOperacionalModel.update((model) => ({ ...model, [field]: emptyValue }));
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
