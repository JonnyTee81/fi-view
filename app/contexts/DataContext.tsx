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
import { retryWithBackoff, normalizeError, logError } from '@/lib/utils/errorHandler';

interface DataContextType {
  transactions: Transaction[];
  categories: Category[];
  setTransactions: (transactions: Transaction[]) => void;
  setCategories: (categories: Category[]) => void;
  clearData: () => void;
  saveToCache: () => Promise<void>;
  loadFromCache: () => Promise<void>;
  loadFromGoogleSheets: () => Promise<void>;
  refreshInBackground: () => Promise<boolean>;
  isDataStale: () => boolean;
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
    if (!user || transactions.length === 0 || categories.length === 0) {
      return;
    }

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
    if (!user) {
      return;
    }

    setLoading(true);
    try {
      await retryWithBackoff(
        async () => {
          // Load cached data
          const response = await fetch('/api/cache-data');
          if (!response.ok) {
            throw new Error(`Failed to load cache: ${response.statusText}`);
          }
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

          // Load last sync time from user settings
          const settingsResponse = await fetch('/api/user-settings');
          if (settingsResponse.ok) {
            const { data: settings } = await settingsResponse.json();
            if (settings?.last_sync_time) {
              setLastSyncTime(new Date(settings.last_sync_time));
            }
          }
        },
        {
          maxRetries: 2,
          initialDelay: 1000,
        }
      );
    } catch (error) {
      const appError = normalizeError(error);
      logError(appError, 'loadFromCache');
      console.error('Error loading from cache:', appError.userMessage);
    } finally {
      setLoading(false);
    }
  };

  const loadFromGoogleSheets = async () => {
    if (!user) {
      return;
    }

    setLoading(true);
    try {
      // Get user's saved Google Sheet settings
      const response = await fetch('/api/user-settings');

      if (!response.ok) {
        setLoading(false);
        return;
      }

      const { data: settings } = await response.json();

      if (!settings?.google_sheet_id) {
        setLoading(false);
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
        setLoading(false);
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
      const syncTime = new Date();
      setLastSyncTime(syncTime);

      // Persist sync time to database
      await fetch('/api/user-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ last_sync_time: syncTime.toISOString() }),
      });

      // Cache the fresh data
      await saveToCache();
    } catch (error) {
      console.error('Error loading from Google Sheets:', error);
      // Silently fail - user can try manual load if needed
    } finally {
      setLoading(false);
    }
  };

  const isDataStale = () => {
    if (!lastSyncTime || !user) return false;

    const now = new Date();
    const daysSinceSync = (now.getTime() - lastSyncTime.getTime()) / (1000 * 60 * 60 * 24);

    return daysSinceSync >= 14;
  };

  const refreshInBackground = async (): Promise<boolean> => {
    if (!user) {
      return false;
    }

    try {
      // Get user's saved Google Sheet settings
      const response = await fetch('/api/user-settings');

      if (!response.ok) {
        return false;
      }

      const { data: settings } = await response.json();

      if (!settings?.google_sheet_id) {
        return false;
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
        return false;
      }

      // Fetch fresh data from Google Sheets (in background, no loading state)
      const transactionsData = await fetchSheetData(settings.google_sheet_id, transactionsSheet.name);
      const freshTransactions = parseTransactionsFromSheet(transactionsData);
      setTransactions(freshTransactions);

      const categoriesData = await fetchSheetData(settings.google_sheet_id, categoriesSheet.name);
      const freshCategories = parseCategoriesFromSheet(categoriesData);
      setCategories(freshCategories);

      // Update last sync time
      const syncTime = new Date();
      setLastSyncTime(syncTime);

      // Persist sync time to database
      await fetch('/api/user-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ last_sync_time: syncTime.toISOString() }),
      });

      // Cache the fresh data
      await saveToCache();

      return true;
    } catch (error: any) {
      // Silently fail for auth errors
      if (!error?.message?.includes('Not authenticated with Google')) {
        console.error('Background refresh failed:', error);
      }
      return false;
    }
  };

  const clearData = () => {
    setTransactions([]);
    setCategories([]);
    setLastSyncTime(null);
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
        loadFromGoogleSheets,
        refreshInBackground,
        isDataStale,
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
