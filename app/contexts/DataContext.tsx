'use client';

import { createContext, useContext, useState, ReactNode } from 'react';
import { Transaction } from '@/lib/types/transactions';
import { Category } from '@/lib/types/categories';

interface DataContextType {
  transactions: Transaction[];
  categories: Category[];
  setTransactions: (transactions: Transaction[]) => void;
  setCategories: (categories: Category[]) => void;
  clearData: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const clearData = () => {
    setTransactions([]);
    setCategories([]);
  };

  return (
    <DataContext.Provider value={{ transactions, categories, setTransactions, setCategories, clearData }}>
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
