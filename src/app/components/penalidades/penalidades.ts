import { Component, computed, inject, signal } from '@angular/core';
import { PenalidadesService } from '../../services/penalidades.service';
import { GestorService } from '../../services/gestor.service';
import { AuthService } from '../../services/auth.service';
import { AuditoriaService } from '../../services/auditoria.service';
import { AuditoriaData } from '../../interfaces/auditoria-data.interface';
import { INICIALIZAR_AUDITORIA_ENTITY } from '../../constants/inicialize-auditoria.const';
import {
  OperationMap,
  OperationType,
  RecordMap,
  RecordType,
} from '../../constants/operation-map.const';
import { ROLES_MAP } from '../../constants/role-map.const';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Auditoria } from '../auditoria/auditoria';
import { ListPenalidades } from './operation/list-penalidades/list-penalidades';
import { InicialPenalidades } from './operation/inicial-penalidades/inicial-penalidades';
import { SubListPenalidades } from './operation/sub-list-penalidades/sub-list-penalidades';
import { FormPenalidades } from './operation/form-penalidades/form-penalidades';
import { InfoPenalidades } from './operation/info-penalidades/info-penalidades';
import { ProcessPenalidades } from './operation/process-penalidades/process-penalidades';
import { ToggleRegister } from '../toggle-register/toggle-register';

import { FiltroPenalidade, FiltroPenalidadeType } from '../../entities/penalidades.model';
import { firstValueFrom } from 'rxjs';
import { FilterPenalidades } from './operation/filter-penalidades/filter-penalidades';

interface ItemUsuario {
  id: string;
  colaborador: string;
}

@Component({
  selector: 'app-penalidades',
  imports: [
    FormsModule,
    ToggleRegister,
    ListPenalidades,
    InicialPenalidades,
    SubListPenalidades,
    FormPenalidades,
    InfoPenalidades,
    ProcessPenalidades,
    FilterPenalidades,
    Auditoria,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './penalidades.html',
  styleUrl: './penalidades.scss',
})
export class Penalidades {
  /* INJEÇÃO DE DEPENDENCIAS DE SERVIÇOS */
  private penalidadesService = inject(PenalidadesService);
  private gestorService = inject(GestorService);
  private authService = inject(AuthService);
  private auditoriaService = inject(AuditoriaService);

  /* DADOS RETORNADOS DO SERVIÇO */
  protected readonly listar = this.penalidadesService.listarPenalidades;
  protected readonly buscar = this.penalidadesService.buscarPenalidade;
  protected readonly contador = this.penalidadesService.contadorPenalidades;
  protected readonly listarGestor = this.gestorService.listarGestor;
  protected readonly listarAuditoria = this.auditoriaService.auditoria;
  protected readonly buscarAuditoria = signal<AuditoriaData>({
    ...INICIALIZAR_AUDITORIA_ENTITY,
  });

  /* SIGNALS DAS ROTAS DE OPERAÇÃO E REGISTRO */
  protected operacaoEstado = signal<OperationType>(OperationMap.INICIAL);
  protected registroEstado = signal<RecordType>(RecordMap.INFORMACAO);
  protected filtroEstado = signal<FiltroPenalidadeType>(FiltroPenalidade.TOTAIS.valor);
  protected auditoriaEstado = signal<boolean>(true);
  protected itemAtivo = signal<string | null>(null);
  protected usuarioSelecionado = signal<ItemUsuario | null>(null);
  protected isFilter = signal<boolean | null>(null);

  /* ROTAS DE OPERAÇÃO */
  protected operationMap = OperationMap;

  /* CICLO DE VIDA PARA INICIALIZAR A LISTA */
  ngOnInit(): void {
    this.carregarGestor().subscribe();
    this.carregarContador().subscribe();
  }

  /* CICLO DE VIDA PARA LIMPAR O DADO DA BUSCA */
  ngOnDestroy(): void {
    this.penalidadesService.limparBuscar();
    this.gestorService.limparBuscar();
  }

  /* SIGNAL PARA AUTORIZAR OPERAÇÃO DE ACORDO COM O PERFIL */
  protected initialAuthorization = computed(() => {
    if (this.authService.getRole() === ROLES_MAP.ASN1) return true;
    return false;
  });

  /* FUNÇÃO DE CARREGAMENTO DE LISTA - Aplicado na sub-lista */
  private carregarPenalidades(id: string) {
    const campos = 'id,codigo,tipoPenalidade,situacaoPenalidade,dataInicial,dataFinal';
    const query = `campos=${campos}&colaboradorId=${id}`;
    return this.penalidadesService.listar(query);
  }

  /* FUNÇÃO DE CARREGAMENTO DE LISTA - Aplicado na lista */
  private carregarGestor() {
    const incluir = 'colaborador_parcial';
    const query = `incluir=${incluir}&status=${true}&gestor=${true}`;
    return this.gestorService.listar(query);
  }

  protected carregarContador() {
    const query = `gestor=${true}`;
    return this.penalidadesService.counter(query);
  }

  protected carregarDados(id: string) {
    return this.penalidadesService.buscar(id);
  }

  protected carregarAuditoria(field: string, query: string) {
    return this.auditoriaService.listar(field, query);
  }

  protected async mudarOperacao(operacao: OperationType, item?: string): Promise<void> {
    if (!operacao || operacao === OperationMap.INICIAL) {
      this.itemAtivo.set(null);
      this.usuarioSelecionado.set(null);
      this.isFilter.set(null);
      this.operacaoEstado.set(OperationMap.INICIAL);
      this.carregarContador().subscribe();
    }

    if (operacao === OperationMap.SUB_LISTA && item) {
      this.carregarUsuarioSelecionado(item);
      if (!this.itemAtivo()) this.itemAtivo.set(item);
      if (this.itemAtivo() !== item) {
        this.itemAtivo.set(item);
      }
      const colaboradorId = this.itemAtivo() ?? item;
      this.carregarPenalidades(colaboradorId).subscribe();
      this.isFilter.set(false);
      this.operacaoEstado.set(operacao);
    }

    if (operacao === OperationMap.FILTRAR) {
      const filtro = this.filtroEstado();
      this.isFilter.set(true);
      this.mudarFiltro(filtro);
    }

    if (operacao === OperationMap.REGISTRO && item) {
      await this.carregarRegistro(item);
      if (!this.usuarioSelecionado()) {
        const penalidade = this.buscar()!;
        this.carregarUsuarioSelecionado(penalidade?.colaboradorId);
      }
      this.mudarRegistro(RecordMap.INFORMACAO);
    }
    this.operacaoEstado.set(operacao);
  }

  private carregarUsuarioSelecionado(colaboradorId: string) {
    const colaborador = this.listarGestor().find((c) => c.colaboradorId === colaboradorId);
    const itemUsuario: ItemUsuario = {
      id: colaborador?.colaboradorId!,
      colaborador: colaborador?.colaborador?.nome!,
    };
    this.usuarioSelecionado.set(itemUsuario);
  }

  protected mudarFiltro(filtro: FiltroPenalidadeType) {
    this.filtroEstado.set(filtro);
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

  private async carregarRegistro(id: string): Promise<void> {
    const dado = await firstValueFrom(this.carregarDados(id)).catch(() => null);
    if (dado) {
      const field: string = 'registroId';
      await firstValueFrom(this.carregarAuditoria(field, id)).catch(() => null);
    }
  }

  protected exibirFiltroPenalidade(filtro: FiltroPenalidadeType): string {
    return Object.values(FiltroPenalidade).find((item) => item.valor === filtro)?.label ?? filtro;
  }
}
