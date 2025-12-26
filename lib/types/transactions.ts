export interface Transaction {
  date: Date;
  category: string;
  amount: number;
  description?: string;
  account?: string;
}

export interface TransactionCSVRow {
  Date: string;
  Category: string;
  Amount: string;
  Description?: string;
  Account?: string;
}
