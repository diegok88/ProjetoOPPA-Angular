import { Component, computed, effect, inject, input, OnInit, output, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';

import { forkJoin, Subscription, timer } from 'rxjs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TagAtivosModel } from '../../../../entities/tag-ativo.model';
import { AtivosModel } from '../../../../entities/ativos.model';
import { TagAtivosService } from '../../../../services/tag-ativo.service';
import { AuthService } from '../../../../services/auth.service';
import { OperationMap, OperationType } from '../../../../constants/operation-map.const';

interface ItemTags {
  operacao: OperationType;
  item?: string;
}

@Component({
  selector: 'app-list-tag-ativos',
  imports: [MatTableModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './list-tag-ativos.html',
  styles: `
    th.mat-mdc-header-cell:nth-child(1),
    td.mdc-data-table__cell:nth-child(1) {
      width: 15%;
    }
    th.mat-mdc-header-cell:nth-child(3),
    td.mdc-data-table__cell:nth-child(3) {
      width: 15%;
    }
  `,
})
export class ListTagAtivos implements OnInit {
  private tagAtivoService = inject(TagAtivosService);

  protected displayedColumnsTags: string[] = ['codigo', 'descricao', 'acao'];
  protected displayedColumnsAtivos: string[] = ['codigo', 'ativo', 'acao'];

  public listarAtivos = input<AtivosModel[] | []>([]);
  public abrirRegistro = output<ItemTags>();

  protected listarTags = this.tagAtivoService.listarTagAtivos;
  protected isTagAtivo = signal<boolean>(false);

  private readonly tempoMinimoListarAtivos = signal<boolean>(false);
  private readonly dadosRecebidosListarAtivos = signal<boolean>(false);

  protected readonly carregandoTags = signal<boolean>(false);

  private inscricaoListarAtivos?: Subscription;
  private inscricaoListarTags?: Subscription;

  protected carregandoListarAtivos = computed(
    () => !(this.dadosRecebidosListarAtivos() && this.tempoMinimoListarAtivos()),
  );

  private readonly efeitoCarregamento = effect(() => {
    if (this.listarAtivos() !== undefined) {
      console.log(this.listarAtivos());
      this.dadosRecebidosListarAtivos.set(true);
    }
  });

  ngOnInit(): void {
    timer(1500).subscribe(() => this.tempoMinimoListarAtivos.set(true));
  }

  ngOnDestroy(): void {
    this.inscricaoListarAtivos?.unsubscribe();
    this.inscricaoListarTags?.unsubscribe();
  }

  private carregarTags(id: string) {
    const query = `ativoId=${id}&status=${true}&ordenacao=${'filtrar'}&decisao=${'listar'}`;
    return this.tagAtivoService.listar(query);
  }

  protected exibirTags(id: string) {
    this.isTagAtivo.set(true);
    this.carregandoTags.set(true);

    this.inscricaoListarTags?.unsubscribe();
    this.inscricaoListarTags = forkJoin([this.carregarTags(id), timer(1500)]).subscribe({
      next: () => this.carregandoTags.set(false),
      error: () => this.carregandoTags.set(false),
    });
  }

  protected sairTags(): void {
    this.inscricaoListarTags?.unsubscribe();
    this.tagAtivoService.limparListar();
    this.carregandoTags.set(false);
    this.isTagAtivo.set(false);
  }

  protected onAbrirRegistro(id: string): void {
    const operacaoExecutada: OperationType = OperationMap.REGISTRO;

    const dados: ItemTags = { operacao: operacaoExecutada, item: id };
    this.abrirRegistro.emit(dados);
  }
}
