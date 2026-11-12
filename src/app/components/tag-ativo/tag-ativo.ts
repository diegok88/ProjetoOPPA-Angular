import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { INICIALIZAR_AUDITORIA_ENTITY } from '../../constants/inicialize-auditoria.const';
import {
  OperationType,
  OperationMap,
  RecordType,
  RecordMap,
} from '../../constants/operation-map.const';
import { ROLES_MAP } from '../../constants/role-map.const';
import {
  TagAtivosForm,
  INICIALIZAR_TAGATIVOS_FORMS,
  FiltroTagAtivosType,
  FiltroTagAtivos,
} from '../../entities/tag-ativo.model';
import { AuditoriaData } from '../../interfaces/auditoria-data.interface';
import { AuditoriaService } from '../../services/auditoria.service';
import { AuthService } from '../../services/auth.service';
import { TagAtivosService } from '../../services/tag-ativo.service';
import { Toogle } from '../toogle/toogle';
import { FormTagAtivos } from './operation/form-tag-ativos/form-tag-ativos';
import { InfoTagAtivos } from './operation/info-tag-ativos/info-tag-ativos';
import { InicialTagAtivos } from './operation/inicial-tag-ativos/inicial-tag-ativos';
import { ProcessTagAtivos } from './operation/process-tag-ativos/process-tag-ativos';
import { ListTagAtivos } from './operation/list-tag-ativos/list-tag-ativos';
import { Auditoria } from '../auditoria/auditoria';
import { AtivosService } from '../../services/ativos.service';
import { firstValueFrom } from 'rxjs';
import { FilterTagAtivos } from './operation/filter-tag-ativos/filter-tag-ativos';

interface ItemTagAtivo {
  operacao: OperationType;
  item?: string;
}

@Component({
  selector: 'app-tag-ativo',
  imports: [
    FormsModule,
    InicialTagAtivos,
    ListTagAtivos,
    FormTagAtivos,
    FilterTagAtivos,
    Toogle,
    InfoTagAtivos,
    ProcessTagAtivos,
    Auditoria,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './tag-ativo.html',
  styleUrl: './tag-ativo.scss',
})
export class TagAtivo implements OnInit, OnDestroy {
  /* INJEÇÃO DE DEPENDENCIAS DE SERVIÇOS */
  private ativosService = inject(AtivosService);
  private tagAtivosService = inject(TagAtivosService);
  private authService = inject(AuthService);
  private auditoriaService = inject(AuditoriaService);

  /* DADOS RETORNADOS DO SERVIÇO */
  protected readonly listarAtivos = this.ativosService.listarAtivos;
  protected readonly buscarTagAtivo = this.tagAtivosService.buscarTagAtivo;
  protected readonly contador = this.tagAtivosService.contadorTagAtivos;
  protected readonly listarAuditoria = this.auditoriaService.auditoria;
  protected readonly buscarAuditoria = signal<AuditoriaData>({
    ...INICIALIZAR_AUDITORIA_ENTITY,
  });

  /* SIGNALS DAS ROTAS DE OPERAÇÃO E REGISTRO */
  protected operacaoEstado = signal<OperationType>(OperationMap.INICIAL);
  protected registroEstado = signal<RecordType>(RecordMap.INFORMACAO);
  protected auditoriaEstado = signal<boolean>(true);
  protected filtroEstado = signal<FiltroTagAtivosType>(FiltroTagAtivos.TOTAIS.valor);
  protected tagSelecionado = signal<string | null>(null);

  /* ROTAS DE OPERAÇÃO */
  protected operationMap = OperationMap;

  /* CICLO DE VIDA PARA INICIALIZAR A LISTA */
  ngOnInit(): void {
    this.inicializar();
  }

  /* CICLO DE VIDA PARA LIMPAR O DADO DA BUSCA */
  ngOnDestroy(): void {
    this.tagAtivosService.limparTodos();
    this.ativosService.limparTodos();
  }

  private inicializar() {
    this.carregarAtivos().subscribe();
    this.carregarContador().subscribe();
    console.log(this.listarAtivos());
  }

  /* FUNÇÃO DE CARREGAMENTO DE LISTA */
  private carregarAtivos() {
    const empresa = this.authService.getPerfil()?.empresaId;
    const campos = 'id,codigo,descricao,modelo';
    const query = `empresaId=${empresa}&campos=${campos}`;
    return this.ativosService.listar(query);
  }

  private carregarTagAtivos(id: string) {
    const query = `ativoId=${id}&status=${true}&ordenacao=${'filtrar'}&decisao=${'listar'}`;
    return this.tagAtivosService.listar(query);
  }

  /* FUNÇÃO DE CARREGAMENTO DE CONTADOR */
  protected carregarContador() {
    return this.tagAtivosService.counter();
  }

  /* FUNÇÃO DE CARREGAMENTO O DADO SELECIONADO */
  protected carregarDados(id: string) {
    return this.tagAtivosService.buscar(id);
  }

  private async carregarRegistro(id: string): Promise<void> {
    const dado = await firstValueFrom(this.carregarDados(id)).catch(() => null);
    if (dado) {
      const field: string = 'registroId';
      await firstValueFrom(this.carregarAuditoria(field, id)).catch(() => null);
    }
  }

  /* FUNÇÃO DE CARREGAMENTO DE LISTA DE AUDITORIA */
  protected carregarAuditoria(field: string, query: string) {
    return this.auditoriaService.listar(field, query);
  }

  /* FUNÇÃO DE MUDANÇA DE OPERAÇÃO */
  protected async mudarOperacao(dados: ItemTagAtivo): Promise<void> {
    console.log(dados.operacao);
    if (!dados.operacao || dados.operacao === OperationMap.INICIAL) {
      this.carregarContador().subscribe();
      if (dados.item) this.carregarTagAtivos(dados.item).subscribe();
      this.operacaoEstado.set(dados.operacao);
      this.tagAtivosService.limparContador();
      this.tagSelecionado.set(null);
    }
    if (dados.operacao === OperationMap.FILTRAR) {
      const filtro = this.filtroEstado();
      this.mudarFiltro(filtro);
    } else if (dados.operacao === OperationMap.CADASTRAR) {
      this.operacaoEstado.set(dados.operacao);
    } else if (dados.operacao === OperationMap.REGISTRO && dados.item) {
      this.tagAtivosService.limparBuscar();
      await this.carregarRegistro(dados.item);
      this.tagSelecionado.set(this.buscarTagAtivo()?.descricao!);
      this.registroEstado.set(RecordMap.INFORMACAO);
      this.operacaoEstado.set(dados.operacao);
    }
    this.operacaoEstado.set(dados.operacao);
  }

  /* FUNÇÃO DE MUDANÇA DE REGISTRO */
  protected mudarRegistro(registro: RecordType): void {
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

  protected mudarFiltro(filtro: FiltroTagAtivosType) {
    this.filtroEstado.set(filtro);
  }

  protected voltar() {
    this.tagAtivosService.limparBuscar();
    const dados: ItemTagAtivo = { operacao: OperationMap.INICIAL };
    this.mudarOperacao(dados);
  }

  protected exibirFiltroTag(filtro: FiltroTagAtivosType): string {
    return Object.values(FiltroTagAtivos).find((item) => item.valor === filtro)?.label ?? filtro;
  }
}
