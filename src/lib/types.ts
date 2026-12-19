export type Category = "Automação" | "Elétrica" | "Hidráulica" | "Pneumática";
export type ActiveStatus = "Ativo" | "Desativado";
export type MovementType = "Entrada" | "Saída" | "Ajuste";
export type MovementSign = "+" | "-";

export interface Supplier {
  id: string;
  razao_social: string;
  nome_fantasia: string | null;
  cnpj: string;
  telefone: string | null;
  email: string | null;
  observacoes: string | null;
  status: ActiveStatus;
  linked_total?: number;
  linked_active?: number;
  created_at?: string;
}

export interface Product {
  id: string;
  sku: string;
  descricao: string;
  categoria: Category;
  custo_unitario: number;
  fornecedor_id: string | null;
  fornecedor_nome?: string;
  status: ActiveStatus;
  saldo_atual: number;
  estoque_minimo: number;
  created_at?: string;
}

export interface Movement {
  id: string;
  codigo: string;
  tipo: MovementType;
  sinal: MovementSign;
  quantidade: number;
  motivo: string;
  mercadoria_id: string;
  sku: string;
  descricao: string;
  categoria: Category;
  usuario_nome: string;
  estornado: boolean;
  is_estorno: boolean;
  movimentacao_origem_id?: string | null;
  created_at: string;
}
