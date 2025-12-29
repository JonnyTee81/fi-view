# Product Requirements Document (PRD)
# VizFlow for Tiller - Budget Visualization Application

**Version:** 2.0
**Date:** December 28, 2025
**Status:** Production (Dual Deployment)
**Author:** Product Team

---

## Executive Summary

VizFlow for Tiller is a dual-mode financial visualization application that transforms Tiller budget data into interactive Sankey diagrams, providing users with clear visual insights into their cash flow patterns. The application is available as both a Chrome extension for quick access and a web application deployed on Vercel for browser-based access.

**Key Differentiators:**
- Interactive 3-level Sankey diagram showing income sources, expense groups, and individual categories
- Direct Google Sheets API integration (no CSV export required)
- Dual deployment modes (Chrome extension + web app) from single codebase
- Real-time date range filtering with instant visualization updates
- Modern dark theme optimized for extended viewing

---

## Table of Contents

1. [Product Overview](#product-overview)
2. [Target Audience](#target-audience)
3. [Core Features](#core-features)
4. [Technical Architecture](#technical-architecture)
5. [User Experience](#user-experience)
6. [Data Flow](#data-flow)
7. [Deployment Modes](#deployment-modes)
8. [Feature Specifications](#feature-specifications)
9. [Visual Design](#visual-design)
10. [Performance Requirements](#performance-requirements)
11. [Security & Privacy](#security--privacy)
12. [Future Enhancements](#future-enhancements)
13. [Success Metrics](#success-metrics)

---

## 1. Product Overview

### 1.1 Problem Statement

Tiller users manage their budget data in Google Sheets but lack effective visual tools to understand their cash flow patterns. Traditional spreadsheet views make it difficult to:
- Visualize the flow of money from income sources through various expense categories
- Identify spending patterns and trends at a glance
- Quickly analyze data across different time periods
- Share financial insights with family members or financial advisors

### 1.2 Solution

VizFlow for Tiller provides an interactive Sankey diagram-based visualization that:
- Shows money flow in an intuitive, visual format
- Connects directly to Tiller Google Sheets via OAuth2 (no CSV export needed)
- Enables instant filtering by date ranges
- Highlights unassigned transactions for better categorization
- Works as both a Chrome extension and web application

### 1.3 Product Goals

**Primary Goals:**
1. Simplify budget visualization for Tiller users
2. Reduce friction in accessing budget insights (direct Google Sheets integration)
3. Provide actionable insights through interactive visualizations
4. Maintain flexibility with dual deployment modes

**Success Criteria:**
- Users can visualize their budget data within 60 seconds of opening the app
- 90%+ of users successfully connect to their Tiller spreadsheet on first attempt
- Users identify spending patterns they couldn't see in spreadsheet view

---

## 2. Target Audience

### 2.1 Primary Users

**Tiller Power Users**
- Demographics: 25-55 years old, financially conscious individuals
- Characteristics: Already using Tiller for budget tracking, comfortable with Google Sheets
- Pain Points: Want better visual insights, need faster way to analyze spending
- Goals: Understand cash flow, identify savings opportunities, track financial progress

### 2.2 Secondary Users

**Financial Planners & Advisors**
- Use Case: Reviewing client budgets, presenting financial summaries
- Needs: Print-friendly views, export capabilities, professional visualizations

**Couples Managing Joint Finances**
- Use Case: Reviewing budget together, making spending decisions
- Needs: Easy-to-understand visuals, comparative analysis over time

### 2.3 User Personas

**Persona 1: Sarah - The Optimizer**
- Age: 32, Software Engineer
- Goal: Maximize savings rate, track FI/RE progress
- Frequency: Checks budget weekly
- Key Feature: Savings rate calculation, period comparison

**Persona 2: James - The Big Picture Thinker**
- Age: 45, Small Business Owner
- Goal: Understand overall cash flow, identify cost-cutting opportunities
- Frequency: Monthly budget reviews
- Key Feature: High-level category view, interactive Sankey

---

## 3. Core Features

### 3.1 Data Input & Integration

#### 3.1.1 Google Sheets API Integration (Primary Method)
- **OAuth2 Authentication**: Secure, read-only access to user's Google Sheets
- **Sheet Auto-Detection**: Automatically identifies "Transactions" and "Categories" sheets
- **Sheet Selection UI**: Dropdown selector for custom sheet names
- **Real-Time Data Fetching**: Direct API calls, no CSV export required
- **Column Mapping**: Validates required columns (Date, Category, Amount for transactions)

#### 3.1.2 CSV Upload (Fallback Method)
- **Drag & Drop Interface**: Upload Transactions.csv and Categories.csv files
- **Paste Support**: Copy/paste CSV data directly from spreadsheet
- **Column Validation**: Ensures required columns are present
- **Error Handling**: Clear error messages for malformed data

#### 3.1.3 Sample Data
- **One-Click Demo**: Load pre-populated sample data to explore features
- **Realistic Data**: Sample includes 90 days of transactions across 12+ categories
- **Use Case**: Onboarding, testing, demonstrations

### 3.2 Date Range Filtering

#### 3.2.1 Preset Ranges
- **Current Month**: First day to last day of current month
- **Last 30 Days**: Rolling 30-day window from today
- **Last 3 Months**: Rolling 90-day window from today
- **Custom Range**: User-selected start and end dates

#### 3.2.2 Interactive Date Picker
- Calendar-based date selection
- Validation prevents invalid date ranges
- Instant visualization update on change

### 3.3 Visualization Components

#### 3.3.1 Cash Flow Summary Cards
Four key metrics displayed prominently:

1. **Total Income**
   - Color: Green (#10b981)
   - Excludes transfers and savings
   - Formatted with 2 decimal places

2. **Total Spending**
   - Color: Red (#ef4444)
   - Sum of all expense categories
   - Excludes savings and transfers

3. **Net Savings**
   - Color: Green (positive) / Red (negative)
   - Calculation: Income - Spending
   - Formatted with 2 decimal places

4. **Savings Rate**
   - Color: Green (positive) / Red (negative)
   - Calculation: (Net Savings / Income) × 100
   - Displayed as percentage with 1 decimal place

#### 3.3.2 Category Spending Callouts
- **Grid Layout**: Responsive grid (2-3-5 columns based on screen size)
- **Click Interaction**: Clicking a category scrolls to and highlights it in Sankey
- **Sorting**: Categories sorted by spending amount (highest to lowest)
- **Color Coding**: Each category has unique color matching Sankey diagram
- **Expand/Collapse**: Toggle to show/hide full category list
- **Exclusions**: Savings category excluded from spending view

#### 3.3.3 Interactive Sankey Diagram
The centerpiece visualization showing 3-level cash flow:

**Level 0: Income Sources**
- Individual income items (Salary, Freelance, Investments, etc.)
- Green color spectrum
- Left side of diagram

**Level 1: Category Groups**
- Expense groups (Housing, Food, Transportation, etc.)
- Unique colors per group
- Middle of diagram

**Level 2: Individual Categories**
- Detailed categories within groups (Rent, Groceries, Gas, etc.)
- Inherits group color with slight variation
- Right side of diagram

**Interactive Features:**
- **Hover Tooltips**: Show dollar amounts on label hover
- **Click for Details**: Clicking a node shows pie chart breakdown
- **Pie Chart View**: Displays transaction composition for selected node
- **Link Highlighting**: Hovering over links shows connection paths
- **Savings Toggle**: Show/hide savings flow in diagram

#### 3.3.4 Unassigned Transactions Alert
- **Warning Badge**: Red alert button showing count of unassigned transactions
- **Modal View**: Clicking opens detailed list of unassigned items
- **Quick Review**: Shows date, description, and amount for each transaction
- **Visibility**: Only appears when unassigned transactions exist in date range

### 3.4 User Interface Components

#### 3.4.1 Header
- **Application Title**: "VizFlow for Tiller"
- **Load Sample Data Button**: Quick access to demo data
- **Alert Area**: Dynamic space for unassigned transaction warnings
- **Sticky Positioning**: Remains visible while scrolling

#### 3.4.2 Sidebar (Web App Only)
- **Navigation Menu**: Future placeholder for multi-page navigation
- **Logo/Branding**: Application identity
- **Collapsed State**: Can be minimized for more screen space

#### 3.4.3 Responsive Layout
- **Mobile First**: Optimized for screens as small as 375px
- **Tablet Support**: Grid layouts adjust for medium screens
- **Desktop**: Full-width Sankey with multi-column category grids
- **Extension Popup**: Constrained width for extension popup window

---

## 4. Technical Architecture

### 4.1 Technology Stack

#### 4.1.1 Frontend Framework
- **Next.js 16.1.1**: React framework with App Router
- **React 19.2.3**: UI component library
- **TypeScript 5**: Type-safe development

#### 4.1.2 Styling
- **Tailwind CSS 4**: Utility-first CSS framework
- **CSS Variables**: Theme customization and dark mode
- **Inline Styles**: Dynamic colors for visualizations

#### 4.1.3 Visualization
- **D3.js 7.9.0**: SVG rendering and data manipulation
- **d3-sankey 0.12.3**: Sankey diagram layout algorithm

#### 4.1.4 Data Processing
- **PapaParse 5.5.3**: CSV parsing for file uploads
- **Google Sheets API**: Direct spreadsheet data access
- **Custom Parsers**: Transaction and category data normalization

#### 4.1.5 Google Integration
- **Google Identity Services (GIS)**: OAuth2 authentication
- **Google API Client**: Sheets API access
- **googleapis 169.0.0**: Node.js Google API library (dev only)

### 4.2 Project Structure

```
fi-view/
├── app/                              # Next.js App Router
│   ├── components/
│   │   ├── DataInput/
│   │   │   ├── CSVUploader.tsx      # CSV file upload interface
│   │   │   └── GoogleSheetsConnector.tsx  # OAuth & sheet selection
│   │   ├── Layout/
│   │   │   ├── Sidebar.tsx          # Navigation sidebar
│   │   │   └── Header.tsx           # Top header with actions
│   │   ├── Visualization/
│   │   │   ├── SankeyDiagram.tsx    # D3.js Sankey chart
│   │   │   ├── FlowSummary.tsx      # Summary metrics cards
│   │   │   ├── CategoryCallouts.tsx # Category spending grid
│   │   │   └── UnassignedTransactions.tsx  # Warning alert
│   │   └── Controls/
│   │       └── DateRangeSelector.tsx # Date filter controls
│   ├── page.tsx                      # Main dashboard page
│   ├── layout.tsx                    # Root layout wrapper
│   └── globals.css                   # Global styles & theme
├── lib/
│   ├── types/
│   │   ├── transactions.ts           # Transaction interface
│   │   ├── categories.ts             # Category interface
│   │   └── sankey.ts                 # Sankey data structure
│   ├── dataProcessing/
│   │   ├── csvParser.ts              # CSV parsing logic
│   │   ├── dataTransformer.ts        # Raw → Sankey transformation
│   │   ├── sampleData.ts             # Demo data generator
│   │   └── validation.ts             # Data validation rules
│   ├── googleSheets/
│   │   ├── client.ts                 # Google Sheets API client
│   │   └── config.ts                 # API configuration
│   └── utils/
│       ├── dateHelpers.ts            # Date manipulation utilities
│       └── formatters.ts             # Number/currency formatters
├── hooks/
│   ├── useCSVParser.tsx              # CSV upload state management
│   ├── useDateRange.tsx              # Date range state
│   └── useSankeyData.tsx             # Sankey data computation
├── public/
│   ├── manifest.json                 # Chrome extension manifest
│   ├── background.js                 # Extension service worker
│   └── icons/                        # Extension icons (16, 48, 128px)
├── scripts/
│   ├── build-extension.js            # Extension build automation
│   └── fix-extension-for-csp.js      # CSP compliance processor
├── extension/                         # Build output (gitignored)
├── next.config.ts                     # Next.js configuration
├── package.json                       # Dependencies & scripts
└── tsconfig.json                      # TypeScript configuration
```

### 4.3 Data Models

#### 4.3.1 Transaction Type
```typescript
interface Transaction {
  date: Date;
  category: string;
  amount: number;
  description?: string;
  account?: string;
}
```

#### 4.3.2 Category Type
```typescript
interface Category {
  category: string;      // Individual category name
  group: string;          // Parent group name
  type: 'Income' | 'Expense';
  hideFromReports: boolean;
}
```

#### 4.3.3 Sankey Data Structure
```typescript
interface SankeyNode {
  id: string;
  name: string;
  value: number;
  level: 0 | 1 | 2;      // 0=Income, 1=Group, 2=Category
  type: 'Income' | 'Expense';
  color?: string;
}

interface SankeyLink {
  source: string;         // Node ID
  target: string;         // Node ID
  value: number;          // Flow amount
}

interface SankeyData {
  nodes: SankeyNode[];
  links: SankeyLink[];
}
```

### 4.4 Dual-Build System

The application uses environment-based configuration to support both deployment modes from a single codebase:

#### 4.4.1 Next.js Configuration
```typescript
// next.config.ts
const isExtension = process.env.BUILD_TARGET === 'extension';

const nextConfig: NextConfig = {
  ...(isExtension && {
    output: 'export',      // Static HTML export for extension
    distDir: 'out',
  }),
  images: {
    unoptimized: true,     // No image optimization needed
  },
};
```

#### 4.4.2 Build Scripts
```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",  // For Vercel (SSR)
    "build:extension": "BUILD_TARGET=extension next build && node scripts/build-extension.js",
    "start": "next start"
  }
}
```

#### 4.4.3 Extension Build Process
The `build-extension.js` script:
1. Copies Next.js output from `/out` to `/extension`
2. Renames `_next/` to `next/` (Chrome requirement)
3. Updates all asset references in HTML files
4. Copies `manifest.json`, `background.js`, and icons
5. Applies CSP compliance fixes (removes inline scripts)
6. Generates CSP-compliant HTML with external scripts only

---

## 5. User Experience

### 5.1 User Flows

#### 5.1.1 First-Time User Flow (Google Sheets)
1. User opens application (extension popup or web URL)
2. Sees empty state with "Load Your Tiller Data" section
3. Clicks "Authorize Google Sheets" button
4. Google OAuth popup appears
5. User selects Google account and grants read-only Sheets access
6. Returns to app, pastes Tiller spreadsheet URL
7. App detects "Transactions" and "Categories" sheets automatically
8. User clicks "Load Data"
9. Visualizations appear within 2-3 seconds
10. User explores interactive Sankey and category cards

#### 5.1.2 Returning User Flow (Google Sheets)
1. User opens application
2. If token still valid, clicks "Load from Google Sheets" immediately
3. Pastes spreadsheet URL (or uses cached URL)
4. Clicks "Load Data"
5. Visualizations render instantly

#### 5.1.3 Sample Data Flow
1. User opens application
2. Clicks "Load Sample Data" button in header
3. Demo data populates immediately (no authentication needed)
4. User explores features with realistic data
5. Can switch to real data by using Google Sheets or CSV upload

#### 5.1.4 Date Range Adjustment Flow
1. User has data loaded
2. Clicks date range dropdown
3. Selects preset (Current Month, Last 30 Days, etc.) or Custom
4. If Custom, picks start and end dates from calendar
5. Visualizations update instantly without re-fetching data
6. Summary cards recalculate for new date range

#### 5.1.5 Category Drill-Down Flow
1. User views category callouts grid
2. Clicks on specific category (e.g., "Food & Drink")
3. Page scrolls to Sankey diagram
4. Sankey diagram highlights that category's node
5. Pie chart appears showing transaction breakdown within category
6. User can click another category or close detail view

### 5.2 Interaction Patterns

#### 5.2.1 Progressive Disclosure
- **Empty State**: Shows loading options (Google Sheets, CSV, Sample)
- **Loading State**: Displays spinner during data fetch
- **Success State**: Shows full visualizations with data
- **Error State**: Clear error messages with resolution steps

#### 5.2.2 Feedback Mechanisms
- **Hover States**: Visual feedback on interactive elements
- **Loading Indicators**: Spinners during OAuth and data loading
- **Success Messages**: Confirmation when data loads successfully
- **Error Messages**: Specific errors (e.g., "Missing 'Amount' column")
- **Tooltips**: Contextual help on hover

#### 5.2.3 Responsive Behavior
- **Mobile**: Single-column layout, stacked cards, touch-friendly controls
- **Tablet**: Two-column grids, larger Sankey
- **Desktop**: Multi-column grids, full-width Sankey (1200px)
- **Extension Popup**: Fixed width (800px), scrollable content

---

## 6. Data Flow

### 6.1 Google Sheets Integration Flow

```
1. User clicks "Authorize Google Sheets"
   ↓
2. initGoogleAPI() loads Google API scripts
   ↓
3. initTokenClient() configures OAuth client
   ↓
4. authorize() triggers Google sign-in popup
   ↓
5. User grants read-only Sheets permission
   ↓
6. Access token received and stored in gapi.client
   ↓
7. User pastes spreadsheet URL
   ↓
8. extractSpreadsheetId() parses URL for ID
   ↓
9. listSheets(spreadsheetId) fetches all sheet names
   ↓
10. App auto-selects "Transactions" and "Categories" sheets
    ↓
11. fetchSheetData() retrieves data for both sheets
    ↓
12. parseTransactionsFromSheet() converts rows to Transaction[]
    ↓
13. parseCategoriesFromSheet() converts rows to Category[]
    ↓
14. Data passed to React state and visualizations render
```

### 6.2 Data Transformation Pipeline

```
Raw Data (CSV or Sheets)
  ↓
Transaction[] + Category[]
  ↓
[useDateRange hook filters by date]
  ↓
Filtered Transactions
  ↓
[useSankeyData hook processes]
  ↓
Aggregate by category → Calculate totals
  ↓
Map categories to groups → Build hierarchy
  ↓
Create nodes (Level 0, 1, 2)
  ↓
Create links (Income→Group, Group→Category)
  ↓
SankeyData { nodes, links }
  ↓
[D3.js sankey() layout]
  ↓
Positioned nodes with x0, x1, y0, y1 coordinates
  ↓
SVG rendering → Interactive visualization
```

### 6.3 State Management

#### 6.3.1 Global State (React Hooks)
- **transactions**: Transaction[] - All loaded transaction records
- **categories**: Category[] - All category definitions
- **dateRange**: { startDate, endDate } - Current filter range
- **showSavings**: boolean - Toggle for savings display
- **selectedNode**: string | null - Currently selected Sankey node
- **errors**: string[] - Validation and loading errors

#### 6.3.2 Derived State (Computed)
- **filteredTransactions**: Transactions within date range
- **sankeyData**: Computed Sankey nodes and links
- **totalIncome**: Sum of income within date range
- **totalSpending**: Sum of expenses within date range
- **netSavings**: Income - Spending
- **savingsRate**: (Net / Income) × 100

---

## 7. Deployment Modes

### 7.1 Chrome Extension

#### 7.1.1 Manifest Configuration
```json
{
  "manifest_version": 3,
  "name": "VizFlow for Tiller",
  "version": "1.0.0",
  "action": {
    "default_popup": "index.html"
  },
  "permissions": ["storage"],
  "host_permissions": [
    "https://docs.google.com/spreadsheets/*",
    "https://sheets.googleapis.com/*",
    "https://accounts.google.com/*",
    "https://apis.google.com/*"
  ],
  "content_security_policy": {
    "extension_pages": "script-src 'self' https://apis.google.com https://accounts.google.com; object-src 'self'"
  }
}
```

#### 7.1.2 Installation
- User downloads `extension/` directory
- Opens `chrome://extensions/`
- Enables Developer Mode
- Clicks "Load unpacked"
- Selects `extension/` folder
- Extension icon appears in toolbar

#### 7.1.3 Usage
- Click extension icon in Chrome toolbar
- Popup window opens (800px width, scrollable)
- Full application interface available
- OAuth flows work within popup context

### 7.2 Web Application (Vercel)

#### 7.2.1 Deployment Configuration
- **Platform**: Vercel
- **Framework**: Next.js (auto-detected)
- **Build Command**: `npm run build`
- **Output Directory**: `.next/`
- **Node Version**: 20.x

#### 7.2.2 Environment Variables
```
NEXT_PUBLIC_GOOGLE_CLIENT_ID=<OAuth Client ID>
```
- Configured in Vercel dashboard
- Applied to Production, Preview, Development environments
- `NEXT_PUBLIC_` prefix exposes to client-side code

#### 7.2.3 Google Cloud OAuth Setup
- Authorized JavaScript origins: `https://your-app.vercel.app`
- Authorized redirect URIs: `https://your-app.vercel.app`
- OAuth consent screen configured with app details
- Test users added (or published for public access)

#### 7.2.4 Continuous Deployment
- Push to `main` branch triggers production deployment
- Pull requests create preview deployments
- Automatic builds on every commit
- Rollback available via Vercel dashboard

### 7.3 Comparison: Extension vs. Web App

| Feature | Chrome Extension | Web App |
|---------|-----------------|---------|
| Access | Click extension icon | Navigate to URL |
| Window | Popup (800px fixed) | Full browser tab |
| Installation | Manual unpacked load | None (URL access) |
| Updates | Manual rebuild & reload | Auto-deploy on push |
| Offline | Limited (cached data) | None (requires network) |
| Sharing | Send extension folder | Send URL link |
| Build Mode | Static export | Server-side rendering |
| Google OAuth | Works in popup | Standard web flow |

---

## 8. Feature Specifications

### 8.1 Google Sheets Integration

#### 8.1.1 OAuth Flow
- **Authentication**: Google Identity Services (GIS) OAuth2
- **Scope**: `https://www.googleapis.com/auth/spreadsheets.readonly`
- **Token Management**: Stored in gapi.client, expires after 1 hour
- **Refresh**: User must re-authorize after token expiration
- **Security**: Read-only access, no write permissions

#### 8.1.2 Sheet Detection
- **Auto-Detection**: Looks for sheets named "Transactions" and "Categories"
- **Case-Insensitive**: Matches "transactions", "TRANSACTIONS", etc.
- **Fallback**: Manual selection via dropdown if auto-detection fails
- **Validation**: Verifies required columns exist before loading

#### 8.1.3 Column Mapping

**Transactions Sheet:**
- **Required**: Date, Category, Amount
- **Optional**: Description, Account
- **Column Names**: Configured in `TILLER_COLUMNS.TRANSACTIONS`
- **Data Types**: Date (string/Date), Category (string), Amount (number)

**Categories Sheet:**
- **Required**: Category, Group, Type
- **Optional**: Hide from Reports
- **Column Names**: Configured in `TILLER_COLUMNS.CATEGORIES`
- **Data Types**: All strings except Type ('Income' | 'Expense')

#### 8.1.4 Error Handling
- **Missing Columns**: "Missing required columns. Found: [list]"
- **Invalid Spreadsheet ID**: "Failed to load sheets: [error]"
- **Auth Errors**: "redirect_uri_mismatch" or "Access blocked" with resolution steps
- **Network Errors**: Generic "Failed to fetch" with retry prompt

### 8.2 Sankey Diagram Specifications

#### 8.2.1 Layout Algorithm
- **Algorithm**: D3 Sankey (d3-sankey)
- **Node Padding**: 10px vertical spacing
- **Node Width**: 15px
- **Link Curvature**: 0.5 (default Sankey curve)
- **Alignment**: Left-aligned income, right-aligned expenses

#### 8.2.2 Node Hierarchy

**Level 0 (Income Sources):**
- Position: Left side of diagram
- Source: Individual transactions with type='Income'
- Aggregation: Sum by category name
- Color: Green spectrum (#10b981 to #34d399)

**Level 1 (Category Groups):**
- Position: Middle of diagram
- Source: Category.group field
- Links: Receives from Level 0 (Income) or sends to Level 2 (Expenses)
- Color: Unique per group (predefined palette)

**Level 2 (Individual Categories):**
- Position: Right side of diagram
- Source: Category.category field
- Links: Receives from Level 1 groups
- Color: Inherits from parent group

#### 8.2.3 Color Palette

**Income**: Green spectrum
- Primary: #10b981 (Emerald)
- Lighter: #34d399

**Expense Groups**: Predefined colors
- Bills: #6366f1 (Indigo)
- Investments: #3b82f6 (Blue)
- Shopping: #ec4899 (Pink)
- Food & Drink: #8b5cf6 (Purple)
- Entertainment: #14b8a6 (Teal)
- Transportation: #f59e0b (Amber)
- Housing: #ea580c (Orange)
- Taxes: #dc2626 (Red)
- Healthcare: #84cc16 (Lime)
- Utilities: #06b6d4 (Cyan)
- Insurance: #a855f7 (Violet)
- Miscellaneous: #f43f5e (Rose)

**Fallback**: Additional groups use extended palette

#### 8.2.4 Interactive Features

**Hover Behavior:**
- Node labels: Underline, color change to green
- Tooltip: Shows dollar amount with 2 decimal places
- Cursor: Pointer on interactive elements

**Click Behavior:**
- Clicking node: Shows pie chart breakdown in side panel
- Pie chart: Displays top 10 transactions for that node
- Percentage labels: Only shown if slice > 5%

**Savings Toggle:**
- Checkbox in diagram header
- Shows/hides "Savings" category flows
- Recalculates layout when toggled
- State persists during session

### 8.3 Date Range Filtering

#### 8.3.1 Preset Options

**Current Month:**
- Start: First day of current month (00:00:00)
- End: Last day of current month (23:59:59)
- Updates: Daily at midnight

**Last 30 Days:**
- Start: Today minus 30 days (00:00:00)
- End: Today (23:59:59)
- Updates: Daily (rolling window)

**Last 3 Months:**
- Start: Today minus 90 days (00:00:00)
- End: Today (23:59:59)
- Updates: Daily (rolling window)

**Custom Range:**
- Start: User-selected date (00:00:00)
- End: User-selected date (23:59:59)
- Validation: End date must be >= Start date

#### 8.3.2 Filter Application
- **Client-Side**: Filters cached transaction data (no re-fetch)
- **Performance**: Instant for datasets < 10,000 transactions
- **Comparison**: `transaction.date >= startDate && transaction.date <= endDate`

### 8.4 Unassigned Transaction Handling

#### 8.4.1 Detection Logic
```typescript
// Transaction is unassigned if:
transaction.category === '' ||
transaction.category === null ||
transaction.category === undefined ||
!categories.some(cat => cat.category === transaction.category)
```

#### 8.4.2 Warning Display
- **Trigger**: Count > 0 unassigned transactions in date range
- **Location**: Header alert area
- **Visual**: Red badge button with count
- **Text**: "{count} Unassigned" with warning emoji (⚠️)
- **Click**: Opens modal with transaction list

#### 8.4.3 Modal Content
- **Header**: "Unassigned Transactions"
- **List**: Table with Date, Description, Amount
- **Sorting**: Chronological (newest first)
- **Formatting**: Currency with 2 decimals, locale formatting
- **Action**: Close button (no categorization yet - future feature)

---

## 9. Visual Design

### 9.1 Color System

#### 9.1.1 CSS Variables
```css
:root {
  --background: #020817;        /* Deep navy background */
  --foreground: #e2e8f0;        /* Light gray text */
  --sidebar-bg: #0f1629;        /* Sidebar background */
  --sidebar-hover: #1a2339;     /* Sidebar hover state */
  --card-bg: #1a2339;           /* Card background */
  --border: #2a3654;            /* Border color */
  --accent-blue: #3b82f6;       /* Primary blue accent */
  --accent-green: #10b981;      /* Success/income green */
}
```

#### 9.1.2 Semantic Colors
- **Income**: Green (#10b981)
- **Expense**: Red (#ef4444)
- **Neutral**: White (#ffffff)
- **Muted**: Zinc-400 (#a1a1aa)
- **Error**: Red-300 (#fca5a5) on dark red background (#7f1d1d)
- **Warning**: Amber-300 (#fcd34d) on dark amber background (#78350f)

### 9.2 Typography

#### 9.2.1 Font Families
- **Sans-Serif**: Geist Sans (Next.js default)
- **Monospace**: Geist Mono (for numbers)
- **Fallback**: system-ui, sans-serif

#### 9.2.2 Type Scale
- **H1**: 24px, font-weight: 700 (Page titles)
- **H2**: 20px, font-weight: 600 (Section headers)
- **H3**: 18px, font-weight: 600 (Subsection headers)
- **Body**: 16px, font-weight: 400 (Default text)
- **Small**: 14px, font-weight: 400 (Labels, metadata)
- **Tiny**: 12px, font-weight: 400 (Captions)

#### 9.2.3 Number Formatting
- **Currency**: 2 decimal places, locale formatting ($1,234.56)
- **Percentages**: 1 decimal place (45.3%)
- **Large Numbers**: Comma separators ($123,456.78)

### 9.3 Spacing System

- **xs**: 4px (0.25rem)
- **sm**: 8px (0.5rem)
- **md**: 16px (1rem)
- **lg**: 24px (1.5rem)
- **xl**: 32px (2rem)
- **2xl**: 48px (3rem)

### 9.4 Component Styles

#### 9.4.1 Cards
```css
.card {
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 0.75rem;  /* 12px */
  padding: 1.5rem;         /* 24px */
}
```

#### 9.4.2 Buttons
**Primary (Load Sample Data):**
- Background: var(--accent-blue) #3b82f6
- Text: White
- Padding: 10px 16px
- Border-radius: 8px
- Hover: Brightness 110%

**Secondary (Authorize Google):**
- Background: var(--accent-green) #10b981
- Text: White
- Padding: 10px 16px
- Border-radius: 8px
- Hover: Brightness 110%

**Warning (Unassigned):**
- Background: #7f1d1d (dark red)
- Border: 1px solid #991b1b
- Text: White
- Padding: 8px 16px
- Height: 40px

#### 9.4.3 Inputs
- **Text Input**: Background #1a2339, border #2a3654, 8px border-radius
- **Select Dropdown**: Same as text input, with chevron icon
- **Date Picker**: Calendar widget with blue accent for selected dates
- **Checkbox**: Blue accent color, 4px border-radius

### 9.5 Responsive Breakpoints

- **Mobile**: < 768px (1 column layouts)
- **Tablet**: 768px - 1024px (2 column layouts)
- **Desktop**: > 1024px (3-5 column layouts)
- **Extension**: Fixed 800px width

---

## 10. Performance Requirements

### 10.1 Load Time Targets

- **Initial Page Load**: < 2 seconds (web app)
- **Extension Popup Open**: < 500ms
- **Google Sheets Data Fetch**: < 3 seconds for 5,000 transactions
- **Visualization Render**: < 1 second after data load
- **Date Range Filter**: < 100ms (instant feel)

### 10.2 Data Volume Support

- **Transactions**: Up to 10,000 records without performance degradation
- **Categories**: Up to 200 unique categories
- **Sheet Size**: Google Sheets up to 50 MB
- **CSV Upload**: Files up to 10 MB

### 10.3 Optimization Strategies

#### 10.3.1 Data Processing
- **Memoization**: useSankeyData hook memoizes computed Sankey data
- **Filtering**: Client-side filtering avoids re-fetching
- **Lazy Rendering**: Pie charts only render when node clicked

#### 10.3.2 Rendering
- **SVG Optimization**: D3 uses virtual DOM for efficient updates
- **Conditional Rendering**: Empty states, loading states, error states
- **Debouncing**: Date picker changes debounced by 200ms

#### 10.3.3 Caching
- **Google API**: Browser caches API responses (handled by gapi)
- **Static Assets**: Vercel CDN caching for JS/CSS bundles
- **Service Worker**: Extension uses service worker for background tasks

---

## 11. Security & Privacy

### 11.1 Data Privacy

#### 11.1.1 Data Storage
- **Client-Side Only**: All processing happens in browser
- **No Backend**: No data sent to external servers (except Google Sheets API)
- **No Persistence**: Data cleared when tab/popup closes
- **Future**: Optional chrome.storage.local for session persistence

#### 11.1.2 Google Sheets Access
- **Read-Only**: OAuth scope limited to `spreadsheets.readonly`
- **User-Initiated**: All data fetches triggered by user action
- **Scoped Access**: Only accesses spreadsheets user explicitly provides
- **Token Expiry**: Access tokens expire after 1 hour

### 11.2 Authentication Security

#### 11.2.1 OAuth2 Flow
- **Google Identity Services**: Industry-standard OAuth2 implementation
- **Client-Side Flow**: No server-side token exchange needed
- **Token Storage**: Stored in memory (gapi.client), not localStorage
- **Automatic Cleanup**: Tokens cleared on signOut()

#### 11.2.2 Environment Variables
- **Client ID**: Exposed via `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
- **Safe Exposure**: Client IDs are public identifiers (not secrets)
- **Domain Restriction**: OAuth consent screen limits authorized domains

### 11.3 Content Security Policy (CSP)

#### 11.3.1 Extension CSP
```
script-src 'self' https://apis.google.com https://accounts.google.com;
object-src 'self'
```
- **No Inline Scripts**: All scripts external (CSP compliant)
- **Google APIs**: Whitelisted for OAuth and Sheets API
- **Strict Policy**: Prevents XSS attacks

#### 11.3.2 CSP Build Process
- **Automated**: build-extension.js removes all inline scripts
- **External Scripts**: Moves inline code to separate .js files
- **Hash Generation**: Generates CSP hashes if needed (future)

### 11.4 Dependency Security

- **NPM Audit**: Run `npm audit` before releases
- **Version Pinning**: Exact versions in package-lock.json
- **Trusted Sources**: All dependencies from NPM registry
- **Regular Updates**: Monthly security patch updates

---

## 12. Future Enhancements

### 12.1 Planned Features (Priority Order)

#### 12.1.1 High Priority

**Period-over-Period Comparison**
- Description: Show month-over-month or year-over-year changes
- Implementation: Add comparison toggle in FlowSummary
- Display: Delta values with ↑/↓ arrows, percentage change
- Impact: Helps users track financial progress over time

**Budget vs. Actual**
- Description: Compare actual spending to budget targets
- Implementation: Add "Budget" sheet integration
- Display: Variance bars showing over/under budget
- Impact: Better budget adherence and awareness

#### 12.1.2 Medium Priority

**Transaction Categorization UI**
- Description: Assign categories to unassigned transactions in-app
- Implementation: Editable table in UnassignedTransactions modal
- Sync: Write changes back to Google Sheets via API
- Impact: Reduces friction in budget maintenance

**Export Capabilities**
- Description: Download visualizations and reports
- Options: PNG/SVG export for Sankey, CSV export for filtered data
- Implementation: Use html-to-image or SVG serialization
- Impact: Enables sharing and offline analysis

**Additional Visualizations**
- Description: Trend charts, pie charts, bar charts
- Options: Spending trends over time, category distribution
- Implementation: Add Chart.js or Recharts library
- Impact: Provides complementary insights to Sankey

**Dark/Light Mode Toggle**
- Description: User-selectable theme
- Implementation: Theme context with CSS variable switching
- Persistence: localStorage for theme preference
- Impact: Accessibility and user preference

#### 12.1.3 Low Priority

**Data Caching & Offline Mode**
- Description: Cache data locally for offline access
- Implementation: Service workers + chrome.storage
- Impact: Faster loads, works without internet

**Custom Column Mapping**
- Description: Map non-standard column names to expected fields
- Implementation: Column mapping UI in sheet selector
- Impact: Works with customized Tiller sheets

**Multi-Currency Support**
- Description: Handle transactions in different currencies
- Implementation: Currency conversion API + display preferences
- Impact: International users

### 12.2 Non-Goals (Out of Scope)

- **Multi-User Accounts**: No user authentication/profiles
- **Backend Server**: Remains fully client-side
- **Real-Time Sync**: No automatic sheet polling
- **Mobile Native App**: Web-responsive only, no iOS/Android apps
- **Advanced Analytics**: No predictive modeling or ML features

---

## 13. Success Metrics

### 13.1 User Engagement Metrics

**Primary Metrics:**
- **Active Users**: Daily/weekly/monthly active users
- **Data Load Success Rate**: % of users who successfully load data
- **Session Duration**: Average time spent exploring visualizations
- **Return Rate**: % of users who return within 30 days

**Secondary Metrics:**
- **Feature Adoption**: % using Google Sheets vs. CSV vs. Sample
- **Date Range Usage**: Distribution of preset vs. custom ranges
- **Category Interaction**: Click-through rate on category callouts

### 13.2 Performance Metrics

- **Page Load Time**: 95th percentile < 2 seconds
- **Data Fetch Time**: 95th percentile < 3 seconds
- **Visualization Render**: 95th percentile < 1 second
- **Error Rate**: < 5% of data load attempts

### 13.3 Quality Metrics

- **Auth Success Rate**: > 90% on first attempt
- **Data Validation Pass Rate**: > 95% of properly formatted sheets
- **Browser Compatibility**: 100% on Chrome, Edge, Brave
- **Extension Install Success**: > 95% load successfully

### 13.4 User Satisfaction

- **NPS Score**: Target > 50
- **Feature Satisfaction**: 4+ stars on ease of use
- **Support Tickets**: < 5% of users need help
- **User Feedback**: Qualitative themes from user interviews

---

## Appendix A: Build & Deployment Commands

### Development
```bash
npm install          # Install dependencies
npm run dev          # Run dev server at localhost:3000
npm run lint         # Run ESLint
```

### Production Builds
```bash
# For Vercel web app
npm run build        # Creates .next/ directory

# For Chrome extension
npm run build:extension    # Creates extension/ directory
```

### Deployment
```bash
# Vercel (automatic)
git push origin main       # Triggers Vercel deployment

# Extension (manual)
# 1. Run npm run build:extension
# 2. Open chrome://extensions/
# 3. Load unpacked → select extension/ folder
```

---

## Appendix B: File Inventory

### Key Configuration Files
- `next.config.ts` - Next.js build configuration
- `tailwind.config.ts` - Tailwind CSS configuration
- `tsconfig.json` - TypeScript configuration
- `package.json` - Dependencies and scripts
- `public/manifest.json` - Chrome extension manifest
- `.env.local` - Environment variables (gitignored)

### Documentation Files
- `README.md` - Project overview and quick start
- `DEPLOYMENT.md` - Vercel deployment guide
- `CHROME_EXTENSION_GUIDE.md` - Extension installation guide
- `GOOGLE_SHEETS_SETUP.md` - OAuth configuration guide
- `FUTURE_ENHANCEMENTS.md` - Planned feature roadmap
- `Tiller-Budget-Visualizer-PRD2.md` - This document

---

## Appendix C: API Reference

### Google Sheets API Functions

#### `initGoogleAPI()`
- **Purpose**: Load Google API client library
- **Returns**: Promise<void>
- **Side Effects**: Adds gapi script to document

#### `authorize()`
- **Purpose**: Trigger OAuth2 flow
- **Returns**: Promise<void>
- **Side Effects**: Opens Google sign-in popup

#### `listSheets(spreadsheetId: string)`
- **Purpose**: Fetch all sheet names in spreadsheet
- **Returns**: Promise<{ name: string, sheetId: number }[]>
- **Throws**: Error if spreadsheet not found

#### `fetchSheetData(spreadsheetId: string, sheetName: string, range?: string)`
- **Purpose**: Fetch data from specific sheet
- **Returns**: Promise<any[][]> (2D array of cell values)
- **Throws**: Error if sheet not found or permission denied

#### `parseTransactionsFromSheet(data: any[][])`
- **Purpose**: Convert raw sheet data to Transaction[]
- **Returns**: Transaction[]
- **Validation**: Checks for Date, Category, Amount columns

#### `parseCategoriesFromSheet(data: any[][])`
- **Purpose**: Convert raw sheet data to Category[]
- **Returns**: Category[]
- **Validation**: Checks for Category, Group, Type columns

---

## Document Change Log

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Initial | Team | Initial PRD draft |
| 2.0 | 2025-12-28 | Team | Complete rewrite after production implementation. Added: Google Sheets integration, dual deployment modes, comprehensive technical specs, visual design details |

---

## Approval Signatures

**Product Manager:** ___________________ Date: ___________

**Engineering Lead:** ___________________ Date: ___________

**Design Lead:** ___________________ Date: ___________

---

**End of Document**
