import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

/**
 * Functional Interceptor (Angular 17+)
 * Intercepta todas as requisições HTTP para injetar o Access Token de forma reativa.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Obtém o token direto do estado nativo (Signal) da aplicação
  const token = authService.accessToken();

  let authReq = req;

  // Se o token existe, clona a requisição adicionando o Header
  if (token) {
    authReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`),
    });
  }

  // Envia a requisição e monitora possíveis falhas HTTP (Ex: 401 Unauthorized)
  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Se retornar 401, o token na memória expirou.
      // O Refresh Token está em cookie HttpOnly e deve ser validado via endpoint específico.
      if (error.status === 401) {
        // Dispararia a lógica de "Silent Refresh" ou faria logout
        authService.logout();
        router.navigate(['/auth/login']);
      }
      return throwError(() => error);
    })
  );
};
