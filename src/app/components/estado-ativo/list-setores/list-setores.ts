import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CompetenciaSetorialGestorService } from '../anexos/competencia-setorial-gestor.service';
import { SetorCompetenciaModel } from '../anexos/estado-ativo.model';
import { rotaAtivosDoSetor } from '../anexos/estado-ativo.routes';

interface ItemSetor {
  setor: SetorCompetenciaModel;
  rota: string[];
  query: { nome: string };
}

@Component({
  selector: 'app-list-setores',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './list-setores.html',
  styleUrl: './list-setores.scss',
})
export class ListSetores implements OnInit {
  private readonly service = inject(CompetenciaSetorialGestorService);

  readonly setorAtivo = input<string>('');

  private readonly tentou = signal(false);

  protected setores = this.service.setoresOrdenados;
  protected erro = this.service.erro;

  protected carregando = computed(
    () => this.service.carregando() || (!this.tentou() && !this.setores().length),
  );

  protected resumo = computed(() => {
    const lista = this.setores();
    return {
      setores: lista.length,
      comAtivos: lista.filter((s) => (s.totalAtivos ?? 0) > 0).length,
    };
  });

  protected itens = computed<ItemSetor[]>(() =>
    this.setores().map((setor) => ({
      setor,
      rota: rotaAtivosDoSetor(setor.setorId),
      query: { nome: setor.descricao ?? '' },
    })),
  );

  ngOnInit(): void {
    if (this.setores().length) {
      this.tentou.set(true);
      return;
    }

    if (this.service.carregando()) {
      this.tentou.set(true);
      return;
    }

    this.carregar();
  }

  protected carregar(): void {
    this.service.listarDoGestor().subscribe({
      next: () => this.tentou.set(true),
      error: () => this.tentou.set(true),
    });
  }

  protected recarregar(): void {
    this.service.limpar();
    this.tentou.set(false);
    this.carregar();
  }
}
