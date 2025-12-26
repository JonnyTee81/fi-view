export interface Category {
  category: string;
  group: string;
  type: 'Income' | 'Expense';
  hideFromReports: boolean;
}

export interface CategoryCSVRow {
  Category: string;
  Group: string;
  Type: string;
  'Hide from Reports'?: string;
}
