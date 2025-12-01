import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../../services/autenticacao/autenticador';
import { Router } from '@angular/router';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Não adiciona token na rota de login
  if (request.url.includes('/login')) {
    return next(request);
  }

  // Obtém o token
  const token = authService.obterToken();

  // Se tiver token, clona a requisição e adiciona o header Authorization
  if (token && !authService.isTokenExpirado(token)) {
    request = request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  // Continua com a requisição e trata erros
  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      // Se o erro for 401 (não autorizado), faz logout
      if (error.status === 401 || error.status === 403) {
        console.error('Token inválido ou expirado. Fazendo logout...');
        authService.logout();
      }

      return throwError(() => error);
    })
  );
};