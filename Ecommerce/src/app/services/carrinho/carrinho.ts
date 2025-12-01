import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface CarrinhoItem {
  id: number;
  nome: string;
  preco: number;
  quantidade: number;
  imagemUrl?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CarrinhoService {
  private carrinhoSubject = new BehaviorSubject<CarrinhoItem[]>([]);
  public carrinho$ = this.carrinhoSubject.asObservable();

  constructor() {
    this.carregarCarrinho();
  }

  private carregarCarrinho(): void {
    const carrinho = localStorage.getItem('carrinho');
    if (carrinho) {
      this.carrinhoSubject.next(JSON.parse(carrinho));
    }
  }

  private salvarCarrinho(items: CarrinhoItem[]): void {
    localStorage.setItem('carrinho', JSON.stringify(items));
    this.carrinhoSubject.next(items);
  }

  adicionarItem(produto: any): void {
    const items = this.carrinhoSubject.value;
    const itemExistente = items.find(i => i.id === produto.id);

    if (itemExistente) {
      itemExistente.quantidade++;
    } else {
      items.push({
        id: produto.id,
        nome: produto.nome,
        preco: produto.preco,
        quantidade: 1,
        imagemUrl: produto.imagemUrl
      });
    }

    this.salvarCarrinho(items);
  }

  removerItem(id: number): void {
    const items = this.carrinhoSubject.value.filter(i => i.id !== id);
    this.salvarCarrinho(items);
  }

  atualizarQuantidade(id: number, quantidade: number): void {
    const items = this.carrinhoSubject.value;
    const item = items.find(i => i.id === id);
    
    if (item) {
      item.quantidade = quantidade;
      if (item.quantidade <= 0) {
        this.removerItem(id);
      } else {
        this.salvarCarrinho(items);
      }
    }
  }

  limparCarrinho(): void {
    this.salvarCarrinho([]);
  }

  getTotal(): number {
    return this.carrinhoSubject.value.reduce(
      (total, item) => total + (item.preco * item.quantidade), 
      0
    );
  }

  getCount(): number {
    return this.carrinhoSubject.value.reduce(
      (total, item) => total + item.quantidade, 
      0
    );
  }
}