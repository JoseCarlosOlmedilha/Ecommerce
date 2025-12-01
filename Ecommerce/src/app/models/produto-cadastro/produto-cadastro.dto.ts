/**
 * DTO para cadastro de produto
 * Corresponde ao ProdutoEntradaDTO do backend Java
 */
export class ProdutoCadastroDTO {
  nome: string = '';
  fornecedor: string = '';
  estacao: string = '';
  preco: number = 0;
  quantidade: number = 0;
  dataCompra: string = '';

  constructor(data?: Partial<ProdutoCadastroDTO>) {
    if (data) {
      Object.assign(this, data);
    }
  }
}