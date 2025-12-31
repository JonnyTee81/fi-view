// Google Sheets client that uses Supabase OAuth token
// This eliminates the need for separate Google OAuth flow

import { createClient } from '@/lib/supabase/client';

interface SheetInfo {
  name: string;
  sheetId: number;
}

export function extractSpreadsheetId(url: string): string | null {
  const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : null;
}

export async function listSheets(spreadsheetId: string): Promise<SheetInfo[]> {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();

  console.log('listSheets - Session:', session);
  console.log('listSheets - Provider token:', session?.provider_token);
  console.log('listSheets - Has provider token?', !!session?.provider_token);
  console.log('listSheets - Provider token type:', typeof session?.provider_token);

  if (!session?.provider_token) {
    console.error('No provider token! Session:', session);
    throw new Error('Not authenticated with Google');
  }

  console.log('✅ Provider token exists, calling Google Sheets API...');

  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?fields=sheets.properties`,
    {
      headers: {
        'Authorization': `Bearer ${session.provider_token}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Failed to fetch spreadsheet info');
  }

  const data = await response.json();
  return data.sheets.map((sheet: any) => ({
    name: sheet.properties.title,
    sheetId: sheet.properties.sheetId,
  }));
}

export async function fetchSheetData(spreadsheetId: string, sheetName: string): Promise<any[][]> {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session?.provider_token) {
    throw new Error('Not authenticated with Google');
  }

  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(sheetName)}`,
    {
      headers: {
        'Authorization': `Bearer ${session.provider_token}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Failed to fetch sheet data');
  }

  const data = await response.json();
  return data.values || [];
}

// Parse transactions from sheet data
export function parseTransactionsFromSheet(data: any[][]): any[] {
  if (data.length < 2) return [];

  const headers = data[0].map((h: string) => h.toLowerCase().trim());
  const dateIndex = headers.findIndex((h: string) => h.includes('date'));
  const descIndex = headers.findIndex((h: string) => h.includes('description') || h.includes('desc'));
  const categoryIndex = headers.findIndex((h: string) => h.includes('category'));
  const amountIndex = headers.findIndex((h: string) => h.includes('amount'));
  const accountIndex = headers.findIndex((h: string) => h.includes('account'));

  if (dateIndex === -1 || categoryIndex === -1 || amountIndex === -1) {
    throw new Error('Required columns not found: Date, Category, Amount');
  }

  return data.slice(1)
    .filter((row) => row[dateIndex] && row[amountIndex])
    .map((row) => ({
      date: new Date(row[dateIndex]),
      description: descIndex !== -1 ? row[descIndex] : '',
      category: row[categoryIndex],
      amount: parseFloat(row[amountIndex].toString().replace(/[$,]/g, '')),
      account: accountIndex !== -1 ? row[accountIndex] : '',
    }));
}

// Parse categories from sheet data
export function parseCategoriesFromSheet(data: any[][]): any[] {
  if (data.length < 2) return [];

  const headers = data[0].map((h: string) => h.toLowerCase().trim());
  const categoryIndex = headers.findIndex((h: string) => h.includes('category'));
  const groupIndex = headers.findIndex((h: string) => h.includes('group'));
  const typeIndex = headers.findIndex((h: string) => h.includes('type'));
  const hideIndex = headers.findIndex((h: string) => h.includes('hide'));

  if (categoryIndex === -1 || groupIndex === -1 || typeIndex === -1) {
    throw new Error('Required columns not found: Category, Group, Type');
  }

  return data.slice(1)
    .filter((row) => row[categoryIndex] && row[groupIndex] && row[typeIndex])
    .map((row) => ({
      category: row[categoryIndex],
      group: row[groupIndex],
      type: row[typeIndex],
      hideFromReports: hideIndex !== -1 ? row[hideIndex]?.toString().toLowerCase() === 'true' : false,
    }));
}
