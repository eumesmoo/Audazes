import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Functional Guard (Padrão Angular 17+)
 * Protege rotas no navegador usando reatividade via Signals e verificação de RBAC
 */
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Acessa o Signal computado sem precisar de Subscriptions (RxJS)
  const isAuthenticated = authService.isAuthenticated();

  if (!isAuthenticated) {
    // Redireciona para o login e salva a URL pretendida para UX fluida
    return router.createUrlTree(['/auth/login'], { queryParams: { returnUrl: state.url } });
  }

  // Lógica RBAC (Role-Based Access Control) opcional configurada no app.routes.ts
  const requiredRoles = route.data?.['roles'] as Array<string>;
  
  if (requiredRoles && requiredRoles.length > 0) {
    const userRole = authService.currentUserRole();
    
    if (!userRole || !requiredRoles.includes(userRole)) {
      // Perfil logado não tem autorização
      return router.createUrlTree(['/403-forbidden']);
    }
  }

  // Autorizado
  return true;
};
