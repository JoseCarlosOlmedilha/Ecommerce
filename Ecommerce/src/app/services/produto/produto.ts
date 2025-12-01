import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Produto } from '../../models/produto';
import { ProdutoCadastroDTO } from '../../models/produto-cadastro/produto-cadastro.dto'; // ← IMPORTAR

@Injectable({
  providedIn: 'root'
})
export class ProdutoService {
  private apiUrl = 'http://localhost:8080/produtos';

  constructor(private http: HttpClient) {}

  buscarProdutoPelaEstacaoCliente(idCliente: number): Observable<Produto[]> {
    return this.http.get<Produto[]>(`${this.apiUrl}/PaginaInicial/${idCliente}`);
  }

  buscarProdutoPorCategoria(categoria: string): Observable<Produto[]> {
    return this.http.get<Produto[]>(`${this.apiUrl}/categoria/${categoria}`);
  }

  listarProdutosDisponiveis(): Observable<Produto[]> {
    return this.http.get<Produto[]>(`${this.apiUrl}/listarDisponivel`);
  }

  listarProdutosIndisponiveis(): Observable<Produto[]> {
    return this.http.get<Produto[]>(`${this.apiUrl}/listarIndisponivel`);
  }

  listarTodosProdutos(): Observable<Produto[]> {
    return this.http.get<Produto[]>(`${this.apiUrl}/listar`);
  }

  buscarProdutoPorId(id: number): Observable<Produto> {
    return this.http.get<Produto>(`${this.apiUrl}/${id}`);
  }

  buscarProdutoPorNome(nome: string): Observable<Produto> {
    return this.http.get<Produto>(`${this.apiUrl}/nome/${nome}`);
  }

  /**
   * Cadastra um novo produto
   * Envia ProdutoCadastroDTO e recebe Produto completo
   */
  cadastrarProduto(produto: ProdutoCadastroDTO): Observable<Produto> {
    return this.http.post<Produto>(`${this.apiUrl}/cadastrar`, produto);
  }

  atualizarProduto(id: number, produto: Produto): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, produto);
  }

  desativarProduto(id: number): Observable<boolean> {
    return this.http.post<boolean>(`${this.apiUrl}/desativar/${id}`, {});
  }
}