// Google Sheets API Client for Browser
// Uses Google Identity Services (GIS) for OAuth2

import { GOOGLE_SHEETS_CONFIG, TILLER_COLUMNS } from './config';
import { Transaction } from '@/lib/types/transactions';
import { Category } from '@/lib/types/categories';

// Google API types
declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: any) => any;
        };
      };
    };
    gapi?: any;
  }
}

let tokenClient: any;
let gapiInited = false;
let gisInited = false;

/**
 * Load the Google API client library
 */
export async function initGoogleAPI(): Promise<void> {
  return new Promise((resolve, reject) => {
    // Load gapi script
    const gapiScript = document.createElement('script');
    gapiScript.src = 'https://apis.google.com/js/api.js';
    gapiScript.async = true;
    gapiScript.defer = true;
    gapiScript.onload = () => {
      window.gapi.load('client', async () => {
        try {
          await window.gapi.client.init({
            discoveryDocs: [GOOGLE_SHEETS_CONFIG.DISCOVERY_DOC],
          });
          gapiInited = true;
          maybeEnableButtons(resolve);
        } catch (err) {
          reject(err);
        }
      });
    };
    gapiScript.onerror = reject;
    document.body.appendChild(gapiScript);

    // Load Google Identity Services script
    const gisScript = document.createElement('script');
    gisScript.src = 'https://accounts.google.com/gsi/client';
    gisScript.async = true;
    gisScript.defer = true;
    gisScript.onload = () => {
      gisInited = true;
      maybeEnableButtons(resolve);
    };
    gisScript.onerror = reject;
    document.body.appendChild(gisScript);
  });
}

function maybeEnableButtons(resolve: () => void) {
  if (gapiInited && gisInited) {
    resolve();
  }
}

/**
 * Initialize the token client for OAuth2
 */
export function initTokenClient(clientId: string, callback: (resp: any) => void) {
  tokenClient = window.google?.accounts.oauth2.initTokenClient({
    client_id: clientId,
    scope: GOOGLE_SHEETS_CONFIG.SCOPES.join(' '),
    callback,
  });
}

/**
 * Request access token and authorize
 */
export async function authorize(): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      // Check if user already has a valid token
      if (window.gapi.client.getToken() === null) {
        // Prompt the user to select a Google Account and ask for consent
        tokenClient.callback = (resp: any) => {
          if (resp.error !== undefined) {
            reject(resp);
          } else {
            resolve();
          }
        };
        tokenClient.requestAccessToken({ prompt: 'consent' });
      } else {
        // Skip display of account chooser if already authorized
        tokenClient.callback = (resp: any) => {
          if (resp.error !== undefined) {
            reject(resp);
          } else {
            resolve();
          }
        };
        tokenClient.requestAccessToken({ prompt: '' });
      }
    } catch (err) {
      reject(err);
    }
  });
}

/**
 * Sign out the user
 */
export function signOut() {
  const token = window.gapi?.client?.getToken();
  if (token !== null && token !== undefined) {
    // Simply clear the token - revoke is not needed for client-side flow
    window.gapi.client.setToken(null);
  }
}

/**
 * List all sheets in a spreadsheet
 */
export async function listSheets(spreadsheetId: string): Promise<{ name: string; sheetId: number }[]> {
  try {
    const response = await window.gapi.client.sheets.spreadsheets.get({
      spreadsheetId,
    });

    return response.result.sheets.map((sheet: any) => ({
      name: sheet.properties.title,
      sheetId: sheet.properties.sheetId,
    }));
  } catch (err: any) {
    console.error('Error listing sheets:', err);
    throw new Error(`Failed to list sheets: ${err.result?.error?.message || err.message}`);
  }
}

/**
 * Fetch data from a specific sheet range
 */
export async function fetchSheetData(
  spreadsheetId: string,
  sheetName: string,
  range?: string
): Promise<any[][]> {
  try {
    const fullRange = range ? `${sheetName}!${range}` : sheetName;
    const response = await window.gapi.client.sheets.spreadsheets.values.get({
      spreadsheetId,
      range: fullRange,
    });

    const data = response.result.values || [];
    console.log(`Fetched ${data.length} rows from sheet "${sheetName}"`);
    if (data.length > 0) {
      console.log('First row (headers):', data[0]);
      if (data.length > 1) {
        console.log('Sample data row:', data[1]);
      }
    }

    return data;
  } catch (err: any) {
    console.error('Error fetching sheet data:', err);
    throw new Error(`Failed to fetch sheet data: ${err.result?.error?.message || err.message}`);
  }
}

/**
 * Parse raw sheet data into Transaction objects
 */
export function parseTransactionsFromSheet(data: any[][]): Transaction[] {
  if (data.length === 0) return [];

  const headers = data[0].map((h) => String(h || '').trim());
  const dateIdx = headers.indexOf(TILLER_COLUMNS.TRANSACTIONS.DATE);
  const categoryIdx = headers.indexOf(TILLER_COLUMNS.TRANSACTIONS.CATEGORY);
  const amountIdx = headers.indexOf(TILLER_COLUMNS.TRANSACTIONS.AMOUNT);
  const descriptionIdx = headers.indexOf(TILLER_COLUMNS.TRANSACTIONS.DESCRIPTION);
  const accountIdx = headers.indexOf(TILLER_COLUMNS.TRANSACTIONS.ACCOUNT);

  if (dateIdx === -1 || amountIdx === -1) {
    throw new Error(`Missing required columns. Found headers: ${headers.join(', ')}`);
  }

  const transactions: Transaction[] = [];
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row || row.length === 0) continue;

    const dateStr = row[dateIdx];
    const category = categoryIdx !== -1 ? (row[categoryIdx] || '') : '';
    const amountStr = row[amountIdx];

    if (!dateStr || amountStr === undefined || amountStr === null || amountStr === '') continue;

    // Parse date - handle various formats
    let date: Date;
    if (dateStr instanceof Date) {
      date = dateStr;
    } else {
      // Try parsing as string - Google Sheets typically returns dates as strings
      const parsed = new Date(dateStr);
      if (isNaN(parsed.getTime())) {
        console.warn(`Invalid date at row ${i + 1}: ${dateStr}`);
        continue;
      }
      date = parsed;
    }

    // Parse amount - remove currency symbols, commas, and handle negative values
    let amount: number;
    if (typeof amountStr === 'number') {
      amount = amountStr;
    } else {
      // Remove currency symbols, commas, and whitespace
      const cleanAmount = String(amountStr).replace(/[$,\s]/g, '');
      amount = parseFloat(cleanAmount);
      if (isNaN(amount)) {
        console.warn(`Invalid amount at row ${i + 1}: ${amountStr}`);
        continue;
      }
    }

    transactions.push({
      date,
      category: String(category).trim(),
      amount,
      description: descriptionIdx !== -1 && row[descriptionIdx] ? String(row[descriptionIdx]).trim() : undefined,
      account: accountIdx !== -1 && row[accountIdx] ? String(row[accountIdx]).trim() : undefined,
    });
  }

  console.log(`Parsed ${transactions.length} transactions from ${data.length - 1} rows`);
  return transactions;
}

/**
 * Parse raw sheet data into Category objects
 */
export function parseCategoriesFromSheet(data: any[][]): Category[] {
  if (data.length === 0) return [];

  const headers = data[0].map((h) => String(h || '').trim());
  const categoryIdx = headers.indexOf(TILLER_COLUMNS.CATEGORIES.CATEGORY);
  const groupIdx = headers.indexOf(TILLER_COLUMNS.CATEGORIES.GROUP);
  const typeIdx = headers.indexOf(TILLER_COLUMNS.CATEGORIES.TYPE);
  const hideIdx = headers.indexOf(TILLER_COLUMNS.CATEGORIES.HIDE_FROM_REPORTS);

  if (categoryIdx === -1 || groupIdx === -1 || typeIdx === -1) {
    throw new Error(`Missing required columns. Found headers: ${headers.join(', ')}`);
  }

  const categories: Category[] = [];
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row || row.length === 0) continue;

    const category = row[categoryIdx];
    const group = row[groupIdx];
    const type = row[typeIdx];

    if (!category || !group || !type) continue;

    const categoryStr = String(category).trim();
    const groupStr = String(group).trim();
    const typeStr = String(type).trim();

    // Validate type is either Income or Expense
    if (typeStr !== 'Income' && typeStr !== 'Expense') {
      console.warn(`Invalid type at row ${i + 1}: ${typeStr}. Must be "Income" or "Expense"`);
      continue;
    }

    categories.push({
      category: categoryStr,
      group: groupStr,
      type: typeStr as 'Income' | 'Expense',
      hideFromReports: hideIdx !== -1 && row[hideIdx] ? String(row[hideIdx]).toLowerCase() === 'true' : false,
    });
  }

  return categories;
}

/**
 * Extract spreadsheet ID from Google Sheets URL
 */
export function extractSpreadsheetId(url: string): string | null {
  const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : null;
}
