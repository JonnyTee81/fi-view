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
    console.log('[DataContext] saveToCache called', {
      hasUser: !!user,
      transactionCount: transactions.length,
      categoryCount: categories.length,
    });

    if (!user || transactions.length === 0 || categories.length === 0) {
      console.log('[DataContext] saveToCache skipped - missing user or data');
      return;
    }

    try {
      console.log('[DataContext] Saving to cache...');
      await fetch('/api/cache-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactions, categories }),
      });
      console.log('[DataContext] Successfully saved to cache');
    } catch (error) {
      console.error('[DataContext] Error saving to cache:', error);
    }
  };

  const loadFromCache = async () => {
    console.log('[DataContext] loadFromCache called', { hasUser: !!user });

    if (!user) {
      console.log('[DataContext] loadFromCache skipped - no user');
      return;
    }

    setLoading(true);
    try {
      console.log('[DataContext] Fetching from cache API...');
      const response = await fetch('/api/cache-data');
      console.log('[DataContext] Cache API response status:', response.status);

      const data = await response.json();
      console.log('[DataContext] Cache data received:', {
        hasTransactions: !!data.transactions,
        transactionCount: data.transactions?.length || 0,
        hasCategories: !!data.categories,
        categoryCount: data.categories?.length || 0,
      });

      if (data.transactions && data.transactions.length > 0) {
        // Convert cached data back to Transaction type
        const loadedTransactions: Transaction[] = data.transactions.map((t: any) => ({
          date: new Date(t.date),
          description: t.description,
          category: t.category,
          amount: parseFloat(t.amount),
          account: t.account,
        }));
        console.log('[DataContext] Setting transactions:', loadedTransactions.length);
        setTransactions(loadedTransactions);
      } else {
        console.log('[DataContext] No transactions in cache');
      }

      if (data.categories && data.categories.length > 0) {
        // Convert cached data back to Category type
        const loadedCategories: Category[] = data.categories.map((c: any) => ({
          category: c.category,
          group: c.group_name,
          type: c.type as 'Income' | 'Expense',
          hideFromReports: c.hide_from_reports,
        }));
        console.log('[DataContext] Setting categories:', loadedCategories.length);
        setCategories(loadedCategories);
      } else {
        console.log('[DataContext] No categories in cache');
      }
    } catch (error) {
      console.error('[DataContext] Error loading from cache:', error);
    } finally {
      setLoading(false);
      console.log('[DataContext] loadFromCache complete');
    }
  };

  const loadFromGoogleSheets = async () => {
    console.log('[DataContext] loadFromGoogleSheets called', { hasUser: !!user });

    if (!user) {
      console.log('[DataContext] loadFromGoogleSheets skipped - no user');
      return;
    }

    setLoading(true);
    try {
      console.log('[DataContext] Fetching user settings...');
      // Get user's saved Google Sheet settings
      const response = await fetch('/api/user-settings');
      console.log('[DataContext] User settings response status:', response.status);

      if (!response.ok) {
        console.log('[DataContext] User settings not found or error');
        setLoading(false);
        return;
      }

      const { data: settings } = await response.json();
      console.log('[DataContext] User settings:', {
        hasSettings: !!settings,
        hasGoogleSheetId: !!settings?.google_sheet_id,
      });

      if (!settings?.google_sheet_id) {
        console.log('[DataContext] No Google Sheet ID in settings');
        setLoading(false);
        return;
      }

      console.log('[DataContext] Fetching sheets list...');
      // Fetch sheets to get available sheets
      const sheets = await listSheets(settings.google_sheet_id);
      console.log('[DataContext] Found sheets:', sheets.map(s => s.name));

      // Find transactions and categories sheets
      const transactionsSheet = sheets.find((s) =>
        s.name.toLowerCase().includes('transaction')
      );
      const categoriesSheet = sheets.find((s) =>
        s.name.toLowerCase().includes('categor')
      );

      console.log('[DataContext] Sheet matching:', {
        transactionsSheet: transactionsSheet?.name,
        categoriesSheet: categoriesSheet?.name,
      });

      if (!transactionsSheet || !categoriesSheet) {
        console.log('[DataContext] Missing required sheets');
        setLoading(false);
        return;
      }

      console.log('[DataContext] Fetching sheet data...');
      // Fetch fresh data from Google Sheets
      const transactionsData = await fetchSheetData(settings.google_sheet_id, transactionsSheet.name);
      const freshTransactions = parseTransactionsFromSheet(transactionsData);
      console.log('[DataContext] Parsed transactions:', freshTransactions.length);
      setTransactions(freshTransactions);

      const categoriesData = await fetchSheetData(settings.google_sheet_id, categoriesSheet.name);
      const freshCategories = parseCategoriesFromSheet(categoriesData);
      console.log('[DataContext] Parsed categories:', freshCategories.length);
      setCategories(freshCategories);

      // Update last sync time
      const syncTime = new Date();
      setLastSyncTime(syncTime);
      console.log('[DataContext] Updated last sync time:', syncTime);

      // Cache the fresh data
      console.log('[DataContext] Caching fresh data...');
      await saveToCache();
    } catch (error) {
      console.error('[DataContext] Error loading from Google Sheets:', error);
      // Silently fail - user can try manual load if needed
    } finally {
      setLoading(false);
      console.log('[DataContext] loadFromGoogleSheets complete');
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
      console.log('[DataContext] refreshInBackground - no user');
      return false;
    }

    try {
      console.log('[DataContext] refreshInBackground - starting');
      // Get user's saved Google Sheet settings
      const response = await fetch('/api/user-settings');

      if (!response.ok) {
        console.log('[DataContext] refreshInBackground - no user settings');
        return false;
      }

      const { data: settings } = await response.json();

      if (!settings?.google_sheet_id) {
        console.log('[DataContext] refreshInBackground - no Google Sheet ID');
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
        console.log('[DataContext] refreshInBackground - missing required sheets');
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
      setLastSyncTime(new Date());

      // Cache the fresh data
      await saveToCache();

      console.log('[DataContext] refreshInBackground - success');
      return true;
    } catch (error: any) {
      // If error is due to missing Google auth, don't log as error
      if (error?.message?.includes('Not authenticated with Google')) {
        console.log('[DataContext] refreshInBackground - skipped (not authenticated with Google)');
      } else {
        console.error('[DataContext] refreshInBackground failed:', error);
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
    console.log('[DataContext] useEffect triggered', {
      hasUser: !!user,
      transactionCount: transactions.length,
      categoryCount: categories.length,
    });

    if (user && transactions.length === 0 && categories.length === 0) {
      console.log('[DataContext] Triggering auto-load from cache');
      loadFromCache();
    } else {
      console.log('[DataContext] Skipping auto-load', {
        reason: !user ? 'no user' : 'data already loaded',
      });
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
