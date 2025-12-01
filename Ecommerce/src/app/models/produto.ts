export class Produto {

  id!: number;
  nome!: string;
  fornecedor!: string;
  statusProduto!: string; // ajuste conforme o Enum do backend
  categoria!: string;
  preco!: number;
  quantidade!: number;
  dataCompra!: string; // formato de data ISO (ex: '2025-11-09')
  imagemUrl?: string; // opcional — útil pro catálogo

}
