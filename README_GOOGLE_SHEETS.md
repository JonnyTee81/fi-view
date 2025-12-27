# Google Sheets Integration

VizFlow for Tiller now supports direct integration with Google Sheets! This means you can connect directly to your Tiller Google Sheet without needing to download and upload CSV files.

## Quick Start

### 1. Set Up Google Cloud (One-time setup)

Follow the detailed instructions in [GOOGLE_SHEETS_SETUP.md](./GOOGLE_SHEETS_SETUP.md) to:
- Create a Google Cloud project
- Enable Google Sheets API
- Configure OAuth consent screen
- Get your Client ID

### 2. Add Client ID to Your Project

Create a `.env.local` file in the project root:

```bash
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
```

### 3. Use the Integration

1. Start the development server: `npm run dev`
2. Open the app at `http://localhost:3000`
3. Click **"Authorize Google Sheets"**
4. Sign in with your Google account
5. Paste your Tiller Google Sheets URL
6. Click **"Load Sheets"**
7. Select your **Transactions** and **Categories** sheets
8. Click **"Load Data from Sheets"**

## Features

✅ **One-click authorization** - Simple OAuth2 flow using Google Identity Services
✅ **Auto-detection** - Automatically finds and selects Transactions and Categories sheets
✅ **Secure** - Read-only access, tokens stay in your browser
✅ **Flexible** - Works alongside CSV upload option
✅ **Real-time** - Always pulls the latest data from your sheet

## How It Works

The integration uses:
- **Google Sheets API v4** - For reading spreadsheet data
- **Google Identity Services (GIS)** - For OAuth2 authentication
- **Client-side only** - No server required, runs entirely in your browser

### Data Flow

```
Your Tiller Sheet → Google Sheets API → Browser → VizFlow Visualization
```

## Expected Sheet Format

### Transactions Sheet
Required columns:
- `Date` - Transaction date
- `Category` - Category name
- `Amount` - Transaction amount (negative for expenses)

Optional columns:
- `Description` - Transaction description
- `Account` - Account name

### Categories Sheet
Required columns:
- `Category` - Category name (must match transactions)
- `Group` - Group name for aggregation
- `Type` - Either "Income" or "Expense"

Optional columns:
- `Hide from Reports` - "true" to exclude from visualization

## Troubleshooting

### "Google Client ID not configured"
- Make sure you created `.env.local` in the project root
- Verify the variable name is exactly `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
- Restart the dev server after adding the variable

### "Authorization error"
- Complete the authorization popup without closing it
- Make sure your Gmail is added as a "Test user" in Google Cloud Console

### "Failed to load sheets"
- Check that the Google Sheet is accessible to your account
- Verify you've granted read permissions during authorization

See [GOOGLE_SHEETS_SETUP.md](./GOOGLE_SHEETS_SETUP.md) for detailed troubleshooting.

## Privacy & Security

- **Read-only access** - The app can only read your sheets, never modify them
- **Browser-only** - OAuth tokens are stored locally in your browser
- **No server** - Your data never goes through any third-party server
- **Revocable** - You can revoke access anytime in your Google account settings

## Alternative: CSV Upload

Don't want to set up Google Cloud? You can still use the CSV upload option:
1. Export your Tiller sheets as CSV files
2. Upload them using the "Upload CSV Files" section

Both methods work identically once the data is loaded!
