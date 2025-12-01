import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClienteService, ClienteCadastroDTO } from '../../../services/cliente/cliente';

@Component({
  selector: 'app-listar-clientes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './listar-clientes.html',
  styleUrls: ['./listar-clientes.scss']
})
export class ListarClientesComponent implements OnInit {
  clientes: ClienteCadastroDTO[] = [];
  carregando = false;
  erro = '';
  clienteSelecionado: ClienteCadastroDTO | null = null;

  constructor(private clienteService: ClienteService) {}

  ngOnInit(): void {
    this.carregarClientes();
  }

  carregarClientes(): void {
    this.carregando = true;
    this.erro = '';

    this.clienteService.buscarTodosClientes().subscribe({
      next: (data) => {
        this.clientes = data;
        this.carregando = false;
        console.log('✅ Clientes carregados:', data.length);
      },
      error: (error) => {
        console.error('❌ Erro ao carregar clientes:', error);
        this.erro = 'Erro ao carregar a lista de clientes';
        this.carregando = false;
      }
    });
  }

  verDetalhes(cliente: ClienteCadastroDTO): void {
    this.clienteSelecionado = cliente;
  }

  fecharDetalhes(): void {
    this.clienteSelecionado = null;
  }

  calcularIdade(dataAniversario: string): number {
    const hoje = new Date();
    const nascimento = new Date(dataAniversario);
    let idade = hoje.getFullYear() - nascimento.getFullYear();
    const mes = hoje.getMonth() - nascimento.getMonth();
    
    if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) {
      idade--;
    }
    
    return idade;
  }

  formatarTelefone(telefone: any): string {
    if (!telefone) return '-';
    return `(${telefone.ddd}) ${telefone.numero}`;
  }

  formatarCPF(cpf: string): string {
    if (!cpf) return '-';
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }

  
}