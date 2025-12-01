import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ClienteService, ClienteCadastroDTO, CadastroResponse } from '../../../services/cliente/cliente';
import { AuthService } from '../../../services/autenticacao/autenticador';
import { MdbFormsModule } from 'mdb-angular-ui-kit/forms';
import { MdbRippleModule } from 'mdb-angular-ui-kit/ripple';

@Component({
  selector: 'app-cadastro',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MdbFormsModule, MdbRippleModule],
  templateUrl: './cadastro.html',
  styleUrls: ['./cadastro.scss']
})
export class Cadastro {
  cadastroForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private fb: FormBuilder,
     private clienteService: ClienteService,
    private authService: AuthService,
    private router: Router
  ) {
    this.cadastroForm = this.fb.group({
      // Dados pessoais
      nome: ['', [Validators.required, Validators.minLength(3)]],
      cpf: ['', [Validators.required, Validators.pattern(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/)]],
      email: ['', [Validators.required, Validators.email]],
      sexo: ['', Validators.required],
      dataAniversario: ['', Validators.required],

      // Dados de login
      login: ['', [Validators.required, Validators.minLength(3)]],
      senha: ['', [Validators.required, Validators.minLength(6)]],
      confirmarSenha: ['', Validators.required],

      // Endereço
      endereco: this.fb.group({
        cep: ['', [Validators.required, Validators.pattern(/^\d{5}-\d{3}$/)]],
        rua: ['', Validators.required],
        numero: ['', Validators.required],
        complemento: [''],
        bairro: ['', Validators.required],
        cidade: ['', Validators.required],
        uf: ['', [Validators.required, Validators.pattern(/^[A-Z]{2}$/)]]
      }),

      // Telefone
      telefone: this.fb.group({
        ddd: ['', [Validators.required, Validators.pattern(/^\d{2}$/)]],
        numero: ['', [Validators.required, Validators.pattern(/^\d{8,9}$/)]],
        tipoTelefone: ['CEL', Validators.required]
      })
    });
  }

  cadastrar() {
    this.errorMessage = '';
    this.successMessage = '';

    // Valida o formulário
    if (this.cadastroForm.invalid) {
      this.markFormGroupTouched(this.cadastroForm);
      this.errorMessage = 'Por favor, preencha todos os campos obrigatórios corretamente.';
      return;
    }

    // Valida se as senhas coincidem
    if (this.cadastroForm.get('senha')?.value !== this.cadastroForm.get('confirmarSenha')?.value) {
      this.errorMessage = 'As senhas não coincidem!';
      return;
    }

    this.isLoading = true;

    // Prepara os dados no formato esperado pela API
    const dadosCadastro = {
      nome: this.cadastroForm.get('nome')?.value,
      cpf: this.cadastroForm.get('cpf')?.value,
      email: this.cadastroForm.get('email')?.value,
      sexo: this.cadastroForm.get('sexo')?.value,
      dataAniversario: this.cadastroForm.get('dataAniversario')?.value,
      login: this.cadastroForm.get('login')?.value,
      senha: this.cadastroForm.get('senha')?.value,
      endereco: {
        rua: this.cadastroForm.get('endereco.rua')?.value,
        numero: this.cadastroForm.get('endereco.numero')?.value,
        complemento: this.cadastroForm.get('endereco.complemento')?.value || '',
        bairro: this.cadastroForm.get('endereco.bairro')?.value,
        cidade: this.cadastroForm.get('endereco.cidade')?.value,
        uf: this.cadastroForm.get('endereco.uf')?.value,
        cep: this.cadastroForm.get('endereco.cep')?.value
      },
      telefone: [
        {
          ddd: this.cadastroForm.get('telefone.ddd')?.value,
          numero: this.cadastroForm.get('telefone.numero')?.value,
          tipoTelefone: this.cadastroForm.get('telefone.tipoTelefone')?.value
        }
      ]
    };

    this.clienteService.cadastrarCliente(dadosCadastro).subscribe({
      next: (response) => {
        console.log('Cadastro realizado com sucesso!', response);
        
        // Salva o token recebido
        this.authService.salvarToken(response.token);
        
        // Salva o userId
        if (response.clienteId) {
          this.authService.salvarUserId(response.clienteId);
        }

        this.successMessage = 'Cadastro realizado com sucesso! Redirecionando...';
        
        // Redireciona para produtos após 1 segundo
        setTimeout(() => {
          this.router.navigate(['/produtos']);
        }, 1000);
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Erro ao cadastrar:', err);

        if (err.status === 400) {
          this.errorMessage = err.error?.message || 'Dados inválidos. Verifique os campos.';
        } else if (err.status === 0) {
          this.errorMessage = 'Erro de conexão com o servidor.';
        } else {
          this.errorMessage = 'Erro ao realizar cadastro. Tente novamente.';
        }
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  // Aplica máscara de CPF
  aplicarMascaraCPF(event: any) {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length <= 11) {
      value = value.replace(/(\d{3})(\d)/, '$1.$2');
      value = value.replace(/(\d{3})(\d)/, '$1.$2');
      value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
      this.cadastroForm.get('cpf')?.setValue(value, { emitEvent: false });
    }
  }

  // Aplica máscara de CEP
  aplicarMascaraCEP(event: any) {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length <= 8) {
      value = value.replace(/(\d{5})(\d)/, '$1-$2');
      this.cadastroForm.get('endereco.cep')?.setValue(value, { emitEvent: false });
    }
  }

  // Marca todos os campos como tocados
  private markFormGroupTouched(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  // Volta para o login
  voltarParaLogin() {
    this.router.navigate(['/login']);
  }

  // Getters para facilitar acesso aos controles
  get nomeControl() { return this.cadastroForm.get('nome'); }
  get cpfControl() { return this.cadastroForm.get('cpf'); }
  get emailControl() { return this.cadastroForm.get('email'); }
  get sexoControl() { return this.cadastroForm.get('sexo'); }
  get dataAniversarioControl() { return this.cadastroForm.get('dataAniversario'); }
  get loginControl() { return this.cadastroForm.get('login'); }
  get senhaControl() { return this.cadastroForm.get('senha'); }
  get confirmarSenhaControl() { return this.cadastroForm.get('confirmarSenha'); }
  get enderecoGroup() { return this.cadastroForm.get('endereco') as FormGroup; }
  get telefoneGroup() { return this.cadastroForm.get('telefone') as FormGroup; }
}