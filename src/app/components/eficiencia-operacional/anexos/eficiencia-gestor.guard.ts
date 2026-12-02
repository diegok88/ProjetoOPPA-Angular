import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

export const eficienciaGestorGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const auth = inject(AuthService);

  if (route.paramMap.has('gestorId') || state.url.includes('/gestor/')) {
    return true;
  }

  const perfil = auth.getPerfil() as { id?: string } | null;
  const gestorId = perfil?.id;

  if (!gestorId) {
    return router.createUrlTree(['/dashboard-user/principal']);
  }

  return router.createUrlTree(['/dashboard-user/eficiencia-operacional/gestor', gestorId]);
};
