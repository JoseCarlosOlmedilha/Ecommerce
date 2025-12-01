import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Produto } from '../../models/produto'

@Component({
  selector: 'app-pagina-inicial',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pagina-inicial.html',
  styleUrls: ['./pagina-inicial.scss']
})
export class PaginaInicialComponent implements OnInit {
  produtos: Produto[] = [];

  ngOnInit(): void {
    // Recuperar produtos salvos do localStorage
    const produtosSalvos = localStorage.getItem('produtos');
    if (produtosSalvos) {
      this.produtos = JSON.parse(produtosSalvos);
    }
  }
}