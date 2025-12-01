import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ProdutoService } from '../../../services/produto/produto';
import { Produto } from '../../../models/produto';

export enum EstacaoClimatica {
  PRIMAVERA = 'PRIMAVERA',
  VERAO = 'VERAO',
  OUTONO = 'OUTONO',
  INVERNO = 'INVERNO'
}

@Component({
  selector: 'app-editar-produto',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './editar-produto.html',
  styleUrls: ['./editar-produto.scss']
})
export class EditarProdutoComponent implements OnInit {
  produtoForm!: FormGroup;
  produtoId!: number;
  loading = false;
  loadingProduto = true;
  mensagemSucesso = '';
  mensagemErro = '';
  
  estacoes = [
    { valor: EstacaoClimatica.PRIMAVERA, label: 'Primavera' },
    { valor: EstacaoClimatica.VERAO, label: 'Verão' },
    { valor: EstacaoClimatica.OUTONO, label: 'Outono' },
    { valor: EstacaoClimatica.INVERNO, label: 'Inverno' }
  ];

  dataMaxima: string;

  constructor(
    private fb: FormBuilder,
    private produtoService: ProdutoService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.dataMaxima = new Date().toISOString().split('T')[0];
  }

  ngOnInit(): void {
    this.inicializarFormulario();
    this.carregarProduto();
  }

  inicializarFormulario(): void {
    this.produtoForm = this.fb.group({
      nome: ['', [Validators.required]],
      fornecedor: ['', [Validators.required]],
      categoria: ['', [Validators.required]],
      preco: [null, [Validators.required, Validators.min(0.01)]],
      quantidade: [null, [Validators.required, Validators.min(1)]],
      dataCompra: ['', [Validators.required, this.validarDataPassado.bind(this)]]
    });
  }

  carregarProduto(): void {
    this.route.params.subscribe(params => {
      this.produtoId = +params['id'];
      
      this.produtoService.buscarProdutoPorId(this.produtoId).subscribe({
        next: (produto) => {
          this.preencherFormulario(produto);
          this.loadingProduto = false;
        },
        error: (error) => {
          this.mensagemErro = 'Erro ao carregar produto.';
          this.loadingProduto = false;
          console.error('Erro:', error);
        }
      });
    });
  }

  preencherFormulario(produto: Produto): void {
    this.produtoForm.patchValue({
      nome: produto.nome,
      fornecedor: produto.fornecedor,
      categoria: produto.categoria,
      preco: produto.preco,
      quantidade: produto.quantidade,
      dataCompra: produto.dataCompra
    });
  }

  validarDataPassado(control: any) {
    if (!control.value) {
      return null;
    }
    
    const dataCompra = new Date(control.value);
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    
    if (dataCompra >= hoje) {
      return { dataFutura: true };
    }
    
    return null;
  }

  atualizarProduto(): void {
    if (this.produtoForm.invalid) {
      this.marcarCamposComoTocados();
      return;
    }

    this.loading = true;
    this.limparMensagens();

    const produto = new Produto();
    produto.nome = this.produtoForm.value.nome;
    produto.fornecedor = this.produtoForm.value.fornecedor;
    produto.categoria = this.produtoForm.value.categoria;
    produto.preco = parseFloat(this.produtoForm.value.preco);
    produto.quantidade = parseInt(this.produtoForm.value.quantidade);
    produto.dataCompra = this.produtoForm.value.dataCompra;

    this.produtoService.atualizarProduto(this.produtoId, produto).subscribe({
      next: () => {
        this.mensagemSucesso = 'Produto atualizado com sucesso!';
        this.loading = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        setTimeout(() => {
          this.router.navigate(['/produtos']);
        }, 2000);
      },
      error: (error) => {
        this.mensagemErro = this.tratarErro(error);
        this.loading = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  desativarProduto(): void {
    const confirmar = confirm('Tem certeza que deseja desativar este produto?');
    
    if (!confirmar) {
      return;
    }

    this.loading = true;
    this.limparMensagens();

    this.produtoService.desativarProduto(this.produtoId).subscribe({
      next: (resposta) => {
        if (resposta) {
          this.mensagemSucesso = 'Produto desativado com sucesso!';
          this.loading = false;
          
          setTimeout(() => {
            this.router.navigate(['/produtos']);
          }, 2000);
        } else {
          this.mensagemErro = 'Não foi possível desativar o produto.';
          this.loading = false;
        }
      },
      error: (error) => {
        this.mensagemErro = this.tratarErro(error);
        this.loading = false;
      }
    });
  }

  marcarCamposComoTocados(): void {
    Object.keys(this.produtoForm.controls).forEach(campo => {
      const controle = this.produtoForm.get(campo);
      controle?.markAsTouched();
    });
  }

  limparMensagens(): void {
    this.mensagemSucesso = '';
    this.mensagemErro = '';
  }

  tratarErro(error: any): string {
    if (error.status === 400) {
      if (error.error?.errors) {
        const mensagens = Object.values(error.error.errors).join(', ');
        return `Erro de validação: ${mensagens}`;
      }
      if (error.error?.message) {
        return error.error.message;
      }
      return 'Dados inválidos. Verifique os campos do formulário.';
    } else if (error.status === 404) {
      return 'Produto não encontrado.';
    } else if (error.status === 500) {
      return 'Erro no servidor. Tente novamente mais tarde.';
    } else if (error.error?.message) {
      return error.error.message;
    }
    return 'Erro ao processar requisição. Verifique sua conexão.';
  }

  campoInvalido(campo: string): boolean {
    const controle = this.produtoForm.get(campo);
    return !!(controle && controle.invalid && controle.touched);
  }

  obterMensagemErro(campo: string): string {
    const controle = this.produtoForm.get(campo);
    
    if (controle?.hasError('required')) {
      return 'Este campo é obrigatório';
    }
    if (controle?.hasError('min')) {
      const min = controle.errors?.['min'].min;
      return `Valor mínimo: ${min}`;
    }
    if (controle?.hasError('dataFutura')) {
      return 'A data de compra deve estar no passado';
    }
    return '';
  }

  obterLabelEstacao(estacao: string | undefined): string {
    if (!estacao) return '';
    const encontrada = this.estacoes.find(e => e.valor === estacao);
    return encontrada?.label || estacao;
  }

  voltarParaLista(): void {
    this.router.navigate(['/produtos']);
  }
}