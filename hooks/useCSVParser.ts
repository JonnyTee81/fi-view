import { useState, useCallback } from 'react';
import { parseTransactionsCSV, parseCategoriesCSV } from '@/lib/dataProcessing/csvParser';
import { validateTransactions, validateCategories } from '@/lib/dataProcessing/dataValidator';
import { Transaction } from '@/lib/types/transactions';
import { Category } from '@/lib/types/categories';

export function useCSVParser() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [errors, setErrors] = useState<string[]>([]);

  const loadTransactions = useCallback((csvString: string) => {
    try {
      const parsed = parseTransactionsCSV(csvString);
      const validation = validateTransactions(parsed as unknown[]);

      if (!validation.valid) {
        setErrors(validation.errors);
        return;
      }

      setTransactions(parsed);
      setErrors([]);
    } catch (error) {
      setErrors(['Failed to parse transactions CSV: ' + (error instanceof Error ? error.message : 'Unknown error')]);
    }
  }, []);

  const loadCategories = useCallback((csvString: string) => {
    try {
      const parsed = parseCategoriesCSV(csvString);
      const validation = validateCategories(parsed as unknown[]);

      if (!validation.valid) {
        setErrors(validation.errors);
        return;
      }

      setCategories(parsed);
      setErrors([]);
    } catch (error) {
      setErrors(['Failed to parse categories CSV: ' + (error instanceof Error ? error.message : 'Unknown error')]);
    }
  }, []);

  const clearData = useCallback(() => {
    setTransactions([]);
    setCategories([]);
    setErrors([]);
  }, []);

  return {
    transactions,
    categories,
    errors,
    loadTransactions,
    loadCategories,
    setTransactions,
    setCategories,
    clearData,
  };
}
