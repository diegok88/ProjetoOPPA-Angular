import { Routes } from '@angular/router';
import { roleGuard } from './constants/role.guard';
import { AccessDenied } from './modules/access-denied/access-denied';
import { DashboardUser } from './modules/dashboard-user/dashboard-user';
import { LoginUser } from './modules/login-user/login-user';
import { ROLES_MAP } from './constants/role-map.const';
import { eficienciaGestorGuard } from './components/eficiencia-operacional/anexos/eficiencia-gestor.guard';
import { PageInitial } from './modules/page-initial/page-initial';

export const routes: Routes = [
  {
    path: 'page-initial',
    component: PageInitial,
  },
  {
    path: 'login-user',
    component: LoginUser,
  },
  {
    path: 'dashboard-user',
    component: DashboardUser,
    canActivate: [roleGuard],
    children: [
      {
        path: 'principal',
        loadComponent: () => import('./components/principal/principal').then((p) => p.Principal),
        canActivate: [roleGuard],
        data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.ADN1, ROLES_MAP.GER1, ROLES_MAP.SUP1] },
      },
      //  GESTÃO
      {
        path: 'usuario',
        loadComponent: () => import('./components/usuario/usuario').then((u) => u.Usuario),
        canActivate: [roleGuard],
        data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.ADN1, ROLES_MAP.GER1, ROLES_MAP.SUP1] },
      },
      {
        path: 'alocacao-operacional',
        loadComponent: () =>
          import('./components/alocacao-operacional/alocacao-operacional').then(
            (a) => a.AlocacaoOperacional,
          ),
        canActivate: [roleGuard],
        data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.SUP1] },
      },
      {
        path: 'competencia-operacional',
        loadComponent: () =>
          import('./components/competencia-operacional/competencia-operacional').then(
            (c) => c.CompetenciaOperacional,
          ),
        canActivate: [roleGuard],
        data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.SUP1] },
      },
      {
        path: 'competencia-setorial',
        loadComponent: () =>
          import('./components/competencia-setorial/competencia-setorial').then(
            (c) => c.CompetenciaSetorial,
          ),
        canActivate: [roleGuard],
        data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.GER1] },
      },
      {
        path: 'dispensas',
        loadComponent: () => import('./components/dispensas/dispensas').then((d) => d.Dispensas),
        canActivate: [roleGuard],
        data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.ADN1, ROLES_MAP.GER1, ROLES_MAP.SUP1] },
      },
      {
        path: 'penalidades',
        loadComponent: () =>
          import('./components/penalidades/penalidades').then((p) => p.Penalidades),
        canActivate: [roleGuard],
        data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.ADN1, ROLES_MAP.GER1, ROLES_MAP.SUP1] },
      },
      //  ASSISTENCIA
      {
        path: 'perfil',
        loadComponent: () => import('./components/perfil/perfil').then((p) => p.Perfil),
        canActivate: [roleGuard],
        data: { roles: [ROLES_MAP.ASN1] },
      },
      {
        path: 'registros',
        loadComponent: () => import('./components/registros/registros').then((r) => r.Registros),
        canActivate: [roleGuard],
        data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.ADN1] },
        children: [
          {
            path: 'dispensas-registros',
            loadComponent: () =>
              import(
                './components/registros/components/dispensas-registros/dispensas-registros'
              ).then((r) => r.DispensasRegistros),
            canActivate: [roleGuard],
            data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.ADN1] },
          },
          {
            path: 'penalidades-registros',
            loadComponent: () =>
              import(
                './components/registros/components/penalidades-registros/penalidades-registros'
              ).then((p) => p.PenalidadesRegistros),
            canActivate: [roleGuard],
            data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.ADN1] },
          },
          {
            path: 'usuarios-registros',
            loadComponent: () =>
              import(
                './components/registros/components/usuarios-registros/usuarios-registros'
              ).then((u) => u.UsuariosRegistros),
            canActivate: [roleGuard],
            data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.ADN1] },
          },
        ],
      },
      //  EMPRESA
      {
        path: 'empresa',
        loadComponent: () => import('./components/empresa/empresa').then((e) => e.Empresa),
        canActivate: [roleGuard],
        data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.ADN1] },
      },
      {
        path: 'setores',
        loadComponent: () => import('./components/setores/setores').then((s) => s.Setores),
        canActivate: [roleGuard],
        data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.ADN1] },
      },
      //  ATIVOS
      {
        path: 'ativos',
        loadComponent: () => import('./components/ativos/ativos').then((a) => a.Ativos),
        canActivate: [roleGuard],
        data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.ADN1] },
      },
      {
        path: 'tag-ativo',
        loadComponent: () => import('./components/tag-ativo/tag-ativo').then((t) => t.TagAtivo),
        canActivate: [roleGuard],
        data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.ADN1] },
      },
      {
        path: 'falhas',
        loadComponent: () => import('./components/falhas/falhas').then((f) => f.Falhas),
        canActivate: [roleGuard],
        data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.ADN1] },
      },
      {
        path: 'solucoes',
        loadComponent: () => import('./components/solucoes/solucoes').then((s) => s.Solucoes),
        canActivate: [roleGuard],
        data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.ADN1] },
      },
      // EFICIÊNCIA
      {
        path: 'eficiencia-operacional',
        canActivate: [roleGuard, eficienciaGestorGuard],
        data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.GER1, ROLES_MAP.SUP1] },
        children: [
          {
            path: 'gestor/:gestorId',
            loadComponent: () =>
              import('./components/eficiencia-operacional/eficiencia-operacional').then(
                (e) => e.EficienciaOperacional,
              ),
            canActivate: [roleGuard],
            data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.GER1, ROLES_MAP.SUP1] },
            children: [
              {
                path: '',
                loadComponent: () =>
                  import(
                    './components/eficiencia-operacional/operation/resumo-eficiencia/resumo-eficiencia'
                  ).then((r) => r.ResumoEficiencia),
              },
              {
                path: 'operador/:operadorId',
                loadComponent: () =>
                  import(
                    './components/eficiencia-operacional/operation/operador-eficiencia/operador-eficiencia'
                  ).then((o) => o.OperadorEficiencia),
              },
              {
                path: 'operador/:operadorId/registros',
                loadComponent: () =>
                  import(
                    './components/eficiencia-operacional/operation/registros-eficiencia-operador/registros-eficiencia-operador'
                  ).then((r) => r.RegistrosEficienciaOperador),
              },
              {
                path: 'registros',
                loadComponent: () =>
                  import(
                    './components/eficiencia-operacional/operation/registros-eficiencia/registros-eficiencia'
                  ).then((r) => r.RegistrosEficiencia),
              },
            ],
          },
        ],
      },
      {
        path: 'estados-ativos',
        loadChildren: () =>
          import('./components/estado-ativo/anexos/estado-ativo.routes').then(
            (m) => m.ESTADO_ATIVO_ROUTES,
          ),
      },
      //  USUÁRIOS
      {
        path: 'informacoes',
        loadComponent: () =>
          import('./components/informacoes/informacoes').then((i) => i.Informacoes),
        canActivate: [roleGuard],
        data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.ADN1, ROLES_MAP.GER1, ROLES_MAP.SUP1] },
      },
      {
        path: 'trocar-senha',
        loadComponent: () =>
          import('./components/trocar-senha/trocar-senha').then((t) => t.TrocarSenha),
        canActivate: [roleGuard],
        data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.ADN1, ROLES_MAP.GER1, ROLES_MAP.SUP1] },
      },
      {
        path: 'trocar-pin',
        loadComponent: () => import('./components/trocar-pin/trocar-pin').then((t) => t.TrocarPin),
        canActivate: [roleGuard],
        data: { roles: [ROLES_MAP.ASN1, ROLES_MAP.ADN1, ROLES_MAP.GER1, ROLES_MAP.SUP1] },
      },
      //  Adicione aqui as outras subrotas declaradas no MenuService
      {
        path: '',
        redirectTo: 'principal',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: 'access-denied',
    component: AccessDenied,
  },
  { path: '', redirectTo: '/page-initial', pathMatch: 'full' },
  { path: '**', redirectTo: '/page-initial' },
];
