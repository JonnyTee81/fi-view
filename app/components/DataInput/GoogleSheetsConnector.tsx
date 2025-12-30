'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/app/contexts/AuthContext';
import { useData } from '@/app/contexts/DataContext';
import {
  initGoogleAPI,
  initTokenClient,
  authorize,
  signOut,
  listSheets,
  fetchSheetData,
  parseTransactionsFromSheet,
  parseCategoriesFromSheet,
  extractSpreadsheetId,
} from '@/lib/googleSheets/client';
import { Transaction } from '@/lib/types/transactions';
import { Category } from '@/lib/types/categories';

interface GoogleSheetsConnectorProps {
  onTransactionsLoaded: (transactions: Transaction[]) => void;
  onCategoriesLoaded: (categories: Category[]) => void;
  onError: (error: string) => void;
}

export default function GoogleSheetsConnector({
  onTransactionsLoaded,
  onCategoriesLoaded,
  onError,
}: GoogleSheetsConnectorProps) {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [spreadsheetUrl, setSpreadsheetUrl] = useState('');
  const [availableSheets, setAvailableSheets] = useState<{ name: string; sheetId: number }[]>([]);
  const [selectedTransactionsSheet, setSelectedTransactionsSheet] = useState('');
  const [selectedCategoriesSheet, setSelectedCategoriesSheet] = useState('');

  const { user } = useAuth();
  const { saveToCache } = useData();

  // Google Client ID - User needs to set this up
  const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

  useEffect(() => {
    initializeGoogleAPI();
  }, []);

  async function initializeGoogleAPI() {
    try {
      await initGoogleAPI();
      if (CLIENT_ID) {
        initTokenClient(CLIENT_ID, handleAuthCallback);
        setIsInitialized(true);
      } else {
        onError('Google Client ID not configured. Please set NEXT_PUBLIC_GOOGLE_CLIENT_ID environment variable.');
      }
    } catch (err: any) {
      console.error('Error initializing Google API:', err);
      onError(`Failed to initialize Google API: ${err.message}`);
    }
  }

  function handleAuthCallback(resp: any) {
    if (resp.error !== undefined) {
      onError(`Authorization error: ${resp.error}`);
      setIsAuthorized(false);
    } else {
      setIsAuthorized(true);
    }
  }

  async function handleAuthorize() {
    try {
      setIsLoading(true);
      await authorize();
      setIsAuthorized(true);
    } catch (err: any) {
      console.error('Authorization error:', err);
      onError(`Failed to authorize: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSignOut() {
    signOut();
    setIsAuthorized(false);
    setAvailableSheets([]);
    setSelectedTransactionsSheet('');
    setSelectedCategoriesSheet('');
    setSpreadsheetUrl('');
  }

  async function handleLoadSheets() {
    const spreadsheetId = extractSpreadsheetId(spreadsheetUrl);
    if (!spreadsheetId) {
      onError('Invalid Google Sheets URL. Please enter a valid URL.');
      return;
    }

    try {
      setIsLoading(true);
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
    } catch (err: any) {
      console.error('Error loading sheets:', err);
      onError(`Failed to load sheets: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleFetchData() {
    const spreadsheetId = extractSpreadsheetId(spreadsheetUrl);
    if (!spreadsheetId) {
      onError('Invalid Google Sheets URL');
      return;
    }

    if (!selectedTransactionsSheet || !selectedCategoriesSheet) {
      onError('Please select both Transactions and Categories sheets');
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

      // Save settings and cache data if user is authenticated
      if (user) {
        // Get the spreadsheet name from the first sheet
        const spreadsheetName = availableSheets[0]?.name || 'Tiller Spreadsheet';

        // Save user settings
        await fetch('/api/user-settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            google_sheet_id: spreadsheetId,
            google_sheet_name: spreadsheetName,
          }),
        });

        // Cache the data
        await saveToCache();
      }

    } catch (err: any) {
      console.error('Error fetching data:', err);
      onError(`Failed to fetch data: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  }

  if (!isInitialized) {
    return (
      <div className="p-4 rounded-lg" style={{ background: 'var(--card-bg)', border: '1px solid var(--border)' }}>
        <p className="text-sm text-zinc-400">Initializing Google Sheets integration...</p>
      </div>
    );
  }

  if (!CLIENT_ID) {
    return (
      <div className="p-4 rounded-lg" style={{ background: '#7f1d1d', border: '1px solid #991b1b' }}>
        <p className="text-sm text-red-200 mb-2">⚠️ Google Sheets integration not configured</p>
        <p className="text-xs text-red-300">
          Please set up a Google Cloud project and add NEXT_PUBLIC_GOOGLE_CLIENT_ID to your .env.local file.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Authorization Section */}
      {!isAuthorized ? (
        <div className="p-4 rounded-lg" style={{ background: 'var(--card-bg)', border: '1px solid var(--border)' }}>
          <h3 className="text-sm font-semibold text-white mb-2">Connect to Google Sheets</h3>
          <p className="text-xs text-zinc-400 mb-3">
            Authorize access to read data from your Tiller Google Sheets
          </p>
          <button
            onClick={handleAuthorize}
            disabled={isLoading}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            style={{
              background: 'var(--accent-green)',
              color: 'white',
              opacity: isLoading ? 0.5 : 1,
            }}
          >
            {isLoading ? 'Authorizing...' : 'Authorize Google Sheets'}
          </button>
        </div>
      ) : (
        <>
          {/* Spreadsheet URL Input */}
          <div className="p-6 rounded-lg" style={{ background: 'var(--card-bg)', border: '2px solid var(--accent-green)' }}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold text-white mb-1">✅ Connected to Google</h3>
                <p className="text-xs text-zinc-400">Now paste your Tiller Google Sheets URL below</p>
              </div>
              <button
                onClick={handleSignOut}
                className="text-xs text-zinc-400 hover:text-white transition-colors"
              >
                Sign Out
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-white mb-2">
                  📊 Enter Your Tiller Spreadsheet URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={spreadsheetUrl}
                    onChange={(e) => setSpreadsheetUrl(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/d/..."
                    className="flex-1 px-3 py-2 rounded text-sm"
                    style={{
                      background: 'var(--background)',
                      border: '1px solid var(--border)',
                      color: 'white',
                    }}
                  />
                  <button
                    onClick={handleLoadSheets}
                    disabled={isLoading || !spreadsheetUrl}
                    className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    style={{
                      background: 'var(--accent-green)',
                      color: 'white',
                      opacity: isLoading || !spreadsheetUrl ? 0.5 : 1,
                    }}
                  >
                    Load Sheets
                  </button>
                </div>
              </div>

              {/* Sheet Selection */}
              {availableSheets.length > 0 && (
                <div className="grid md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Transactions Sheet
                    </label>
                    <select
                      value={selectedTransactionsSheet}
                      onChange={(e) => setSelectedTransactionsSheet(e.target.value)}
                      className="w-full px-3 py-2 rounded text-sm"
                      style={{
                        background: 'var(--background)',
                        border: '1px solid var(--border)',
                        color: 'white',
                      }}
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
                    <label className="block text-xs text-zinc-400 mb-1">
                      Categories Sheet
                    </label>
                    <select
                      value={selectedCategoriesSheet}
                      onChange={(e) => setSelectedCategoriesSheet(e.target.value)}
                      className="w-full px-3 py-2 rounded text-sm"
                      style={{
                        background: 'var(--background)',
                        border: '1px solid var(--border)',
                        color: 'white',
                      }}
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
                <button
                  onClick={handleFetchData}
                  disabled={isLoading || !selectedTransactionsSheet || !selectedCategoriesSheet}
                  className="w-full px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                  style={{
                    background: 'var(--accent-green)',
                    color: 'white',
                    opacity: isLoading || !selectedTransactionsSheet || !selectedCategoriesSheet ? 0.5 : 1,
                  }}
                >
                  {isLoading ? 'Loading Data...' : 'Load Data from Sheets'}
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
