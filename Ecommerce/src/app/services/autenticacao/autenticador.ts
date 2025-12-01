import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';

// Interface para tipagem da resposta de login - ATUALIZADA
export interface LoginResponse {
  token: string;
  tipo?: string;
  clienteId?: number;  // ← MUDOU DE userId PARA clienteId
  nome?: string;
}

// Interface para as credenciais
export interface Credenciais {
  login: string;
  senha: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/login';
  private readonly TOKEN_KEY = 'auth_token';
  
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.hasToken());
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.verificarTokenExpirado();
  }

  /**
   * Realiza o login do usuário
   */
  login(credentials: Credenciais): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(this.apiUrl, credentials).pipe(
      tap(response => {
        console.log('==========================================');
        console.log('📦 RESPOSTA COMPLETA DO LOGIN:', response);
        console.log('🔑 Token recebido:', response.token);
        console.log('🆔 clienteId na resposta:', response.clienteId);
        console.log('👤 Nome:', response.nome);
        console.log('==========================================');
        
        const token = response.token || response;
        this.salvarToken(token as string);
        
        // Salva o clienteId que vem na resposta
        if (response.clienteId) {
          console.log('✅ clienteId encontrado na resposta:', response.clienteId);
          this.salvarUserId(response.clienteId);
        } else {
          console.warn('⚠️ clienteId NÃO veio na resposta do backend!');
        }
        
        this.isAuthenticatedSubject.next(true);
      })
    );
  }

  /**
   * Salva o userId no localStorage
   */
  salvarUserId(userId: number): void {
    console.log('💾 Salvando userId no localStorage:', userId);
    localStorage.setItem('user_id', userId.toString());
    localStorage.setItem('clienteId', userId.toString());
  }

  /**
   * Obtém o userId - MÉTODO PRINCIPAL
   * Tenta primeiro pegar do localStorage, depois do token
   */
  obterUserId(): number | null {
    console.log('🔍 Tentando obter userId...');
    
    // Primeiro tenta pegar do localStorage
    const userIdStorage = localStorage.getItem('user_id');
    if (userIdStorage) {
      const userId = parseInt(userIdStorage, 10);
      console.log('✅ userId encontrado no localStorage:', userId);
      return userId;
    }
    
    console.log('⚠️ userId não encontrado no localStorage, tentando extrair do token...');

    // Se não tiver no localStorage, tenta decodificar do token
    const token = this.obterToken();
    if (!token) {
      console.error('❌ Token não encontrado!');
      return null;
    }
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      console.log('📦 PAYLOAD COMPLETO DO TOKEN:', payload);
      
      // Tenta diferentes possíveis campos do ID no token
      // Agora incluindo clienteId como primeira opção
      const userId = payload.clienteId || payload.id || payload.sub || payload.userId || payload.user_id;
      
      if (userId) {
        // Se for string numérica, converte para número
        let idNumerico: number;
        
        if (typeof userId === 'string') {
          console.log('⚠️ userId no token é string:', userId);
          
          // Verifica se é um número válido
          if (!isNaN(Number(userId))) {
            idNumerico = parseInt(userId, 10);
            console.log('✅ Convertido para número:', idNumerico);
          } else {
            console.error('❌ userId não é um número válido:', userId);
            return null;
          }
        } else {
          idNumerico = userId;
          console.log('✅ userId já é número:', idNumerico);
        }
        
        // Salva no localStorage para próximas requisições
        this.salvarUserId(idNumerico);
        
        return idNumerico;
      }
      
      console.error('❌ Nenhum campo de ID encontrado no token!');
      console.log('📋 Campos disponíveis no token:', Object.keys(payload));
      return null;
    } catch (error) {
      console.error('❌ Erro ao decodificar token:', error);
      return null;
    }
  }

  /**
   * Salva o token no localStorage
   */
  salvarToken(token: string): void {
    if (token) {
      localStorage.removeItem('token');
      localStorage.setItem(this.TOKEN_KEY, token);
      console.log('💾 Token salvo com sucesso');
      this.isAuthenticatedSubject.next(true);
    }
  }

  /**
   * Obtém o token armazenado
   */
  obterToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  /**
   * Verifica se existe um token armazenado
   */
  private hasToken(): boolean {
    return !!this.obterToken();
  }

  /**
   * Verifica se o usuário está autenticado
   */
  isAuthenticated(): boolean {
    const token = this.obterToken();
    if (!token) {
      return false;
    }
    return !this.isTokenExpirado(token);
  }

  /**
   * Decodifica o payload do JWT
   */
  private decodificarToken(token: string): any {
    try {
      const payload = token.split('.')[1];
      const decodedPayload = atob(payload);
      return JSON.parse(decodedPayload);
    } catch (error) {
      console.error('Erro ao decodificar token:', error);
      return null;
    }
  }

  /**
   * Verifica se o token está expirado
   */
  isTokenExpirado(token?: string): boolean {
    const tokenToCheck = token || this.obterToken();
    
    if (!tokenToCheck) {
      return true;
    }

    const decodedToken = this.decodificarToken(tokenToCheck);
    
    if (!decodedToken || !decodedToken.exp) {
      return true;
    }

    const expirationDate = decodedToken.exp * 1000;
    const now = Date.now();

    return expirationDate < now;
  }

  /**
   * Obtém informações do usuário do token
   */
  obterDadosUsuario(): any {
    const token = this.obterToken();
    if (!token) {
      return null;
    }
    return this.decodificarToken(token);
  }

  /**
   * Obtém o username/login do token
   */
  obterUsername(): string | null {
    const dadosUsuario = this.obterDadosUsuario();
    return dadosUsuario?.sub || dadosUsuario?.username || dadosUsuario?.login || null;
  }

  /**
   * Verifica e remove token expirado
   */
  private verificarTokenExpirado(): void {
    if (this.isTokenExpirado()) {
      this.logout();
    }
  }

  /**
   * Realiza o logout do usuário
   */
  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem('user_id');
    localStorage.removeItem('clienteId'); // 👈 ADICIONE ESSA LINHA AQUI
    localStorage.removeItem('nome');
    localStorage.removeItem('produtos');
    this.isAuthenticatedSubject.next(false);
    this.router.navigate(['/login']);
  }

  /**
   * Limpa completamente o localStorage
   */
  limparStorage(): void {
    localStorage.clear();
    this.isAuthenticatedSubject.next(false);
  }

  /**
   * Obtém o header de autorização formatado
   */
  obterAuthorizationHeader(): string {
    const token = this.obterToken();
    return token ? `Bearer ${token}` : '';
  }
}
