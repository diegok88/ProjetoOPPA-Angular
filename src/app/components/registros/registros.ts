import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatCardModule } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';

@Component({
  selector: 'app-registros',
  imports: [RouterLink, RouterOutlet, MatCardModule, MatIcon],
  templateUrl: './registros.html',
  styleUrl: './registros.scss',
})
export class Registros {
  /* CRIAÇÃO DE ROTA DENTRO DO CONTAINER DO COMPONENTE */
  private router = inject(Router);

  readonly cards = [
    { path: 'dispensas-registros', label: 'Dispensas', icon: 'Calendar_Add_On', color: 'orange' },
    { path: 'penalidades-registros', label: 'Penalidades', icon: 'Warning', color: 'red' },
    { path: 'usuarios-registros', label: 'Colaboradores', icon: 'Badge', color: 'green' },
  ];

  isIndex = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map(() => this.router.url.split('?')[0].endsWith('/registros')),
    ),
    { initialValue: this.router.url.split('?')[0].endsWith('/registros') },
  );

  /* IDENTIFICAÇÃO DE TELA ATUAL */
  protected registroAtual = signal<string>('');

  protected identificacaoRegistro(dado: string): void {
    this.registroAtual.set(dado);
  }
}
