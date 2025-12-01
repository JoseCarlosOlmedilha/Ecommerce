import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ProdutoService } from '../../../services/produto/produto';
import { Produto } from '../../../models/produto';
import { ProdutoCadastroDTO } from '../../../models/produto-cadastro/produto-cadastro.dto'; // ← IMPORTAR

@Component({
  selector: 'app-produto-cadastro',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './cadastrar-produto.html',
  styleUrls: ['./cadastrar-produto.scss']
})
export class ProdutoCadastroComponent implements OnInit {
  produtoForm!: FormGroup;
  loading = false;
  mensagemSucesso = '';
  mensagemErro = '';
  produtoCadastrado?: Produto;
  dataMaxima: string;

  // Lista de categorias (estações)
  categorias = [
    { valor: 'PRIMAVERA', label: 'Primavera' },
    { valor: 'VERAO', label: 'Verão' },
    { valor: 'OUTONO', label: 'Outono' },
    { valor: 'INVERNO', label: 'Inverno' }
  ];

  constructor(
    private fb: FormBuilder,
    private produtoService: ProdutoService
  ) {
    this.dataMaxima = new Date().toISOString().split('T')[0];
  }

  ngOnInit(): void {
    this.inicializarFormulario();
  }

  inicializarFormulario(): void {
    this.produtoForm = this.fb.group({
      nome: ['', [Validators.required, Validators.minLength(3)]],
      fornecedor: ['', [Validators.required, Validators.minLength(3)]],
      categoria: ['', [Validators.required]],
      preco: [null, [Validators.required, Validators.min(0.01)]],
      quantidade: [null, [Validators.required, Validators.min(1)]],
      dataCompra: ['', [Validators.required, this.validarDataPassado.bind(this)]]
    });
  }

  validarDataPassado(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    
    // Adicionar T00:00:00 para evitar problemas de timezone
    const dataCompra = new Date(control.value + 'T00:00:00');
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    
    if (dataCompra > hoje) {
      return { dataFutura: true };
    }
    
    return null;
  }

  cadastrarProduto(): void {
    if (this.produtoForm.invalid) {
      this.marcarCamposComoTocados();
      return;
    }

    this.loading = true;
    this.limparMensagens();

    const formValue = this.produtoForm.value;
    
    // Criar o DTO de cadastro usando a nova classe
    const produtoDTO = new ProdutoCadastroDTO({
      nome: formValue.nome,
      fornecedor: formValue.fornecedor,
      estacao: formValue.categoria,  // categoria do form → estacao do backend
      preco: Number(formValue.preco),
      quantidade: Number(formValue.quantidade),
      dataCompra: formValue.dataCompra
    });

    console.log('Dados sendo enviados:', produtoDTO); // Para debug

    this.produtoService.cadastrarProduto(produtoDTO).subscribe({
      next: (response) => {
        this.produtoCadastrado = response;
        this.mensagemSucesso = 'Produto cadastrado com sucesso!';
        this.produtoForm.reset();
        this.loading = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      error: (error) => {
        console.error('Erro completo:', error); // Para debug
        this.mensagemErro = this.tratarErro(error);
        this.loading = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  marcarCamposComoTocados(): void {
    Object.keys(this.produtoForm.controls).forEach(campo => {
      this.produtoForm.get(campo)?.markAsTouched();
    });
  }

  limparMensagens(): void {
    this.mensagemSucesso = '';
    this.mensagemErro = '';
    this.produtoCadastrado = undefined;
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
    }
    
    if (error.status === 500) {
      return 'Erro no servidor. Tente novamente mais tarde.';
    }
    
    if (error.status === 0) {
      return 'Erro de conexão. Verifique sua internet.';
    }
    
    return error.error?.message || 'Erro ao cadastrar produto. Tente novamente.';
  }

  campoInvalido(campo: string): boolean {
    const controle = this.produtoForm.get(campo);
    return !!(controle && controle.invalid && controle.touched);
  }

  obterMensagemErro(campo: string): string {
    const controle = this.produtoForm.get(campo);
    
    if (!controle) return '';
    
    if (controle.hasError('required')) {
      return 'Este campo é obrigatório';
    }
    if (controle.hasError('min')) {
      const min = controle.errors?.['min'].min;
      return `Valor mínimo: ${min}`;
    }
    if (controle.hasError('minlength')) {
      const minLength = controle.errors?.['minlength'].requiredLength;
      return `Mínimo de ${minLength} caracteres`;
    }
    if (controle.hasError('dataFutura')) {
      return 'A data de compra não pode ser futura';
    }
    
    return '';
  }

  obterLabelCategoria(categoria: string): string {
    const cat = this.categorias.find(c => c.valor === categoria);
    return cat ? cat.label : categoria;
  }

  formatarPreco(preco: number | undefined): string {
    if (preco === undefined || preco === null) return '0,00';
    return preco.toFixed(2).replace('.', ',');
  }

  formatarData(data: string | undefined): string {
    if (!data) return '';
    const partes = data.split('-');
    if (partes.length === 3) {
      return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }
    return data;
  }

  limparFormulario(): void {
    this.produtoForm.reset();
    this.limparMensagens();
  }
}