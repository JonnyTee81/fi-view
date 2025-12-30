'use client';

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { Transaction } from '@/lib/types/transactions';
import { Category } from '@/lib/types/categories';

interface DataContextType {
  transactions: Transaction[];
  categories: Category[];
  setTransactions: (transactions: Transaction[]) => void;
  setCategories: (categories: Category[]) => void;
  clearData: () => void;
  saveToCache: () => Promise<void>;
  loadFromCache: () => Promise<void>;
  loading: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const saveToCache = async () => {
    if (!user || transactions.length === 0 || categories.length === 0) return;

    try {
      await fetch('/api/cache-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactions, categories }),
      });
    } catch (error) {
      console.error('Error saving to cache:', error);
    }
  };

  const loadFromCache = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const response = await fetch('/api/cache-data');
      const data = await response.json();

      if (data.transactions && data.transactions.length > 0) {
        // Convert cached data back to Transaction type
        const loadedTransactions: Transaction[] = data.transactions.map((t: any) => ({
          date: new Date(t.date),
          description: t.description,
          category: t.category,
          amount: parseFloat(t.amount),
          account: t.account,
        }));
        setTransactions(loadedTransactions);
      }

      if (data.categories && data.categories.length > 0) {
        // Convert cached data back to Category type
        const loadedCategories: Category[] = data.categories.map((c: any) => ({
          category: c.category,
          group: c.group_name,
          type: c.type as 'Income' | 'Expense',
          hideFromReports: c.hide_from_reports,
        }));
        setCategories(loadedCategories);
      }
    } catch (error) {
      console.error('Error loading from cache:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearData = () => {
    setTransactions([]);
    setCategories([]);
  };

  // Auto-load from cache when user logs in
  useEffect(() => {
    if (user && transactions.length === 0 && categories.length === 0) {
      loadFromCache();
    }
  }, [user]);

  return (
    <DataContext.Provider
      value={{
        transactions,
        categories,
        setTransactions,
        setCategories,
        clearData,
        saveToCache,
        loadFromCache,
        loading,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
