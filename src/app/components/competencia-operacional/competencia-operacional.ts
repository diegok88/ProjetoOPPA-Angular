import { Component, inject, signal } from '@angular/core';
import { GestorService } from '../../services/gestor.service';
import { CompetenciaOperacionalService } from '../../services/competencia-operacional.service';
import { AuditoriaService } from '../../services/auditoria.service';
import { AuthService } from '../../services/auth.service';
import { AuditoriaModel } from '../../entities/auditoria.model';
import { INICIALIZAR_AUDITORIA_ENTITY } from '../../constants/inicialize-auditoria.const';
import { OperationMap, OperationType } from '../../constants/operation-map.const';
import { AuditoriaData } from '../../interfaces/auditoria-data.interface';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ListCompetenciaOperacional } from './operation/list-competencia-operacional/list-competencia-operacional';
import { InicialCompetenciaOperacional } from './operation/inicial-competencia-operacional/inicial-competencia-operacional';
import { FormCompetenciaOperacional } from './operation/form-competencia-operacional/form-competencia-operacional';
import {
  FiltroCompetenciaOperacional,
  FiltroCompetenciaOperacionalType,
} from '../../entities/competencia-operacional.model';
import { FilterCompetenciaOperacional } from './operation/filter-competencia-operacional/filter-competencia-operacional';

interface ItemUsuario {
  id: string;
  colaborador: string;
}

@Component({
  selector: 'app-competencia-operacional',
  imports: [
    ListCompetenciaOperacional,
    InicialCompetenciaOperacional,
    FormCompetenciaOperacional,
    FilterCompetenciaOperacional,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './competencia-operacional.html',
  styleUrl: './competencia-operacional.scss',
})
export class CompetenciaOperacional {
  private gestorService = inject(GestorService);
  private competenciaOperacionalService = inject(CompetenciaOperacionalService);
  private auditoriaService = inject(AuditoriaService);
  private authService = inject(AuthService);

  /* DADOS RETORNADOS DO SERVIÇO */
  protected readonly listar = this.gestorService.listarGestor;
  protected readonly contador = this.competenciaOperacionalService.contadorCompetencias;
  protected readonly listarAuditoria = this.auditoriaService.auditoria;
  protected readonly buscarAuditoria = signal<AuditoriaModel>({ ...INICIALIZAR_AUDITORIA_ENTITY });

  /* SIGNALS DAS ROTAS DE OPERAÇÃO E REGISTRO */
  protected usuarioId = signal<string | null>(null);
  protected operacaoEstado = signal<OperationType>(OperationMap.INICIAL);
  protected filtroEstado = signal<FiltroCompetenciaOperacionalType>(
    FiltroCompetenciaOperacional.TOTAIS.valor,
  );
  protected auditoriaEstado = signal<boolean>(true);
  protected usuarioSelecionado = signal<ItemUsuario | null>(null);

  /* ROTAS DE OPERAÇÃO */
  protected operationMap = OperationMap;

  /* CICLO DE VIDA PARA INICIALIZAR A LISTA */
  ngOnInit(): void {
    this.carregarGestor().subscribe();
    this.carregarContador().subscribe();
  }

  /* CICLO DE VIDA PARA LIMPAR O DADO DA BUSCA */
  ngOnDestroy(): void {
    this.gestorService.limparBuscar();
    this.competenciaOperacionalService.limparBuscar();
  }

  /* FUNÇÃO DE CARREGAMENTO DE LISTA */
  protected carregarGestor() {
    const incluir = 'colaborador_parcial';
    const query = `incluir=${incluir}&status=${true}&gestor=${true}`;
    return this.gestorService.listar(query);
  }

  /* FUNÇÃO DE CARREGAMENTO DE CONTADOR */
  protected carregarContador() {
    const query = `gestor=${true}`;
    return this.competenciaOperacionalService.counter(query);
  }

  /* FUNÇÃO DE CARREGAMENTO DE LISTA DE AUDITORIA */
  protected carregarAuditoria(query: string) {
    return this.auditoriaService.listarMais(query);
  }

  /* FUNÇÃO DE MUDANÇA DE OPERAÇÃO */
  protected mudarOperacao(operacao: OperationType, item?: string): void {
    if (!operacao || operacao === OperationMap.INICIAL) {
      this.competenciaOperacionalService.limparBuscar();
      this.usuarioSelecionado.set(null);
      this.carregarContador().subscribe();
    }
    if (operacao === OperationMap.FILTRAR) {
      const filtro = this.filtroEstado();
      this.mudarFiltro(filtro);
    } else if (operacao === OperationMap.REGISTRO) {
      this.usuarioId.set(item!);
      this.carregarUsuarioSelecionado(item!);
      this.operacaoEstado.set(operacao);
    }
    this.operacaoEstado.set(operacao);
  }

  private carregarUsuarioSelecionado(colaboradorId: string) {
    const colaborador = this.listar().find((c) => c.colaboradorId === colaboradorId);
    const itemUsuario: ItemUsuario = {
      id: colaborador?.colaboradorId!,
      colaborador: colaborador?.colaborador?.nome!,
    };
    this.usuarioSelecionado.set(itemUsuario);
  }

  protected mudarFiltro(filtro: FiltroCompetenciaOperacionalType) {
    console.log(filtro);
    this.filtroEstado.set(filtro);
  }

  /* FUNÇÃO DE MUDANÇA DE AUDITORIA */
  protected mudarAuditoria(dados?: AuditoriaData): void {
    if (this.auditoriaEstado() && dados) {
      this.auditoriaEstado.update((atual) => (atual = !atual));
      this.buscarAuditoria.set(dados);
    } else {
      this.auditoriaEstado.update((atual) => (atual = !atual));
      this.buscarAuditoria.set({ ...INICIALIZAR_AUDITORIA_ENTITY });
    }
  }

  /* FUNÇÃO DE CARREGAMENTO DE INFORMAÇÕES PARA AUDITORIA E REGISTRO */
  private carregarRegistro(id: string): void {
    const entidade = 'COMPETENCIASETORIAL';
    const query: string = `registradoPorId=${id}&entidade=${entidade}`;
    this.carregarAuditoria(query).subscribe();
  }
}
