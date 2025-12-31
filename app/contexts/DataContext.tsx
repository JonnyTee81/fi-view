'use client';

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { Transaction } from '@/lib/types/transactions';
import { Category } from '@/lib/types/categories';
import {
  listSheets,
  fetchSheetData,
  parseTransactionsFromSheet,
  parseCategoriesFromSheet,
} from '@/lib/googleSheets/supabaseClient';

interface DataContextType {
  transactions: Transaction[];
  categories: Category[];
  setTransactions: (transactions: Transaction[]) => void;
  setCategories: (categories: Category[]) => void;
  clearData: () => void;
  saveToCache: () => Promise<void>;
  loadFromCache: () => Promise<void>;
  loadFromGoogleSheets: () => Promise<void>;
  loading: boolean;
  lastSyncTime: Date | null;
  setLastSyncTime: (time: Date | null) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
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

  const loadFromGoogleSheets = async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Get user's saved Google Sheet settings
      const response = await fetch('/api/user-settings');
      const { data: settings } = await response.json();

      if (!settings?.google_sheet_id) {
        console.log('No Google Sheet configured, loading from cache instead');
        await loadFromCache();
        return;
      }

      // Fetch sheets to get available sheets
      const sheets = await listSheets(settings.google_sheet_id);

      // Find transactions and categories sheets
      const transactionsSheet = sheets.find((s) =>
        s.name.toLowerCase().includes('transaction')
      );
      const categoriesSheet = sheets.find((s) =>
        s.name.toLowerCase().includes('categor')
      );

      if (!transactionsSheet || !categoriesSheet) {
        console.log('Could not find required sheets, loading from cache instead');
        await loadFromCache();
        return;
      }

      // Fetch fresh data from Google Sheets
      const transactionsData = await fetchSheetData(settings.google_sheet_id, transactionsSheet.name);
      const freshTransactions = parseTransactionsFromSheet(transactionsData);
      setTransactions(freshTransactions);

      const categoriesData = await fetchSheetData(settings.google_sheet_id, categoriesSheet.name);
      const freshCategories = parseCategoriesFromSheet(categoriesData);
      setCategories(freshCategories);

      // Update last sync time
      setLastSyncTime(new Date());

      // Cache the fresh data
      await saveToCache();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.log('Error loading from Google Sheets:', errorMessage);

      // If not authenticated with Google (no provider token), just load from cache
      // This happens when user signs in but hasn't connected Google Sheets yet
      if (errorMessage.includes('Not authenticated with Google')) {
        console.log('User needs to connect Google Sheets, loading from cache');
        await loadFromCache();
      } else {
        // For other errors, still try to load from cache as fallback
        console.error('Unexpected error, falling back to cache:', error);
        await loadFromCache();
      }
    } finally {
      setLoading(false);
    }
  };

  const clearData = () => {
    setTransactions([]);
    setCategories([]);
    setLastSyncTime(null);
  };

  // Auto-load from Google Sheets when user logs in
  useEffect(() => {
    if (user && transactions.length === 0 && categories.length === 0) {
      loadFromGoogleSheets();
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
        loadFromGoogleSheets,
        loading,
        lastSyncTime,
        setLastSyncTime,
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
