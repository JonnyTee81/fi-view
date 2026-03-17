'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/app/contexts/AuthContext';
import { useData } from '@/app/contexts/DataContext';
import {
  extractSpreadsheetId,
  listSheets,
  fetchSheetData,
  parseTransactionsFromSheet,
  parseCategoriesFromSheet,
} from '@/lib/googleSheets/supabaseClient';
import { Transaction } from '@/lib/types/transactions';
import { Category } from '@/lib/types/categories';
import { Button } from '@/app/components/ui/button';
import Link from 'next/link';
import { toast } from 'sonner';

interface GoogleSheetsConnectorProps {
  onTransactionsLoaded: (transactions: Transaction[]) => void;
  onCategoriesLoaded: (categories: Category[]) => void;
  onError: (error: string) => void;
}

export default function GoogleSheetsConnectorV2({
  onTransactionsLoaded,
  onCategoriesLoaded,
  onError,
}: GoogleSheetsConnectorProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [spreadsheetUrl, setSpreadsheetUrl] = useState('');
  const [availableSheets, setAvailableSheets] = useState<{ name: string; sheetId: number }[]>([]);
  const [selectedTransactionsSheet, setSelectedTransactionsSheet] = useState('');
  const [selectedCategoriesSheet, setSelectedCategoriesSheet] = useState('');

  const { user, signInWithGoogle } = useAuth();
  const { saveToCache, setLastSyncTime } = useData();
  const [needsSheetsAccess, setNeedsSheetsAccess] = useState(false);
  const [hasSavedUrl, setHasSavedUrl] = useState(false);

  // Load saved Google Sheets URL for returning users
  useEffect(() => {
    if (user && !spreadsheetUrl) {
      fetch('/api/user-settings')
        .then(res => res.json())
        .then(data => {
          if (data.data?.google_sheet_url) {
            setSpreadsheetUrl(data.data.google_sheet_url);
            setHasSavedUrl(true);
          }
        })
        .catch(err => console.error('Error loading user settings:', err));
    }
  }, [user]);

  async function handleLoadSheets() {
    const spreadsheetId = extractSpreadsheetId(spreadsheetUrl);
    if (!spreadsheetId) {
      toast.error('Invalid Google Sheets URL. Please enter a valid URL.');
      return;
    }

    try {
      setIsLoading(true);
      setNeedsSheetsAccess(false);
      const sheets = await listSheets(spreadsheetId);
      setAvailableSheets(sheets);

      // Auto-select sheets if they match common Tiller names
      const transactionsSheet = sheets.find((s) =>
        s.name.toLowerCase().includes('transaction')
      );
      const categoriesSheet = sheets.find((s) =>
        s.name.toLowerCase().includes('categor')
      );

      if (transactionsSheet) setSelectedTransactionsSheet(transactionsSheet.name);
      if (categoriesSheet) setSelectedCategoriesSheet(categoriesSheet.name);

      toast.success('Successfully loaded sheets from Google');
    } catch (err: any) {
      console.error('Error loading sheets:', err);

      // Check if error is due to missing Google Sheets access
      if (err.message?.includes('Not authenticated with Google')) {
        setNeedsSheetsAccess(true);
        toast.error('Please grant access to Google Sheets to continue.');
      } else {
        toast.error(`Failed to load sheets: ${err.message}`);
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function handleFetchData() {
    const spreadsheetId = extractSpreadsheetId(spreadsheetUrl);
    if (!spreadsheetId) {
      toast.error('Invalid Google Sheets URL');
      return;
    }

    if (!selectedTransactionsSheet || !selectedCategoriesSheet) {
      toast.error('Please select both Transactions and Categories sheets');
      return;
    }

    try {
      setIsLoading(true);

      // Fetch transactions
      const transactionsData = await fetchSheetData(spreadsheetId, selectedTransactionsSheet);
      const transactions = parseTransactionsFromSheet(transactionsData);
      onTransactionsLoaded(transactions);

      // Fetch categories
      const categoriesData = await fetchSheetData(spreadsheetId, selectedCategoriesSheet);
      const categories = parseCategoriesFromSheet(categoriesData);
      onCategoriesLoaded(categories);

      // Save settings if user is authenticated
      if (user) {
        // Get the spreadsheet name from the first sheet
        const spreadsheetName = availableSheets[0]?.name || 'Tiller Spreadsheet';

        // Save user settings including the full URL
        const settingsResponse = await fetch('/api/user-settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            google_sheet_id: spreadsheetId,
            google_sheet_name: spreadsheetName,
            google_sheet_url: spreadsheetUrl,
          }),
        });

        if (!settingsResponse.ok) {
          console.error('Failed to save user settings:', await settingsResponse.text());
          toast.error('Failed to save settings, but data loaded successfully');
        } else {
          // Mark that we now have a saved URL
          setHasSavedUrl(true);
        }

        // Update last sync time
        const syncTime = new Date();
        setLastSyncTime(syncTime);

        // Persist sync time and cache data (pass fresh data directly to avoid stale closure)
        await Promise.all([
          fetch('/api/user-settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ last_sync_time: syncTime.toISOString() }),
          }),
          saveToCache(transactions, categories),
        ]);
      }

      toast.success(`Successfully loaded ${transactions.length} transactions and ${categories.length} categories`);
    } catch (err: any) {
      console.error('Error fetching data:', err);
      toast.error(`Failed to fetch data: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  }

  if (!user) {
    return (
      <div className="p-6 rounded-lg bg-slate-900/50 border border-slate-800/50 backdrop-blur-sm">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-teal-500/10 to-purple-500/10 flex items-center justify-center mx-auto">
            <svg className="w-8 h-8 text-teal-400" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3.064 7.51A9.996 9.996 0 0112 2c2.695 0 4.959.99 6.69 2.605l-2.867 2.868C14.786 6.482 13.468 5.977 12 5.977c-2.605 0-4.81 1.76-5.595 4.123-.2.6-.314 1.24-.314 1.9 0 .66.114 1.3.314 1.9.786 2.364 2.99 4.123 5.595 4.123 1.345 0 2.49-.355 3.386-.955a4.6 4.6 0 001.996-3.018H12v-3.868h9.418c.118.654.182 1.336.182 2.045 0 3.046-1.09 5.61-2.982 7.35C16.964 21.105 14.7 22 12 22A9.996 9.996 0 012 12c0-1.614.386-3.14 1.064-4.49z"/>
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white mb-2">Sign in to Connect Google Sheets</h3>
            <p className="text-sm text-slate-400 mb-4">
              Sign in with your Google account to access your Tiller spreadsheet
            </p>
          </div>
          <Button
            onClick={() => signInWithGoogle()}
            className="bg-gradient-to-r from-teal-500 via-cyan-500 to-purple-500 hover:from-teal-600 hover:via-cyan-600 hover:to-purple-600 text-white shadow-lg shadow-teal-500/20"
          >
            Sign In with Google
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Spreadsheet URL Input */}
      <div className="p-6 rounded-lg bg-slate-900/50 border-2 border-teal-500/20 backdrop-blur-sm">
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-teal-400"></div>
            <h3 className="text-base font-semibold text-white">Connected to Google</h3>
          </div>
          <p className="text-xs text-slate-400">
            {hasSavedUrl
              ? 'Refresh your data from the connected spreadsheet'
              : 'Paste your Tiller Google Sheets URL below'}
          </p>
        </div>

        <div className="space-y-4">
          {/* Google Sheets Access Required */}
          {needsSheetsAccess && (
            <div className="p-4 rounded-lg bg-amber-950/50 border border-amber-900/50">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-amber-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <div className="flex-1">
                  <h4 className="text-sm font-semibold text-amber-200 mb-1">Google Sheets Access Required</h4>
                  <p className="text-xs text-amber-300 mb-3">
                    To access your Google Sheets, you need to grant additional permissions.
                  </p>
                  <Button
                    onClick={() => signInWithGoogle()}
                    className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-sm"
                  >
                    Grant Google Sheets Access
                  </Button>
                </div>
              </div>
            </div>
          )}

          {hasSavedUrl ? (
            // Returning user flow - show saved URL with refresh option
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-teal-950/30 border border-teal-500/50">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-teal-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-teal-200 mb-1">Google Sheets Connected</h4>
                    <p className="text-xs text-teal-300 mb-2 break-all">
                      {spreadsheetUrl}
                    </p>
                    <Link href="/account" className="text-xs text-teal-400 hover:text-teal-300 underline">
                      Edit URL in Account Settings
                    </Link>
                  </div>
                </div>
              </div>

              <Button
                onClick={handleLoadSheets}
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white disabled:opacity-50"
              >
                {isLoading ? 'Loading...' : 'Refresh Data from Google Sheets'}
              </Button>
            </div>
          ) : (
            // New user flow - show URL input
            <div>
              <label className="block text-sm font-semibold text-white mb-2">
                Tiller Spreadsheet URL
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={spreadsheetUrl}
                  onChange={(e) => {
                    setSpreadsheetUrl(e.target.value);
                    setHasSavedUrl(false);
                  }}
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                  className="flex-1 px-3 py-2 rounded bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-teal-500"
                />
                <Button
                  onClick={handleLoadSheets}
                  disabled={isLoading || !spreadsheetUrl}
                  className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white disabled:opacity-50"
                >
                  {isLoading ? 'Loading...' : 'Load Sheets'}
                </Button>
              </div>
            </div>
          )}

          {/* Sheet Selection */}
          {availableSheets.length > 0 && (
            <div className="grid md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Transactions Sheet
                </label>
                <select
                  value={selectedTransactionsSheet}
                  onChange={(e) => setSelectedTransactionsSheet(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-teal-500"
                >
                  <option value="">Select sheet...</option>
                  {availableSheets.map((sheet) => (
                    <option key={sheet.sheetId} value={sheet.name}>
                      {sheet.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Categories Sheet
                </label>
                <select
                  value={selectedCategoriesSheet}
                  onChange={(e) => setSelectedCategoriesSheet(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-teal-500"
                >
                  <option value="">Select sheet...</option>
                  {availableSheets.map((sheet) => (
                    <option key={sheet.sheetId} value={sheet.name}>
                      {sheet.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Fetch Data Button */}
          {availableSheets.length > 0 && (
            <Button
              onClick={handleFetchData}
              disabled={isLoading || !selectedTransactionsSheet || !selectedCategoriesSheet}
              className="w-full bg-gradient-to-r from-teal-500 via-cyan-500 to-purple-500 hover:from-teal-600 hover:via-cyan-600 hover:to-purple-600 text-white shadow-lg shadow-teal-500/20 disabled:opacity-50"
            >
              {isLoading ? 'Loading Data...' : 'Load Data from Sheets'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
