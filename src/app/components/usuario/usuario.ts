import { Component, inject, OnDestroy, OnInit, signal, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuditoriaData } from '../../interfaces/auditoria-data.interface';
import { AuditoriaService } from '../../services/auditoria.service';
import { UsuarioService } from '../../services/usuario.service';
import { Escalas } from '../../entities/usuario.model';
import {
  OperationMap,
  OperationType,
  RecordMap,
  RecordType,
} from '../../constants/operation-map.const';
import { INICIALIZAR_AUDITORIA_ENTITY } from '../../constants/inicialize-auditoria.const';
import { AuditUsuario } from './operation/audit-usuario/audit-usuario';
import { FormUsuario } from './operation/form-usuario/form-usuario';
import { InfoUsuario } from './operation/info-usuario/info-usuario';
import { InicialUsuario } from './operation/inicial-usuario/inicial-usuario';
import { ListUsuario } from './operation/list-usuario/list-usuario';
import { ProcessUsuario } from './operation/process-usuario/process-usuario';
import { MatIconModule } from '@angular/material/icon';
import { Toogle } from '../toogle/toogle';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { GestorService } from '../../services/gestor.service';
import { Auditoria } from '../auditoria/auditoria';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-usuario',
  imports: [
    FormsModule,
    MatIconModule,
    MatButtonModule,
    MatListModule,
    Auditoria,
    FormUsuario,
    InfoUsuario,
    InicialUsuario,
    ListUsuario,
    ProcessUsuario,
    Toogle,
  ],
  templateUrl: './usuario.html',
  styleUrl: './usuario.scss',
  encapsulation: ViewEncapsulation.None,
})
export class Usuario implements OnInit, OnDestroy {
  /* INJEÇÃO DE DEPENDENCIAS DE SERVIÇOS */
  private usuarioService = inject(UsuarioService);
  private gestorService = inject(GestorService);
  private auditoriaService = inject(AuditoriaService);

  /* DADOS RETORNADOS DO SERVIÇO */
  protected readonly listar = this.gestorService.listarGestor;
  protected readonly buscar = this.usuarioService.buscarUsuario;
  protected readonly contador = this.gestorService.contadorGestor;
  protected readonly listarAuditoria = this.auditoriaService.auditoria;
  protected readonly buscarAuditoria = signal<AuditoriaData>({ ...INICIALIZAR_AUDITORIA_ENTITY });

  protected escalas = Escalas;

  /* SIGNALS DAS ROTAS DE OPERAÇÃO E REGISTRO */
  protected operacaoEstado = signal<OperationType>(OperationMap.INICIAL);
  protected registroEstado = signal<RecordType>(RecordMap.INFORMACAO);
  protected auditoriaEstado = signal<boolean>(true);

  /* ROTAS DE OPERAÇÃO */
  protected operationMap = OperationMap;

  /* CICLO DE VIDA PARA INICIALIZAR A LISTA */
  ngOnInit(): void {
    this.carregarGestor().subscribe();
    this.carregarContador().subscribe();
  }

  /* CICLO DE VIDA PARA LIMPAR O DADO DA BUSCA */
  ngOnDestroy(): void {
    this.usuarioService.limparBuscar();
    this.gestorService.limparBuscar();
  }

  /* SIGNAL PARA AUTORIZAR OPERAÇÃO DE ACORDO COM  O PERFIL - verificar a aplicabilidade */

  /* FUNÇÃO DE CARREGAMENTO DE LISTA */
  private carregarGestor() {
    const incluir = 'colaborador_parcial';
    const query = `incluir=${incluir}&gestor=${true}`;
    return this.gestorService.listar(query);
  }

  /* FUNÇÃO DE CARREGAMENTO DE CONTADOR */
  protected carregarContador() {
    return this.gestorService.counter();
  }

  /* FUNÇÃO DE CARREGAMENTO O DADO SELECIONADO */
  protected carregarDados(id: string) {
    return this.usuarioService.buscar(id);
  }

  /* FUNÇÃO DE CARREGAMENTO DE LISTA DE AUDITORIA */
  protected carregarAuditoria(field: string, query: string) {
    return this.auditoriaService.listar(field, query);
  }

  /* FUNÇÃO DE MUDANÇA DE OPERAÇÃO */
  protected async mudarOperacao(operacao: OperationType, item?: string): Promise<void> {
    if (!operacao || operacao === OperationMap.INICIAL) {
      this.carregarGestor().subscribe();
      this.carregarContador().subscribe();
      this.operacaoEstado.set(OperationMap.INICIAL);
    }
    if (operacao === OperationMap.REGISTRO) {
      if (item) {
        await this.carregarRegistro(item);
      } else this.operacaoEstado.set(OperationMap.INICIAL);
      this.mudarRegistro(RecordMap.INFORMACAO);
    }
    this.operacaoEstado.set(operacao);
  }

  /* FUNÇÃO DE MUDANÇA DE REGISTRO */
  protected mudarRegistro(registro: RecordType): void {
    if (registro === RecordMap.ATUALIZAR) {
      this.registroEstado.set(registro);
    }
    this.auditoriaEstado.set(true);
    this.registroEstado.set(registro);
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
  private async carregarRegistro(id: string): Promise<void> {
    const dado = await firstValueFrom(this.carregarDados(id)).catch(() => null);
    if (dado) {
      const field: string = 'registroId';
      await firstValueFrom(this.carregarAuditoria(field, id)).catch(() => null);
    }
  }
}
