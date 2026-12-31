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
import { toast } from 'sonner';

interface DataContextType {
  transactions: Transaction[];
  categories: Category[];
  setTransactions: (transactions: Transaction[]) => void;
  setCategories: (categories: Category[]) => void;
  clearData: () => void;
  saveToCache: (freshTransactions?: Transaction[], freshCategories?: Category[]) => Promise<void>;
  loadFromCache: () => Promise<CacheLoadResult>;
  loadFromGoogleSheets: () => Promise<void>;
  refreshInBackground: () => Promise<boolean>;
  refresh: () => Promise<void>;
  isDataStale: () => boolean;
  loading: boolean;
  lastSyncTime: Date | null;
  setLastSyncTime: (time: Date | null) => void;
}

export type CacheLoadResult = 'loaded' | 'empty' | 'failed';

type CachedTransactionRow = {
  date: string;
  description: string | null;
  category: string | null;
  amount: number | string;
  account: string | null;
};

type CachedCategoryRow = {
  category: string;
  group_name: string;
  type: string;
  hide_from_reports: boolean;
};

type ParsedCacheResult = {
  transactions: Transaction[];
  categories: Category[];
};

type CacheSettingsResponse = {
  ok: boolean;
  json: () => Promise<unknown>;
} | null;

type CacheApplicationOptions = {
  readCache: () => Promise<unknown>;
  readSettings: () => Promise<CacheSettingsResponse>;
  setTransactions: (transactions: Transaction[]) => void;
  setCategories: (categories: Category[]) => void;
  setLastSyncTime: (time: Date) => void;
  onError?: (error: unknown) => void;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function parseCacheResponse(data: unknown): ParsedCacheResult {
  if (
    !isRecord(data) ||
    !Array.isArray(data.transactions) ||
    !Array.isArray(data.categories)
  ) {
    throw new Error('Cache response must contain transactions and categories arrays');
  }

  const loadedTransactions: Transaction[] = (data.transactions as CachedTransactionRow[]).map((t) => ({
    date: new Date(t.date),
    description: t.description ?? undefined,
    category: t.category ?? '',
    amount: parseFloat(String(t.amount)),
    account: t.account ?? undefined,
  }));
  const loadedCategories: Category[] = (data.categories as CachedCategoryRow[]).map((c) => ({
    category: c.category,
    group: c.group_name,
    type: c.type as 'Income' | 'Expense',
    hideFromReports: c.hide_from_reports,
  }));

  return { transactions: loadedTransactions, categories: loadedCategories };
}

export function applyCacheResult(
  cacheResult: ParsedCacheResult,
  setTransactions: (transactions: Transaction[]) => void,
  setCategories: (categories: Category[]) => void
): CacheLoadResult {
  setTransactions(cacheResult.transactions);
  setCategories(cacheResult.categories);
  return cacheResult.transactions.length > 0 ? 'loaded' : 'empty';
}

export async function loadAndApplyCache(options: CacheApplicationOptions): Promise<CacheLoadResult> {
  try {
    const cacheResult = await retryWithBackoff(
      async () => {
        const parsedCache = parseCacheResponse(await options.readCache());
        let loadedLastSyncTime: Date | null = null;
        const settingsResponse = await options.readSettings();
        if (settingsResponse?.ok) {
          const settingsData = await settingsResponse.json();
          if (isRecord(settingsData) && isRecord(settingsData.data) && settingsData.data.last_sync_time) {
            loadedLastSyncTime = new Date(String(settingsData.data.last_sync_time));
          }
        }
        return { ...parsedCache, loadedLastSyncTime };
      },
      { maxRetries: 2, initialDelay: 1000 }
    );

    const result = applyCacheResult(
      cacheResult,
      options.setTransactions,
      options.setCategories
    );
    if (cacheResult.loadedLastSyncTime) {
      options.setLastSyncTime(cacheResult.loadedLastSyncTime);
    }
    return result;
  } catch (error) {
    options.onError?.(error);
    return 'failed';
  }
}

export function shouldInitializeFromGoogleSheets(cacheLoadResult: CacheLoadResult): boolean {
  return cacheLoadResult === 'empty';
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const { user, signInWithGoogle } = useAuth();

  const saveToCache = async (freshTransactions?: Transaction[], freshCategories?: Category[]) => {
    const txns = freshTransactions ?? transactions;
    const cats = freshCategories ?? categories;

    if (!user || txns.length === 0 || cats.length === 0) {
      return;
    }

    try {
      await fetch('/api/cache-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactions: txns, categories: cats }),
      });
    } catch (error) {
      console.error('Error saving to cache:', error);
    }
  };

  const loadFromCache = async (): Promise<CacheLoadResult> => {
    if (!user) {
      return 'failed';
    }

    setLoading(true);
    let cacheLoadResult: CacheLoadResult = 'failed';
    try {
      cacheLoadResult = await loadAndApplyCache({
        readCache: async () => {
          const response = await fetch('/api/cache-data');
          if (!response.ok) {
            throw new Error(`Failed to load cache: ${response.statusText}`);
          }
          return response.json();
        },
        readSettings: () => fetch('/api/user-settings'),
        setTransactions,
        setCategories,
        setLastSyncTime,
        onError: (error) => {
          const appError = normalizeError(error);
          logError(appError, 'loadFromCache');
          console.error('Error loading from cache:', appError.userMessage);
        },
      });
    } finally {
      setLoading(false);
    }
    return cacheLoadResult;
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
      await saveToCache(freshTransactions, freshCategories);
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
      await saveToCache(freshTransactions, freshCategories);

      return true;
    } catch (error: any) {
      // Re-throw Google auth errors so the caller can prompt reconnection
      if (error?.message?.includes('Google access token')) {
        throw error;
      }
      console.error('Background refresh failed:', error);
      return false;
    }
  };

  const refresh = async () => {
    if (!user) return;
    try {
      const response = await fetch('/api/user-settings');
      const { data: settings } = await response.json();
      if (!settings?.google_sheet_id) throw new Error('No Google Sheet configured');

      const sheets = await listSheets(settings.google_sheet_id);
      const transactionsSheet = sheets.find((s) => s.name.toLowerCase().includes('transaction'));
      const categoriesSheet = sheets.find((s) => s.name.toLowerCase().includes('categor'));
      if (!transactionsSheet || !categoriesSheet) throw new Error('Could not find required sheets');

      const transactionsData = await fetchSheetData(settings.google_sheet_id, transactionsSheet.name);
      const freshTransactions = parseTransactionsFromSheet(transactionsData);
      setTransactions(freshTransactions);

      const categoriesData = await fetchSheetData(settings.google_sheet_id, categoriesSheet.name);
      const freshCategories = parseCategoriesFromSheet(categoriesData);
      setCategories(freshCategories);

      const syncTime = new Date();
      setLastSyncTime(syncTime);

      await Promise.all([
        fetch('/api/user-settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ last_sync_time: syncTime.toISOString() }),
        }),
        saveToCache(freshTransactions, freshCategories),
      ]);
    } catch (error: any) {
      console.error('Error refreshing data:', error);
      if (error?.message?.includes('Google access token')) {
        toast.error('Google connection expired.', {
          description: 'Re-authenticate to continue syncing your data.',
          action: { label: 'Reconnect', onClick: () => signInWithGoogle() },
          duration: 10000,
        });
      } else {
        toast.error('Failed to refresh data. Please try again.');
      }
    }
  };

  const clearData = () => {
    setTransactions([]);
    setCategories([]);
    setLastSyncTime(null);
  };

  // Auto-load on login: try cache first, fall back to Google Sheets if cache is empty
  useEffect(() => {
    if (user && transactions.length === 0 && categories.length === 0) {
      loadFromCache().then((cacheLoadResult) => {
        if (shouldInitializeFromGoogleSheets(cacheLoadResult)) {
          loadFromGoogleSheets();
        }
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
        refresh,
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
