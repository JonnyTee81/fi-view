# VizFlow for Tiller

A dual-mode application that visualizes Tiller budget data using interactive Sankey diagrams to show cash flow patterns across income sources and expense categories.

**Available as:**
- **Chrome Extension**: Popup extension for quick access
- **Web App**: Deployed on Vercel for browser access

![Dashboard Preview](requirements/sankey-budget.png)

## Features

- **Interactive Sankey Diagrams**: Visualize money flow from income sources through expense categories
- **CSV Data Import**: Paste or upload your Tiller transaction and category data
- **Sample Data**: Try the visualizer with pre-loaded demo data
- **Date Range Filtering**: View data for current month, last 30 days, last 3 months, or custom ranges
- **Dark Theme**: Modern, clean UI optimized for extended viewing
- **Chrome Extension**: Opens in a new tab when viewing Google Sheets

## Installation

### Option 1: Chrome Extension

See [CHROME_EXTENSION_GUIDE.md](CHROME_EXTENSION_GUIDE.md) for detailed installation instructions.

**Quick Start:**
```bash
npm install
npm run build:extension
```

Then load the `extension/` directory in Chrome (`chrome://extensions/` → Load unpacked).

### Option 2: Web App (Vercel)

See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment instructions.

**Quick Start:**
```bash
npm install
npm run build
```

Then deploy to Vercel or run locally with `npm start`.

## Usage

### Using Sample Data

1. Click "Load Sample Data" button to populate the visualizer with demo data
2. Explore the interactive Sankey diagram showing income and expense flows
3. Try different date range filters to see how the visualization updates

### Using Your Tiller Data

1. **Export from Tiller**:
   - Open your Tiller Google Sheet
   - Export your **Transactions** sheet as CSV:
     - Required columns: `Date`, `Category`, `Amount`
     - Optional: `Description`
   - Export your **Categories** sheet as CSV:
     - Required columns: `Category`, `Group`, `Type`
     - Optional: `Hide from Reports`

2. **Import to Visualizer**:
   - Click the extension icon while viewing your Tiller sheet
   - Paste or upload your Transactions CSV
   - Paste or upload your Categories CSV
   - The Sankey diagram will automatically generate

### Date Range Controls

Use the date range selector to filter transactions:
- **Current Month**: Shows current month transactions
- **Last 30 Days**: Rolling 30-day window
- **Last 3 Months**: Last quarter view
- **Custom Range**: Pick specific start and end dates

## Development

### Project Structure

```
fi-view/
├── app/                          # Next.js App Router
│   ├── components/
│   │   ├── DataInput/           # CSV upload/paste components
│   │   ├── Layout/              # Sidebar and header
│   │   ├── Visualization/       # Sankey diagram (D3.js)
│   │   └── Controls/            # Date range selector
│   ├── page.tsx                 # Main dashboard
│   ├── layout.tsx               # Root layout
│   └── globals.css              # Dark theme styles
├── lib/
│   ├── types/                   # TypeScript interfaces
│   ├── dataProcessing/          # CSV parsing, validation, transformation
│   └── utils/                   # Date helpers, formatters
├── hooks/                        # React custom hooks
├── public/
│   ├── manifest.json            # Chrome extension manifest
│   ├── background.js            # Extension service worker
│   └── icons/                   # Extension icons
├── scripts/
│   └── build-extension.js       # Build automation
└── extension/                    # Build output (gitignored)
```

### Tech Stack

- **Framework**: Next.js 16.1.1 (static export mode)
- **UI**: React 19, TypeScript 5, Tailwind CSS 4
- **Visualization**: D3.js + d3-sankey
- **Data Processing**: PapaParse (CSV parsing)
- **Build**: Custom Node.js build script

### Development Commands

```bash
# Install dependencies
npm install

# Run development server (for testing in browser)
npm run dev

# Build for Vercel deployment (server-side rendering)
npm run build

# Build for Chrome extension (static export)
npm run build:extension

# Lint code
npm run lint
```

### Dual-Build System

The project uses an environment-based build system that supports both deployment targets:

- **`npm run build`**: Builds for Vercel with server-side rendering
  - Output: `.next/` directory
  - Uses Next.js dynamic rendering
  - Deploy to Vercel or run with `npm start`

- **`npm run build:extension`**: Builds for Chrome extension with static export
  - Output: `extension/` directory
  - Uses static HTML export (`BUILD_TARGET=extension`)
  - Load in Chrome as unpacked extension

See [next.config.ts](next.config.ts) for implementation details.

### Building for Production

The extension is built using Next.js static export:

```bash
npm run build:extension
```

This command:
1. Runs `next build` to create optimized static files in `/out`
2. Copies the build output to `/extension`
3. Copies `manifest.json`, `background.js`, and icons
4. Creates a ready-to-load Chrome extension

## Architecture

### 3-Level Sankey Hierarchy

The Sankey diagram implements a 3-level flow visualization:

**Income Flow**:
```
Income Sources (Primary Salary, Side Business, etc.)
  → Groups (Employment Income, Business Income, etc.)
```

**Expense Flow**:
```
Expense Groups (Housing, Food, Transportation, etc.)
  → Individual Categories (Rent, Groceries, Gas, etc.)
```

### Color Scheme

- **Income**: Green spectrum (#10b981 family)
- **Expenses by Group**:
  - Taxes: Red (#dc2626)
  - Housing: Orange (#ea580c)
  - Savings: Blue (#3b82f6)
  - Food: Purple (#8b5cf6)
  - Transportation: Indigo (#6366f1)
  - Insurance: Pink (#ec4899)
  - Healthcare: Amber (#f59e0b)
  - Entertainment: Teal (#14b8a6)

### Data Processing Pipeline

1. **CSV Parsing** (PapaParse): Converts CSV strings to typed objects
2. **Validation**: Checks for required columns and valid data types
3. **Filtering**: Applies date range filter to transactions
4. **Transformation**: Aggregates data into Sankey nodes and links
5. **Rendering**: D3.js renders interactive SVG diagram

## Chrome Extension Details

### Manifest V3

The extension uses Manifest V3 with:
- **Permissions**: `tabs` (for creating new tabs)
- **Host Permissions**: `https://docs.google.com/spreadsheets/*` (active only on Google Sheets)
- **Background**: Service worker that opens dashboard on icon click
- **Icons**: 16x16, 48x48, 128x128 PNG icons

### Extension Behavior

- Extension icon is only active when viewing Google Sheets
- Clicking the icon opens the dashboard in a new browser tab
- No data persistence (data cleared when tab closes)
- All processing happens client-side in the browser

## Future Enhancements (Post-MVP)

- **Google Sheets API Integration**: Direct data pull without CSV export
- **Interactive Drill-Down**: Click nodes to view transaction details
- **Data Persistence**: Cache data using chrome.storage.local
- **Additional Visualizations**: Trends, budget vs actual, spending breakdown
- **Export Options**: Save diagrams as PNG/PDF

## Requirements

- Chrome browser (v120+)
- Node.js 20+ (for development)
- Tiller account with Google Sheets (for real data)

## License

This project is for demonstration purposes.

## Credits

Built with Next.js, React, D3.js, and Tailwind CSS.
Designed for Tiller users who want better visual insights into their budget data.
