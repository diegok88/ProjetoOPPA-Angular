import { Routes } from '@angular/router';
import { EstadoAtivo } from '../estado-ativo';

export const ROTAS_ESTADO_ATIVO = {
  dashboard: 'dashboard-user',
  raiz: 'estados-ativos',
} as const;

export const rotaSetores = (): string[] => [
  `/${ROTAS_ESTADO_ATIVO.dashboard}`,
  ROTAS_ESTADO_ATIVO.raiz,
];

export const rotaAtivosDoSetor = (setorId: string): string[] => [
  `/${ROTAS_ESTADO_ATIVO.dashboard}`,
  ROTAS_ESTADO_ATIVO.raiz,
  setorId,
];

export const ESTADO_ATIVO_ROUTES: Routes = [
  {
    path: '',
    component: EstadoAtivo,
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('../sem-setor/sem-setor').then((m) => m.SemSetor),
      },
      {
        path: ':setorId',
        loadComponent: () => import('../ativos-setor/ativos-setor').then((m) => m.AtivosSetor),
      },
    ],
  },
];
