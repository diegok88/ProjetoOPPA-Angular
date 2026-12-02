import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { combineLatest } from 'rxjs';
import { AtivosSetorService } from '../anexos/ativos-setor.service';
import { CompetenciaSetorialGestorService } from '../anexos/competencia-setorial-gestor.service';
import { EstadoAtivoListagemModel } from '../anexos/estado-ativo.model';
import { rotaSetores } from '../anexos/estado-ativo.routes';
import { CardEstadoAtivoComponent } from '../card-estado-ativo/card-estado-ativo';
import { SemAtivos } from '../sem-ativos/sem-ativos';

@Component({
  selector: 'app-ativos-setor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CardEstadoAtivoComponent, SemAtivos, MatButtonModule, MatIconModule],
  templateUrl: './ativos-setor.html',
  styleUrl: './ativos-setor.scss',
})
export class AtivosSetor {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(AtivosSetorService);
  private readonly setores = inject(CompetenciaSetorialGestorService);

  private readonly setorIdSignal = signal('');
  private readonly nomeSignal = signal('Setor');

  protected setorId = this.setorIdSignal.asReadonly();
  protected nomeSetor = this.nomeSignal.asReadonly();

  protected ativos = this.service.ativosOrdenados;
  protected resumo = this.service.resumo;
  protected contador = this.service.contador;
  protected carregando = this.service.carregando;
  protected conectado = this.service.isConectado;
  protected vazio = this.service.vazio;
  protected aviso = this.service.aviso;

  protected selecionadoId = signal<string | null>(null);

  protected totais = computed(() => {
    const r = this.resumo();
    return {
      total: r.total,
      produzindo: r.produzindo,
      parado: r.parado,
      falha: r.falha,
    };
  });

  constructor() {
    combineLatest([this.route.paramMap, this.route.queryParamMap])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([params, query]) => {
        const setorId = params.get('setorId') ?? '';
        if (!setorId) return;

        const nome =
          query.get('nome') ??
          (history.state as { nome?: string } | null)?.nome ??
          this.setores.setorPorId(setorId)?.descricao ??
          'Setor selecionado';

        const trocou = this.setorIdSignal() !== setorId;
        if (trocou) this.selecionadoId.set(null);

        this.setorIdSignal.set(setorId);
        this.nomeSignal.set(nome);

        this.service.entrarNoSetor(setorId);
      });
  }

  /** Volta para a rota vazia — é lá que o SemSetor é renderizado */
  protected voltar(): void {
    this.service.sairDoSetor();
    this.router.navigate(rotaSetores());
  }

  protected segundos(valor: number | null | undefined): string {
    const total = Number(valor);
    if (!Number.isFinite(total) || total <= 0) return '0s';

    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = Math.floor(total % 60);

    if (h > 0) return `${h}h ${String(m).padStart(2, '0')}min`;
    if (m > 0) return `${m}min ${String(s).padStart(2, '0')}s`;
    return `${s}s`;
  }

  protected tempo(estado: EstadoAtivoListagemModel): number {
    return this.service.tempoDecorrido(estado);
  }

  protected abrirDetalhe(estado: EstadoAtivoListagemModel): void {
    this.selecionadoId.set(estado.tagAtivoId);
  }

  protected atualizar(): void {
    this.service.recarregar();
  }

  protected fecharAviso(): void {
    this.service.fecharAviso();
  }
}
