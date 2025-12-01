import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ProdutoService } from '../../../services/produto/produto';
import { Produto } from '../../../models/produto';

@Component({
  selector: 'app-listar-produtos',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './listar-produtos.html',
  styleUrls: ['./listar-produtos.scss']
})
export class ListarProdutosComponent implements OnInit {
  produtos: Produto[] = [];
  loading = true;
  mensagemErro = '';
  filtroAtivo: 'todos' | 'disponiveis' | 'indisponiveis' = 'todos';

  constructor(
    private produtoService: ProdutoService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.carregarProdutos();
  }

  carregarProdutos(): void {
    this.loading = true;
    this.mensagemErro = '';

    let observable;
    
    switch (this.filtroAtivo) {
      case 'disponiveis':
        observable = this.produtoService.listarProdutosDisponiveis();
        break;
      case 'indisponiveis':
        observable = this.produtoService.listarProdutosIndisponiveis();
        break;
      default:
        observable = this.produtoService.listarTodosProdutos();
    }

    observable.subscribe({
      next: (produtos) => {
        this.produtos = produtos;
        this.loading = false;
      },
      error: (error) => {
        this.mensagemErro = 'Erro ao carregar produtos. Tente novamente.';
        this.loading = false;
        console.error('Erro:', error);
      }
    });
  }

  filtrarProdutos(filtro: 'todos' | 'disponiveis' | 'indisponiveis'): void {
    this.filtroAtivo = filtro;
    this.carregarProdutos();
  }

  editarProduto(id: number): void {
    this.router.navigate(['/produtos/editar', id]);
  }

  desativarProduto(produto: Produto): void {
    const confirmar = confirm(`Tem certeza que deseja desativar "${produto.nome}"?`);
    
    if (!confirmar) {
      return;
    }

    this.produtoService.desativarProduto(produto.id).subscribe({
      next: (resposta) => {
        if (resposta) {
          alert('Produto desativado com sucesso!');
          this.carregarProdutos();
        } else {
          alert('Não foi possível desativar o produto.');
        }
      },
      error: (error) => {
        alert('Erro ao desativar produto.');
        console.error('Erro:', error);
      }
    });
  }

  formatarPreco(preco: number): string {
    return preco.toFixed(2).replace('.', ',');
  }

  formatarData(data: string): string {
    if (!data) return '';
    const partes = data.split('-');
    if (partes.length === 3) {
      return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }
    return data;
  }

  obterStatusClasse(status: string): string {
    return status === 'ATIVO' ? 'status-ativo' : 'status-inativo';
  }

  cadastrarNovo(): void {
    this.router.navigate(['/produtos/cadastrar']);
  }
}