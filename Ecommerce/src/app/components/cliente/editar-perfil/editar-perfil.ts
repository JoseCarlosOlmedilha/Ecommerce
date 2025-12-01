import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { ClienteService, ClienteCadastroDTO } from '../../../services/cliente/cliente';

@Component({
  selector: 'app-editar-perfil',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './editar-perfil.html',
  styleUrls: ['./editar-perfil.scss']
})
export class EditarPerfilComponent implements OnInit {
  perfilForm!: FormGroup;
  loading = false;
  carregando = false;
  mensagem = { tipo: '', texto: '' };
  clienteOriginal: ClienteCadastroDTO | null = null;

  tiposTelefone = ['CEL', 'RES', 'COM'];
  estados = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 
             'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 
             'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];

  constructor(
    private fb: FormBuilder,
    private clienteService: ClienteService
  ) {}

  ngOnInit(): void {
    this.inicializarFormulario();
    this.buscarClienteAutenticado();
  }

  inicializarFormulario(): void {
    this.perfilForm = this.fb.group({
      id: [''],
      nome: ['', [Validators.required, Validators.minLength(3)]],
      cpf: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      sexo: ['', [Validators.required]],
      dataAniversario: ['', [Validators.required]],
      login: ['', [Validators.required]],
      endereco: this.fb.group({
        rua: ['', [Validators.required]],
        numero: ['', [Validators.required]],
        complemento: [''],
        bairro: ['', [Validators.required]],
        cidade: ['', [Validators.required]],
        uf: ['', [Validators.required]],
        cep: ['', [Validators.required]]
      }),
      telefone: this.fb.array([])
    });
  }

  get telefones(): FormArray {
    return this.perfilForm.get('telefone') as FormArray;
  }

  criarTelefone(telefone?: any): FormGroup {
    return this.fb.group({
      numero: [telefone?.numero || '', [Validators.required]],
      tipoTelefone: [telefone?.tipoTelefone || 'CELULAR', [Validators.required]],
      ddd: [telefone?.ddd || '', [Validators.required]]
    });
  }

  adicionarTelefone(): void {
    this.telefones.push(this.criarTelefone());
  }

  removerTelefone(index: number): void {
    this.telefones.removeAt(index);
  }

  buscarClienteAutenticado(): void {
    this.carregando = true;
    
    this.clienteService.getClienteAutenticado().subscribe({
      next: (cliente) => {
        this.clienteOriginal = cliente;
        this.preencherFormulario(cliente);
        this.carregando = false;
      },
      error: (error) => {
        console.error('Erro ao buscar cliente:', error);
        this.mostrarMensagem('erro', 'Erro ao carregar seus dados');
        this.carregando = false;
      }
    });
  }

  preencherFormulario(cliente: ClienteCadastroDTO): void {
    // Preenche dados básicos e endereço
    this.perfilForm.patchValue({
      id: cliente.id,
      nome: cliente.nome,
      cpf: cliente.cpf,
      email: cliente.email,
      sexo: cliente.sexo,
      dataAniversario: cliente.dataAniversario,
      login: cliente.login,
      endereco: cliente.endereco
    });

    // Limpa array de telefones e adiciona os telefones do cliente
    while (this.telefones.length) {
      this.telefones.removeAt(0);
    }
    
    cliente.telefone.forEach(tel => {
      this.telefones.push(this.criarTelefone(tel));
    });
  }

  salvar(): void {
    if (this.perfilForm.invalid) {
      this.marcarCamposComoTocados();
      this.mostrarMensagem('erro', 'Por favor, preencha todos os campos obrigatórios');
      return;
    }

    this.loading = true;
    const clienteAtualizado: ClienteCadastroDTO = this.perfilForm.value;

    this.clienteService.atualizarCliente(clienteAtualizado).subscribe({
      next: (cliente) => {
        this.clienteOriginal = cliente;
        this.mostrarMensagem('sucesso', 'Perfil atualizado com sucesso!');
        this.loading = false;
      },
      error: (error) => {
        console.error('Erro ao atualizar:', error);
        const mensagemErro = error.error?.message || 'Erro ao atualizar perfil';
        this.mostrarMensagem('erro', mensagemErro);
        this.loading = false;
      }
    });
  }

  cancelar(): void {
    if (this.clienteOriginal) {
      this.preencherFormulario(this.clienteOriginal);
    }
    this.mensagem = { tipo: '', texto: '' };
  }

  marcarCamposComoTocados(): void {
    Object.keys(this.perfilForm.controls).forEach(key => {
      const control = this.perfilForm.get(key);
      control?.markAsTouched();
      
      if (control instanceof FormGroup) {
        Object.keys(control.controls).forEach(subKey => {
          control.get(subKey)?.markAsTouched();
        });
      }
      
      if (control instanceof FormArray) {
        control.controls.forEach(item => {
          if (item instanceof FormGroup) {
            Object.keys(item.controls).forEach(subKey => {
              item.get(subKey)?.markAsTouched();
            });
          }
        });
      }
    });
  }

  mostrarMensagem(tipo: string, texto: string): void {
    this.mensagem = { tipo, texto };
    setTimeout(() => {
      this.mensagem = { tipo: '', texto: '' };
    }, 5000);
  }

  campoInvalido(campo: string): boolean {
    const control = this.perfilForm.get(campo);
    return !!(control && control.invalid && control.touched);
  }
}