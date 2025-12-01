import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { MdbCollapseModule } from 'mdb-angular-ui-kit/collapse';
import { MdbRippleModule } from 'mdb-angular-ui-kit/ripple';
import { MdbDropdownModule } from 'mdb-angular-ui-kit/dropdown';

export interface CarrinhoItem {
  id: number;
  nome: string;
  preco: number;
  quantidade: number;
  imagemUrl?: string;
}

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    MdbCollapseModule, 
    MdbRippleModule,
    MdbDropdownModule
  ],
  templateUrl: './menu.html',
  styleUrls: ['./menu.scss']
})
export class MenuComponent implements OnInit {
  mostrarCarrinho = false;
  carrinhoItems: CarrinhoItem[] = [];
  carrinhoCount = 0;
  usuarioLogado = false;
  clienteMenuAberto = false;
  produtoMenuAberto = false;  // ← ADICIONADO

  constructor(private router: Router) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.verificarLogin();
      }
    });
  }

  ngOnInit(): void {
    this.carregarCarrinho();
    this.verificarLogin();
  }

  verificarLogin(): void {
    const token = localStorage.getItem('auth_token');
    this.usuarioLogado = !!token;
  }

  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('clienteId');
    localStorage.removeItem('user_id');
    localStorage.removeItem('nome');
    
    this.usuarioLogado = false;
    this.router.navigate(['/pagina-inicial']);
  }

  // ==================== MÉTODOS DO MENU DE CLIENTES ====================
  toggleClienteMenu(): void {
    this.clienteMenuAberto = !this.clienteMenuAberto;
    // Fecha o menu de produtos se estiver aberto
    if (this.clienteMenuAberto) {
      this.produtoMenuAberto = false;
    }
  }

  fecharClienteMenu(): void {
    this.clienteMenuAberto = false;
  }

  // ==================== MÉTODOS DO MENU DE PRODUTOS ====================
  toggleProdutoMenu(): void {
    this.produtoMenuAberto = !this.produtoMenuAberto;
    // Fecha o menu de clientes se estiver aberto
    if (this.produtoMenuAberto) {
      this.clienteMenuAberto = false;
    }
  }

  fecharProdutoMenu(): void {
    this.produtoMenuAberto = false;
  }

  // ==================== HOST LISTENER ====================
  // Fecha carrinho E menus ao clicar fora
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    
    // Fecha carrinho
    if (!target.closest('.cart-container')) {
      this.mostrarCarrinho = false;
    }
    
    // Fecha menu de clientes
    if (!target.closest('.dropdown')) {
      this.clienteMenuAberto = false;
      this.produtoMenuAberto = false;  // ← ADICIONADO
    }
  }

  // ==================== MÉTODOS DO CARRINHO ====================
  toggleCart(): void {
    this.mostrarCarrinho = !this.mostrarCarrinho;
  }

  carregarCarrinho(): void {
    const carrinho = localStorage.getItem('carrinho');
    if (carrinho) {
      this.carrinhoItems = JSON.parse(carrinho);
      this.atualizarCount();
    }
  }

  salvarCarrinho(): void {
    localStorage.setItem('carrinho', JSON.stringify(this.carrinhoItems));
    this.atualizarCount();
  }

  atualizarCount(): void {
    this.carrinhoCount = this.carrinhoItems.reduce((total, item) => total + item.quantidade, 0);
  }

  aumentarQuantidade(item: CarrinhoItem): void {
    item.quantidade++;
    this.salvarCarrinho();
  }

  diminuirQuantidade(item: CarrinhoItem): void {
    if (item.quantidade > 1) {
      item.quantidade--;
      this.salvarCarrinho();
    }
  }

  removerItem(item: CarrinhoItem): void {
    this.carrinhoItems = this.carrinhoItems.filter(i => i.id !== item.id);
    this.salvarCarrinho();
  }

  calcularTotal(): number {
    return this.carrinhoItems.reduce((total, item) => total + (item.preco * item.quantidade), 0);
  }

  finalizarCompra(): void {
    if (!this.usuarioLogado) {
      alert('Você precisa estar logado para finalizar a compra!');
      this.router.navigate(['/login']);
      return;
    }
    
    console.log('Finalizando compra:', this.carrinhoItems);
    alert('Redirecionando para checkout...');
  }

  limparCarrinho(): void {
    this.carrinhoItems = [];
    this.salvarCarrinho();
  }
}