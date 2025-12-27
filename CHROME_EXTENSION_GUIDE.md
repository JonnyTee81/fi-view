# VizFlow for Tiller - Chrome Extension Guide

This guide will walk you through building, installing, and using VizFlow for Tiller as a Chrome extension.

## Building the Extension

### Prerequisites
- Node.js installed
- Chrome browser
- Your project dependencies installed (`npm install`)

### Build Steps

1. **Build the extension:**
   ```bash
   npm run build:extension
   ```

   This command will:
   - Run Next.js static export build
   - Copy files to the `extension/` directory
   - Rename `_next/` to `next/` (Chrome requirement)
   - Update all asset references
   - Copy manifest.json, background.js, and icons
   - Apply CSP (Content Security Policy) compliance fixes
   - Remove inline scripts for security

2. **Verify the build:**
   - Check that the `extension/` directory exists at the root of your project
   - Verify `extension/index.html` exists
   - Verify `extension/manifest.json` exists

## Installing the Extension in Chrome

### Step 1: Open Chrome Extensions Page

1. Open Google Chrome
2. Navigate to `chrome://extensions/`
3. Or: Click the three dots menu → More Tools → Extensions

### Step 2: Enable Developer Mode

1. Look for the "Developer mode" toggle in the top-right corner
2. Turn it **ON**

### Step 3: Load the Extension

1. Click the **"Load unpacked"** button
2. Navigate to your project directory
3. Select the `extension/` folder
4. Click **"Select Folder"** or **"Open"**

### Step 4: Verify Installation

You should now see "VizFlow for Tiller" in your extensions list with:
- Extension icon
- Name: VizFlow for Tiller
- Version: 1.0.0
- Status: Enabled

### Step 5: Pin the Extension (Optional but Recommended)

1. Click the puzzle piece icon in Chrome's toolbar
2. Find "VizFlow for Tiller"
3. Click the pin icon to keep it visible in your toolbar

## Using the Extension

### Opening the Extension

Click the VizFlow extension icon in your Chrome toolbar. This will open a popup with the full application interface.

### Features Available

1. **Load Sample Data**
   - Click "Load Sample Data" to see the app with demo data
   - Great for testing and understanding the visualizations

2. **Google Sheets Integration**
   - Click "Authorize Google Sheets"
   - Sign in with your Google account
   - Paste your Tiller spreadsheet URL
   - Select your Transactions and Categories sheets
   - Click "Load Data"

3. **Visualizations**
   - **Sankey Diagram**: Interactive flow chart of income and expenses
   - **Category Breakdown**: Spending by category
   - **Income vs Expenses**: Monthly comparison
   - **Unassigned Transactions**: View transactions without categories

### Google Sheets Authorization

#### First Time Setup

1. **Click "Authorize Google Sheets"**
2. **Sign in with Google**
   - You'll see a Google sign-in popup
   - Select your Google account
   - Review permissions (read-only access to Google Sheets)
   - Click "Allow"

3. **Enter Your Spreadsheet URL**
   - Go to your Tiller spreadsheet in Google Sheets
   - Copy the URL from your browser
   - Paste it into the extension

4. **Select Your Sheets**
   - Choose your "Transactions" sheet
   - Choose your "Categories" sheet
   - Click "Load Data"

#### Troubleshooting Authorization

**Error: "redirect_uri_mismatch"**
- This shouldn't happen with the extension, but if it does, verify your Google Cloud Console OAuth settings
- Make sure `chrome-extension://` URLs are allowed (Chrome handles this automatically)

**Error: "Access blocked"**
- Check that you've enabled the Google Sheets API in your Google Cloud Console
- Verify your OAuth consent screen is configured
- Add yourself as a test user if the app is in testing mode

**Error: "Failed to load sheets"**
- Verify your spreadsheet URL is correct
- Make sure your Google account has access to the spreadsheet
- Check that the sheet names match exactly (case-sensitive)

## Updating the Extension

When you make changes to the code:

1. **Rebuild the extension:**
   ```bash
   npm run build:extension
   ```

2. **Reload in Chrome:**
   - Go to `chrome://extensions/`
   - Find "VizFlow for Tiller"
   - Click the refresh icon ↻

   Or:
   - Click "Remove" to uninstall
   - Follow the installation steps again

## Extension Files Structure

```
extension/
├── index.html           # Main popup HTML
├── manifest.json        # Chrome extension configuration
├── background.js        # Background service worker
├── icons/              # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── next/               # Next.js static assets
    ├── static/
    │   ├── chunks/
    │   └── css/
    └── ...
```

## Permissions Explained

The extension requests these permissions in [manifest.json](public/manifest.json):

- **storage**: Save user preferences and cached data
- **host_permissions**:
  - `https://docs.google.com/spreadsheets/*`: Access Google Sheets
  - `https://sheets.googleapis.com/*`: Google Sheets API
  - `https://accounts.google.com/*`: Google OAuth
  - `https://apis.google.com/*`: Google API libraries

## Development Tips

### Testing Changes

1. Make code changes
2. Run `npm run build:extension`
3. Reload the extension in Chrome
4. Click the extension icon to test

### Debugging

1. **Open Developer Tools for Popup:**
   - Right-click the extension icon
   - Select "Inspect popup"
   - Or: Click extension icon, then right-click inside popup and select "Inspect"

2. **View Console Logs:**
   - Open DevTools for the popup
   - Check the Console tab
   - All console.log() messages will appear here

3. **Check Background Script:**
   - Go to `chrome://extensions/`
   - Find "VizFlow for Tiller"
   - Click "Inspect views: background page" (if visible)

### Common Issues

**Extension popup is blank:**
- Check DevTools Console for errors
- Verify the build completed successfully
- Check that all asset paths are correct

**Google Sheets not loading:**
- Verify you're signed in to Google
- Check that the OAuth client ID is configured
- Ensure the spreadsheet URL is correct

**Styles not loading:**
- Verify CSS files are in `extension/next/static/css/`
- Check that the CSP script removed inline styles correctly
- Inspect the HTML to verify stylesheet links

## Distribution (Optional)

If you want to share the extension:

### Option 1: Share the Extension Folder
1. Zip the `extension/` directory
2. Share the zip file
3. Recipients follow the installation steps above

### Option 2: Publish to Chrome Web Store
1. Create a developer account at [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
2. Pay one-time $5 registration fee
3. Zip the `extension/` directory
4. Upload and submit for review
5. Fill in store listing details
6. Wait for review (typically 1-3 days)

## Uninstalling

1. Go to `chrome://extensions/`
2. Find "VizFlow for Tiller"
3. Click **"Remove"**
4. Confirm removal

## Security & Privacy

- All data processing happens locally in your browser
- Google Sheets data is accessed via read-only OAuth
- No data is sent to external servers
- Extension follows Chrome's Content Security Policy
- Inline scripts are removed for security

## Support

For issues or questions:
1. Check the troubleshooting sections in this guide
2. Review the browser console for error messages
3. Verify your Google Cloud OAuth configuration
4. Check that you're using the latest build

## Next Steps

After installing the extension:
1. Try loading sample data first to verify everything works
2. Set up Google Sheets authorization
3. Load your Tiller data
4. Explore the visualizations
5. Customize categories and filters as needed

## Switching Between Web App and Extension

The same codebase supports **both** Vercel deployment and Chrome extension builds:

### Build Commands

- **`npm run build`** - Builds for Vercel deployment (server-side rendering)
  - Output: `.next/` directory
  - Uses dynamic rendering
  - Deploy to Vercel with this build

- **`npm run build:extension`** - Builds for Chrome extension (static export)
  - Output: `extension/` directory
  - Uses static HTML export
  - Load this in Chrome as an unpacked extension

### How It Works

The [next.config.ts](next.config.ts) uses the `BUILD_TARGET` environment variable:

```typescript
const isExtension = process.env.BUILD_TARGET === 'extension';

const nextConfig: NextConfig = {
  ...(isExtension && {
    output: 'export',
    distDir: 'out',
  }),
  images: {
    unoptimized: true,
  },
};
```

This allows you to maintain both versions from a single codebase:
1. Deploy to Vercel using `npm run build` for web access
2. Build extension using `npm run build:extension` for local Chrome use
3. No separate branches needed!
