import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ClienteCadastroDTO {
    id?: number;
    nome: string;
    cpf: string;
    email: string;
    sexo: string;
    dataAniversario: string;
    login: string;
    senha: string;
    endereco: {
      rua: string;
      numero: string;
      complemento?: string;
      bairro: string;
      cidade: string;
      uf: string;
      cep: string;
    };
    telefone: Array<{
      numero: string;
      tipoTelefone: string;
      ddd: string;
    }>;
}

export interface CadastroResponse {
  token: string;
  clienteId: number;
  nome: string;
}

// 👇 INTERFACE MOVIDA PARA FORA DA CLASSE
export interface ClientDetailsProjection {
  id: number;
  nome: string;
  cpf: string;
  email: string;
  cidade: string;
  uf: string;
}

@Injectable({
  providedIn: 'root'
})
export class ClienteService {
  private apiUrl = 'http://localhost:8080/cliente';

  constructor(private http: HttpClient) {}

  cadastrarCliente(cliente: ClienteCadastroDTO): Observable<CadastroResponse> {
    return this.http.post<CadastroResponse>(this.apiUrl, cliente);
  }

  // Buscar cliente autenticado
  getClienteAutenticado(): Observable<ClienteCadastroDTO> {
    const clienteId = localStorage.getItem('clienteId');
    const token = localStorage.getItem('auth_token');
    
    console.log('🔑 Token:', token);
    console.log('🆔 ClienteId:', clienteId);
    
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.get<ClienteCadastroDTO>(`${this.apiUrl}/${clienteId}`, { headers });
  }

  // Atualizar cliente
  atualizarCliente(cliente: ClienteCadastroDTO): Observable<ClienteCadastroDTO> {
    const token = localStorage.getItem('auth_token');
    
    console.log('======================================');
    console.log('🔑 Token sendo enviado:', token);
    console.log('📦 Dados enviados:', cliente);
    console.log('🌐 URL:', `${this.apiUrl}/atualizar`);
    console.log('======================================');
    
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
    return this.http.put<ClienteCadastroDTO>(`${this.apiUrl}/atualizar`, cliente, { headers });
  }

  // Buscar todos os clientes
  buscarTodosClientes(): Observable<ClienteCadastroDTO[]> {
    const token = localStorage.getItem('auth_token');
    
    console.log('🔍 Buscando todos os clientes...');
    
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    
    return this.http.get<ClienteCadastroDTO[]>(this.apiUrl, { headers });
  }

  // Buscar clientes por UF
  buscarClientesPorUF(uf: string): Observable<ClientDetailsProjection[]> {
    const token = localStorage.getItem('auth_token');
    
    console.log('🔍 Buscando clientes da UF:', uf);
    
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    
    return this.http.get<ClientDetailsProjection[]>(`${this.apiUrl}/clienteUF/${uf}`, { headers });
  }
}