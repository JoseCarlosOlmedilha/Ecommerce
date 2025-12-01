import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProdutoService } from '../../../services/produto/produto';
import { Produto } from '../../../models/produto';

@Component({
  selector: 'app-listar-todos-produtos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './listar-todos-produtos.html',
  styleUrls: ['./listar-todos-produtos.scss']
})
export class ListarTodosProdutosComponent implements OnInit {
  produtos: Produto[] = [];
  loading = false;
  erro = '';
  mensagemSucesso = '';

  constructor(private produtoService: ProdutoService) {}

  ngOnInit(): void {
    this.carregarProdutos();
  }

  carregarProdutos(): void {
    this.loading = true;
    this.erro = '';
    
    this.produtoService.listarTodosProdutos().subscribe({
      next: (produtos) => {
        this.produtos = produtos;
        this.loading = false;
        console.log('✅ Produtos carregados:', produtos);
      },
      error: (error) => {
        console.error('❌ Erro ao carregar produtos:', error);
        this.erro = 'Não foi possível carregar o catálogo de produtos.';
        this.loading = false;
      }
    });
  }

  recarregar(): void {
    this.carregarProdutos();
  }

  // 🛒 NOVA FUNÇÃO: Adicionar ao Carrinho
  adicionarAoCarrinho(produto: Produto): void {
    // Verifica se há estoque
    if (produto.quantidade <= 0) {
      this.mostrarMensagem('Produto sem estoque!', 'erro');
      return;
    }

    // Pega o carrinho atual do localStorage
    let carrinho = JSON.parse(localStorage.getItem('carrinho') || '[]');
    
    // Verifica se o produto já está no carrinho
    const produtoExistente = carrinho.find((item: any) => item.id === produto.id);
    
    if (produtoExistente) {
      // Se já existe, aumenta a quantidade
      produtoExistente.quantidadeCarrinho++;
      this.mostrarMensagem(`${produto.nome} - Quantidade atualizada no carrinho!`, 'sucesso');
    } else {
      // Se não existe, adiciona novo item
      carrinho.push({
        ...produto,
        quantidadeCarrinho: 1 // Quantidade no carrinho (diferente do estoque)
      });
      this.mostrarMensagem(`${produto.nome} adicionado ao carrinho!`, 'sucesso');
    }
    
    // Salva o carrinho atualizado
    localStorage.setItem('carrinho', JSON.stringify(carrinho));
    
    // Emite evento para atualizar o badge do carrinho no menu
    window.dispatchEvent(new Event('carrinho-atualizado'));
  }

  mostrarMensagem(mensagem: string, tipo: 'sucesso' | 'erro'): void {
    if (tipo === 'sucesso') {
      this.mensagemSucesso = mensagem;
      setTimeout(() => this.mensagemSucesso = '', 3000);
    } else {
      this.erro = mensagem;
      setTimeout(() => this.erro = '', 3000);
    }
  }
}