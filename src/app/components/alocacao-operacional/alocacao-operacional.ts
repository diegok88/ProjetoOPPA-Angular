import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { CompetenciaSetorialService } from '../../services/competencia-setorial.service';
import { ListAlocacaoOperacional } from './operation/list-alocacao-operacional/list-alocacao-operacional';
import {
  OperationType,
  OperationMap,
  RecordType,
  RecordMap,
} from '../../constants/operation-map.const';
import { AlocacaoOperacionalService } from '../../services/alocacao-operacional.service';
import { InicialAlocacaoOperacional } from './operation/inicial-alocacao-operacional/inicial-alocacao-operacional';
import { FilterAlocacaoOperacional } from './operation/filter-alocacao-operacional/filter-alocacao-operacional';
import { FiltroAlocacao, FiltroAlocacaoType } from '../../entities/alocacao-operacional.model';
import { firstValueFrom } from 'rxjs';
import { FormAlocacaoOperacional } from './operation/form-alocacao-operacional/form-alocacao-operacional';
import { AuthService } from '../../services/auth.service';
import { InfoAlocacaoOperacional } from './operation/info-alocacao-operacional/info-alocacao-operacional';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ToggleSup } from '../toggle-sup/toggle-sup';
import { ProcessAlocacaoOperacional } from './operation/process-alocacao-operacional/process-alocacao-operacional';
import { AuditoriaService } from '../../services/auditoria.service';
import { AuditoriaData } from '../../interfaces/auditoria-data.interface';
import { INICIALIZAR_AUDITORIA_ENTITY } from '../../constants/inicialize-auditoria.const';
import { Auditoria } from '../auditoria/auditoria';

interface ItemAlocacao {
  operacao: OperationType;
  item?: string;
}

@Component({
  selector: 'app-alocacao-operacional',
  imports: [
    ToggleSup,
    ListAlocacaoOperacional,
    InicialAlocacaoOperacional,
    FilterAlocacaoOperacional,
    InfoAlocacaoOperacional,
    FormAlocacaoOperacional,
    ProcessAlocacaoOperacional,
    Auditoria,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './alocacao-operacional.html',
  styleUrl: './alocacao-operacional.scss',
})
export class AlocacaoOperacional implements OnInit, OnDestroy {
  private competenciaSetorial = inject(CompetenciaSetorialService);
  private alocOperService = inject(AlocacaoOperacionalService);
  private auditoriaService = inject(AuditoriaService);
  private authService = inject(AuthService);

  protected readonly listarCompSet = this.competenciaSetorial.listarCompetenciaSetorial;
  protected readonly buscarAlocacaoOperacional = this.alocOperService.buscarAlocacaoOperacional;
  protected readonly contador = this.alocOperService.contadorAlocacaoOeracional;

  protected readonly listarAuditoria = this.auditoriaService.auditoria;
  protected readonly buscarAuditoria = signal<AuditoriaData>({
    ...INICIALIZAR_AUDITORIA_ENTITY,
  });

  protected operacaoEstado = signal<OperationType>(OperationMap.INICIAL);
  protected registroEstado = signal<RecordType>(RecordMap.INFORMACAO);
  protected auditoriaEstado = signal<boolean>(true);
  protected filtroEstado = signal<FiltroAlocacaoType>(FiltroAlocacao.TOTAIS.valor);
  protected alocacaoSelecionado = signal<string | null>(null);

  protected operationMap = OperationMap;

  ngOnInit(): void {
    this.inicializar();
  }

  ngOnDestroy(): void {
    this.competenciaSetorial.limparBuscar();
    this.alocOperService.limparTodos();
  }

  private inicializar() {
    this.carregarCompSet().subscribe();
    this.carregarContador().subscribe();
  }

  private carregarCompSet() {
    const query = `gestor=${true}&status=${true}&incluir=${'setores_parcial'}`;
    return this.competenciaSetorial.listar(query);
  }

  private carregarAlocOper(id: string) {
    const turno = this.authService.getPerfil()?.turno;
    const query = `turno=${turno}&setorId=${id}&status=${true}&descisao=${'finalizado'}`;
    return this.alocOperService.listar(query);
  }

  private carregarDados(id: string) {
    return this.alocOperService.buscar(id);
  }

  private carregarAuditoria(field: string, query: string) {
    return this.auditoriaService.listar(field, query);
  }

  private async carregarRegistro(id: string): Promise<void> {
    const dado = await firstValueFrom(this.carregarDados(id)).catch(() => null);
    if (dado) {
      const field: string = 'registroId';
      await firstValueFrom(this.carregarAuditoria(field, id)).catch(() => null);
    }
  }

  private carregarContador() {
    const query = `gestor=${true}`;
    return this.alocOperService.counter(query);
  }

  protected async mudarOperacao(dados: ItemAlocacao): Promise<void> {
    if (!dados.operacao || dados.operacao === OperationMap.INICIAL) {
      this.carregarContador().subscribe();
      if (dados.item) this.carregarAlocOper(dados.item).subscribe();
      this.operacaoEstado.set(dados.operacao);
      this.alocOperService.limparContador();
      this.alocacaoSelecionado.set(null);
    }
    if (dados.operacao === OperationMap.FILTRAR) {
      const filtro = this.filtroEstado();
      this.mudarFiltro(filtro);
    } else if (dados.operacao === OperationMap.CADASTRAR && dados.item) {
      this.alocOperService.limparBuscar();
      await this.carregarRegistro(dados.item);
      this.alocacaoSelecionado.set(this.buscarAlocacaoOperacional()?.tagAtivo?.descricao!);
      this.operacaoEstado.set(dados.operacao);
    } else if (dados.operacao === OperationMap.REGISTRO && dados.item) {
      this.alocOperService.limparBuscar();
      await this.carregarRegistro(dados.item);
      this.alocacaoSelecionado.set(this.buscarAlocacaoOperacional()?.tagAtivo?.descricao!);
      this.registroEstado.set(RecordMap.INFORMACAO);
      this.operacaoEstado.set(dados.operacao);
    }
    this.operacaoEstado.set(dados.operacao);
  }

  protected mudarRegistro(registro: RecordType): void {
    this.auditoriaEstado.set(true);
    this.registroEstado.set(registro);
  }

  protected mudarAuditoria(dados?: AuditoriaData): void {
    if (this.auditoriaEstado() && dados) {
      this.auditoriaEstado.update((atual) => (atual = !atual));
      this.buscarAuditoria.set(dados);
    } else {
      this.auditoriaEstado.update((atual) => (atual = !atual));
      this.buscarAuditoria.set({ ...INICIALIZAR_AUDITORIA_ENTITY });
    }
  }

  protected mudarFiltro(filtro: FiltroAlocacaoType) {
    this.filtroEstado.set(filtro);
  }

  protected voltar() {
    this.alocOperService.limparBuscar();
    const dados: ItemAlocacao = { operacao: OperationMap.INICIAL };
    this.mudarOperacao(dados);
  }

  protected exibirFiltroAlocacao(filtro: FiltroAlocacaoType): string {
    return Object.values(FiltroAlocacao).find((item) => item.valor === filtro)?.label ?? filtro;
  }
}
