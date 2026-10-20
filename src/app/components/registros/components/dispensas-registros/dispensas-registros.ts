import { Component, computed, inject, signal } from '@angular/core';

import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { firstValueFrom } from 'rxjs';
import { INICIALIZAR_AUDITORIA_ENTITY } from '../../../../constants/inicialize-auditoria.const';
import {
  OperationType,
  OperationMap,
  RecordType,
  RecordMap,
} from '../../../../constants/operation-map.const';
import { ROLES_MAP } from '../../../../constants/role-map.const';
import { FiltroDispensaType, FiltroDispensa } from '../../../../entities/dispensas.model';
import { AuditoriaData } from '../../../../interfaces/auditoria-data.interface';
import { AuditoriaService } from '../../../../services/auditoria.service';
import { AuthService } from '../../../../services/auth.service';
import { DispensasService } from '../../../../services/dispensas.service';
import { GestorService } from '../../../../services/gestor.service';
import { Auditoria } from '../../../auditoria/auditoria';
import { FilterDispensas } from '../../../dispensas/operation/filter-dispensas/filter-dispensas';
import { FormDispensas } from '../../../dispensas/operation/form-dispensas/form-dispensas';
import { InfoDispensas } from '../../../dispensas/operation/info-dispensas/info-dispensas';
import { InicialDispensas } from '../../../dispensas/operation/inicial-dispensas/inicial-dispensas';
import { ListDispensas } from '../../../dispensas/operation/list-dispensas/list-dispensas';
import { ProcessDispensas } from '../../../dispensas/operation/process-dispensas/process-dispensas';
import { SubListDispensas } from '../../../dispensas/operation/sub-list-dispensas/sub-list-dispensas';
import { ToggleAdm } from '../../../toggle-adm/toggle-adm';
import { ToggleAss } from '../../../toggle-ass/toggle-ass';

interface ItemUsuario {
  id: string;
  colaborador: string;
}

@Component({
  selector: 'app-dispensas-registros',
  imports: [
    FormsModule,
    ToggleAdm,
    ToggleAss,
    ListDispensas,
    InicialDispensas,
    SubListDispensas,
    FormDispensas,
    InfoDispensas,
    ProcessDispensas,
    FilterDispensas,
    Auditoria,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './dispensas-registros.html',
  styles: ``,
})
export class DispensasRegistros {
  /* INJEÇÃO DE DEPENDENCIAS DE SERVIÇOS */
  private dispensasService = inject(DispensasService);
  private gestorService = inject(GestorService);
  private authService = inject(AuthService);
  private auditoriaService = inject(AuditoriaService);

  /* DADOS RETORNADOS DO SERVIÇO */
  protected readonly listar = this.dispensasService.listarDispensas;
  protected readonly buscar = this.dispensasService.buscarDispensa;
  protected readonly contador = this.dispensasService.contadorDispensas;
  protected readonly listarGestor = this.gestorService.listarGestor;
  protected readonly listarAuditoria = this.auditoriaService.auditoria;
  protected readonly buscarAuditoria = signal<AuditoriaData>({
    ...INICIALIZAR_AUDITORIA_ENTITY,
  });

  /* SIGNALS DAS ROTAS DE OPERAÇÃO E REGISTRO */
  protected operacaoEstado = signal<OperationType>(OperationMap.INICIAL);
  protected registroEstado = signal<RecordType>(RecordMap.INFORMACAO);
  protected filtroEstado = signal<FiltroDispensaType>(FiltroDispensa.TOTAIS.valor);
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
    this.dispensasService.limparBuscar();
    this.gestorService.limparBuscar();
  }

  /* SIGNAL PARA AUTORIZAR OPERAÇÃO DE ACORDO COM O PERFIL */
  protected initialAuthorization = computed(() => {
    if (this.authService.getRole() !== ROLES_MAP.ASN1) return true;
    return false;
  });

  /* FUNÇÃO DE CARREGAMENTO DE LISTA - Aplicado na sub-lista */
  private carregarDispensas(id: string) {
    const campos = 'id,codigo,tipoDispensa,situacaoDispensa,dataInicial,dataFinal';
    const query = `campos=${campos}&colaboradorId=${id}`;
    return this.dispensasService.listar(query);
  }

  /* FUNÇÃO DE CARREGAMENTO DE LISTA - Aplicado na lista */
  private carregarGestor() {
    const incluir = 'colaborador_parcial';
    const query = `incluir=${incluir}&gestor=${false}`;
    return this.gestorService.listar(query);
  }

  protected carregarContador() {
    const query = `gestor=${false}`;
    return this.dispensasService.counter(query);
  }

  protected carregarDados(id: string) {
    return this.dispensasService.buscar(id);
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
      const usuarioId = this.itemAtivo() ?? item;
      this.carregarDispensas(usuarioId).subscribe();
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
        const dispensa = this.buscar()!;
        this.carregarUsuarioSelecionado(dispensa?.colaboradorId);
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

  protected mudarFiltro(filtro: FiltroDispensaType) {
    this.filtroEstado.set(filtro);
  }

  protected mudarRegistro(registro: RecordType): void {
    console.log(registro, ' - dispensas-registros');
    console.log(this.itemAtivo(), this.buscar());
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

  protected exibirFiltroDispensa(filtro: FiltroDispensaType): string {
    return Object.values(FiltroDispensa).find((item) => item.valor === filtro)?.label ?? filtro;
  }
}
