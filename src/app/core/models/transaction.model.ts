export enum TransactionCategory {
  Food = 'food',
  Transport = 'transport',
  Entertainment = 'entertainment',
  Shopping = 'shopping',
  Health = 'health',
  Bills = 'bills',
  Other = 'other',
}

export interface Transaction {
  id: string;
  amount: number;
  category: TransactionCategory;
  description: string;
  isHighlighted: boolean;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export interface CreateTransactionPayload {
  amount: number;
  category: TransactionCategory;
  description: string;
}

export interface UpdateTransactionPayload {
  isHighlighted: boolean;
}
