import Papa from 'papaparse';
import { Transaction, TransactionCSVRow } from '@/lib/types/transactions';
import { Category, CategoryCSVRow } from '@/lib/types/categories';

export function parseTransactionsCSV(csvString: string): Transaction[] {
  const results = Papa.parse<TransactionCSVRow>(csvString, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim(),
  });

  if (results.errors.length > 0) {
    console.error('CSV parsing errors:', results.errors);
  }

  return results.data.map(row => ({
    date: new Date(row.Date),
    category: row.Category.trim(),
    amount: parseFloat(row.Amount),
    description: row.Description?.trim(),
    account: row.Account?.trim(),
  }));
}

export function parseCategoriesCSV(csvString: string): Category[] {
  const results = Papa.parse<CategoryCSVRow>(csvString, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim(),
  });

  if (results.errors.length > 0) {
    console.error('CSV parsing errors:', results.errors);
  }

  return results.data.map(row => ({
    category: row.Category.trim(),
    group: row.Group.trim(),
    type: row.Type.trim() as 'Income' | 'Expense',
    hideFromReports: row['Hide from Reports']?.toLowerCase() === 'true',
  }));
}
