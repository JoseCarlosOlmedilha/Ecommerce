import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/autenticacao/autenticador';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Verifica se o usuário está autenticado
  if (authService.isAuthenticated()) {
    console.log('Usuário autenticado - acesso permitido');
    return true;
  }

  // Se não estiver autenticado, redireciona para login
  console.log('Usuário NÃO autenticado - redirecionando para login');
  router.navigate(['/login'], {
    queryParams: { returnUrl: state.url } // Salva a URL que tentou acessar
  });
  
  return false;
};