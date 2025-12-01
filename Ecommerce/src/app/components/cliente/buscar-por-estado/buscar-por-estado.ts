import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClienteService, ClientDetailsProjection } from '../../../services/cliente/cliente';

@Component({
  selector: 'app-buscar-por-estado',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './buscar-por-estado.html',
  styleUrls: ['./buscar-por-estado.scss']
})
export class BuscarPorEstadoComponent {
  ufSelecionada = '';
  clientes: ClientDetailsProjection[] = [];
  carregando = false;
  erro = '';
  pesquisaRealizada = false;

  estados = [
    { sigla: 'AC', nome: 'Acre' },
    { sigla: 'AL', nome: 'Alagoas' },
    { sigla: 'AP', nome: 'Amapá' },
    { sigla: 'AM', nome: 'Amazonas' },
    { sigla: 'BA', nome: 'Bahia' },
    { sigla: 'CE', nome: 'Ceará' },
    { sigla: 'DF', nome: 'Distrito Federal' },
    { sigla: 'ES', nome: 'Espírito Santo' },
    { sigla: 'GO', nome: 'Goiás' },
    { sigla: 'MA', nome: 'Maranhão' },
    { sigla: 'MT', nome: 'Mato Grosso' },
    { sigla: 'MS', nome: 'Mato Grosso do Sul' },
    { sigla: 'MG', nome: 'Minas Gerais' },
    { sigla: 'PA', nome: 'Pará' },
    { sigla: 'PB', nome: 'Paraíba' },
    { sigla: 'PR', nome: 'Paraná' },
    { sigla: 'PE', nome: 'Pernambuco' },
    { sigla: 'PI', nome: 'Piauí' },
    { sigla: 'RJ', nome: 'Rio de Janeiro' },
    { sigla: 'RN', nome: 'Rio Grande do Norte' },
    { sigla: 'RS', nome: 'Rio Grande do Sul' },
    { sigla: 'RO', nome: 'Rondônia' },
    { sigla: 'RR', nome: 'Roraima' },
    { sigla: 'SC', nome: 'Santa Catarina' },
    { sigla: 'SP', nome: 'São Paulo' },
    { sigla: 'SE', nome: 'Sergipe' },
    { sigla: 'TO', nome: 'Tocantins' }
  ];

  constructor(private clienteService: ClienteService) {}

  buscar(): void {
    if (!this.ufSelecionada) {
      this.erro = 'Por favor, selecione um estado';
      return;
    }

    this.carregando = true;
    this.erro = '';
    this.pesquisaRealizada = true;

    this.clienteService.buscarClientesPorUF(this.ufSelecionada).subscribe({
      next: (data) => {
        this.clientes = data;
        this.carregando = false;
        console.log('✅ Clientes encontrados:', data.length);
      },
      error: (error) => {
        console.error('❌ Erro ao buscar clientes:', error);
        this.erro = 'Erro ao buscar clientes deste estado';
        this.carregando = false;
        this.clientes = [];
      }
    });
  }

  limpar(): void {
    this.ufSelecionada = '';
    this.clientes = [];
    this.erro = '';
    this.pesquisaRealizada = false;
  }

  formatarCPF(cpf: string): string {
    if (!cpf) return '-';
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }

  getNomeEstado(sigla: string): string {
    const estado = this.estados.find(e => e.sigla === sigla);
    return estado ? estado.nome : sigla;
  }
}