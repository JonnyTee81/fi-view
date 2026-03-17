import { useMemo } from 'react';
import { Transaction } from '@/lib/types/transactions';
import { Category } from '@/lib/types/categories';
import { DateRange } from '@/lib/types/dateRange';
import { transformToSankeyData, ViewMode } from '@/lib/dataProcessing/sankeyTransform';

export function useSankeyData(
  transactions: Transaction[],
  categories: Category[],
  dateRange: DateRange,
  showSavings: boolean = true,
  viewMode: ViewMode = 'all',
  excludedCategories: Set<string> = new Set()
) {
  return useMemo(() => {
    if (!transactions.length || !categories.length) {
      return null;
    }

    return transformToSankeyData(transactions, categories, dateRange, showSavings, viewMode, excludedCategories);
  }, [transactions, categories, dateRange, showSavings, viewMode, excludedCategories]);
}
