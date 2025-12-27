// Google Sheets API Configuration
export const GOOGLE_SHEETS_CONFIG = {
  // OAuth 2.0 scopes for Google Sheets
  SCOPES: ['https://www.googleapis.com/auth/spreadsheets.readonly'],

  // Discovery doc URL for Google Sheets API
  DISCOVERY_DOC: 'https://sheets.googleapis.com/$discovery/rest?version=v4',
};

// Expected column headers for Tiller sheets
export const TILLER_COLUMNS = {
  TRANSACTIONS: {
    DATE: 'Date',
    CATEGORY: 'Category',
    AMOUNT: 'Amount',
    DESCRIPTION: 'Description',
    ACCOUNT: 'Account',
  },
  CATEGORIES: {
    CATEGORY: 'Category',
    GROUP: 'Group',
    TYPE: 'Type',
    HIDE_FROM_REPORTS: 'Hide from Reports',
  },
};
