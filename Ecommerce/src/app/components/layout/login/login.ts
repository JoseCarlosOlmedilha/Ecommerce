import { AuthService } from '../../../services/autenticacao/autenticador';
import { ProdutoService } from '../../../services/produto/produto';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MdbFormsModule } from 'mdb-angular-ui-kit/forms';
import { MdbRippleModule } from 'mdb-angular-ui-kit/ripple';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MdbFormsModule, MdbRippleModule],
  styleUrls: ['./login.scss']
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(
    private authService: AuthService,
    private produtoService: ProdutoService,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.loginForm = this.fb.group({
      login: ['', [Validators.required, Validators.minLength(3)]],
      senha: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  logar() {
    this.errorMessage = '';

    if (this.loginForm.invalid) {
      this.markFormGroupTouched(this.loginForm);
      this.errorMessage = 'Por favor, preencha todos os campos corretamente.';
      return;
    }

    this.isLoading = true;
    const credenciais = this.loginForm.value;

    this.authService.login(credenciais).subscribe({
      next: (response) => {
        console.log('✅ Login realizado com sucesso!', response);
        
        const usuarioId = this.authService.obterUserId();
        
        if (usuarioId) {
          console.log('🔍 Buscando produtos para o usuário ID:', usuarioId);
          
          this.produtoService.buscarProdutoPelaEstacaoCliente(usuarioId).subscribe({
            next: (produtos) => {
              console.log('✅ Produtos carregados:', produtos.length, 'produtos');
              
              localStorage.setItem('produtos', JSON.stringify(produtos));
              
              // 🎯 REDIRECIONA PARA PÁGINA INICIAL
              this.router.navigate(['/pagina-inicial']); // ✅ CORRIGIDO
              this.isLoading = false;
            },
            error: (errProdutos) => {
              console.error('❌ Erro ao buscar produtos:', errProdutos);
              
              // Redireciona mesmo com erro
              this.router.navigate(['/pagina-inicial']); // ✅ CORRIGIDO
              this.isLoading = false;
            }
          });
        } else {
          console.warn('⚠️ userId não encontrado na resposta');
          this.router.navigate(['/pagina-inicial']); // ✅ CORRIGIDO
          this.isLoading = false;
        }
      },
      error: (err) => {
        this.isLoading = false;
        console.error('❌ Erro ao logar:', err);

        if (err.status === 401 || err.status === 403) {
          this.errorMessage = 'Login ou senha inválidos!';
        } else if (err.status === 0) {
          this.errorMessage = 'Erro de conexão com o servidor.';
        } else if (err.status === 500) {
          this.errorMessage = 'Erro interno do servidor. Tente novamente mais tarde.';
        } else {
          this.errorMessage = 'Erro ao realizar login. Tente novamente.';
        }
      }
    });
  }

  private markFormGroupTouched(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  get loginControl() {
    return this.loginForm.get('login');
  }

  get senhaControl() {
    return this.loginForm.get('senha');
  }

  irParaCadastro() {
    this.router.navigate(['/cadastro']);
  }
}