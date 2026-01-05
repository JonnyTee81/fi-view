# VizFlow - Financial Visualization Dashboard

A modern web application for visualizing Tiller budget data with interactive Sankey diagrams and portfolio tracking. Built with Next.js, React, and D3.js.

**Status**: MVP Complete with Cash Flow and Portfolio dashboards

![Dashboard Preview](requirements/sankey-budget.png)

## Features

### Cash Flow Dashboard
- **Interactive Sankey Diagrams**: 3-level hierarchy visualizing money flow from income sources through expense groups to individual categories
- **Google Sheets Integration**: Direct OAuth connection to your Tiller spreadsheet
- **Date Range Filtering**: Current month, last month, last 3 months, or custom date ranges
- **Sample Data Demo**: Try the visualizer without signing in
- **Real-time Data Sync**: Manual refresh to pull latest data from Google Sheets

### Portfolio Dashboard ✨ NEW
- **Portfolio Summary Cards**: Value, Rate of Return, Total Contributions, Employer Match
- **Portfolio Performance Chart**: Line chart showing growth and contributions over time
- **Asset Allocation**: Interactive pie chart with per-account filtering
- **Account Performance Table**: Sortable table with balance, contributions, growth, and ROI metrics
- **Contribution Progress**: Track 2026 IRS limits for 401k, IRA, and HSA
- **Portfolio Balance Chart**: Cumulative and per-account balance views
- **Sample Data**: 2 years of portfolio data across 5 accounts (401k, IRA, HSA, Brokerage)

### User Management
- **Google OAuth Authentication**: Secure sign-in with your Google account
- **Data Persistence**: Your Google Sheets connection and preferences are saved
- **User Account Page**: View profile, manage Google Sheets URL, configure data retention
- **Privacy Controls**: Choose data retention policy (forever, 90 days, 30 days, or manual only)
- **Account Deletion**: Permanently delete your account and all cached data

## Quick Start

### Prerequisites

- Node.js 20+
- Supabase account ([supabase.com](https://supabase.com))
- Google Cloud Project with OAuth credentials

### Installation

```bash
# Install dependencies
npm install

# Set up environment variables (see below)
cp .env.example .env.local

# Run development server
npm run dev

# Build for production
npm run build
```

### Environment Variables

Create `.env.local` in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=https://[project-id].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[anon-key]
SUPABASE_SERVICE_ROLE_KEY=[service-role-key]
```

### Database Setup

Run the SQL schema in your Supabase project (located in `/supabase/schema.sql`):

```sql
-- Creates:
-- - user_settings table
-- - cached_transactions table
-- - cached_categories table
-- - Row Level Security (RLS) policies
```

See [GOOGLE_SHEETS_SETUP.md](GOOGLE_SHEETS_SETUP.md) for Google OAuth setup instructions.

## Usage

### Cash Flow Dashboard

1. **Sign In**: Use Google OAuth to authenticate
2. **Connect Google Sheet**: Paste your Tiller Google Sheets URL
3. **Grant Access**: OAuth permission for read-only access to your spreadsheet
4. **View Dashboard**: Interactive Sankey diagram displays your cash flow
5. **Filter by Date**: Use date range selector to view different time periods

### Portfolio Dashboard

1. **Navigate to Portfolio**: Click "Portfolio" in the sidebar
2. **View Summary Cards**: See portfolio value, ROI, contributions, and employer match
3. **Explore Performance**: Interactive chart showing growth vs contributions
4. **Check Asset Allocation**: Pie chart with per-account filtering
5. **Track Contributions**: Progress bars for 2026 IRS limits

### Demo Mode

- Click "Load Sample Data" on any dashboard to explore with demo data
- No sign-in required for demo mode
- Try all features with realistic sample data

## Project Structure

```
fi-view/
├── app/
│   ├── components/
│   │   ├── DataInput/              # Google Sheets connector
│   │   ├── Layout/                 # Sidebar, header, user menu
│   │   ├── Visualization/          # Sankey diagram (D3.js)
│   │   ├── Portfolio/              # Portfolio dashboard components
│   │   └── Controls/               # Date range selector, filters
│   ├── contexts/
│   │   ├── AuthContext.tsx         # Authentication state
│   │   ├── DataContext.tsx         # Transaction/category data
│   │   └── DateRangeContext.tsx    # Global date range state
│   ├── api/
│   │   ├── user-settings/          # User preferences CRUD
│   │   └── cache-data/             # Data caching endpoints
│   ├── cash-flow/                  # Cash Flow dashboard page
│   ├── portfolio/                  # Portfolio dashboard page
│   ├── account/                    # User account management
│   └── configure/                  # Google Sheets setup
├── lib/
│   ├── types/                      # TypeScript interfaces
│   │   ├── dateRange.ts
│   │   └── portfolio.ts
│   ├── dataProcessing/             # Data transformation
│   │   ├── sampleData.ts           # Cash flow sample data
│   │   └── portfolioSampleData.ts  # Portfolio sample data
│   ├── utils/
│   │   ├── portfolioCalculations.ts # Portfolio metrics
│   │   └── dateHelpers.ts
│   ├── supabase/                   # Supabase clients
│   └── googleSheets/               # Google Sheets API
└── supabase/
    └── schema.sql                  # Database schema
```

## Tech Stack

- **Framework**: Next.js 16.1.1 (App Router, Turbopack)
- **UI**: React 19, TypeScript 5, Tailwind CSS 4
- **Authentication**: Supabase Auth with Google OAuth
- **Database**: Supabase PostgreSQL with Row Level Security
- **Data Integration**: Google Sheets API v4 (OAuth read-only)
- **Visualization**:
  - D3.js + d3-sankey (Cash Flow)
  - Recharts (Portfolio charts)
- **Deployment**: Vercel

## Development

### Key Commands

```bash
# Development
npm run dev          # Start dev server on localhost:3000

# Building
npm run build        # Production build
npm start            # Start production server

# Code Quality
npm run lint         # ESLint
npm run type-check   # TypeScript validation
```

### Architecture Highlights

**Authentication Flow**:
1. Google OAuth via Supabase Auth
2. Session token stored for Google Sheets API access
3. User settings loaded from Supabase PostgreSQL
4. Data fetched from Google Sheets and cached locally

**Cash Flow 3-Level Sankey**:
- **Level 0**: Income sources
- **Level 1**: Expense groups
- **Level 2**: Individual categories
- **Savings**: Appears at Level 0 (deficit) or Level 2 (surplus)

**Portfolio Data Flow**:
1. Balance History: Daily/weekly/monthly account snapshots
2. Contributions: User contributions + employer match
3. Asset Allocation: Manual per-account asset class breakdown
4. Calculations: Growth, ROI, contribution progress

**Global Date Range**:
- Shared across all dashboards via React Context
- Persisted to localStorage
- Presets: Current month, last month, last 3 months, custom

## Portfolio Dashboard Components

### Summary Cards
- **Portfolio Value**: Total portfolio value with ROI
- **Rate of Return**: Overall performance percentage
- **Total Contributions**: User investment total
- **Employer Match**: Free money total

All cards feature vibrant gradient backgrounds and hover effects.

### Charts & Visualizations
1. **Portfolio Performance**: Area chart with growth and contributions
2. **Asset Allocation**: Pie chart with account filtering
3. **Portfolio Balance**: Line chart (cumulative/per-account views)
4. **Contribution Progress**: 2026 IRS limit tracking (401k: $23,500, IRA: $7,000, HSA: $4,300)
5. **Account Performance Table**: Sortable with all key metrics

### Sample Data
- 5 accounts: 401k (Bob), 401k (Mary), Traditional IRA (Mary), HSA, Brokerage
- 2 years of balance history (mixed daily/weekly/monthly)
- Realistic contributions with employer match
- Asset allocation across US Stocks, International Stocks, Bonds, Cash

## Security

- **OAuth2 with Google**: No password storage
- **Row Level Security (RLS)**: Database-level data isolation
- **HTTPS Enforced**: All traffic encrypted
- **Environment Variables**: Secure API key management
- **Read-Only Google Sheets**: Limited OAuth scope

## Data Privacy

- **Data Collected**: Google account info, Google Sheets URL, cached transactions, preferences
- **Data NOT Collected**: Passwords, bank credentials, tokens (session-only)
- **User Control**: Configurable retention policies, instant account deletion
- **No Third-Party Sharing**: Data never sold or shared

See [/privacy](https://your-domain.com/privacy) for full privacy policy.

## Future Enhancements

See [FUTURE_ENHANCEMENTS.md](FUTURE_ENHANCEMENTS.md) for complete roadmap including:
- Period-over-period comparison
- Budget vs actual tracking
- Additional chart types
- Dark/light mode toggle
- PDF export
- Multi-sheet support
- Tax-loss harvesting tracker
- Retirement projection calculator

## Deployment

### Vercel (Recommended)

```bash
# Deploy to production
vercel --prod

# Add environment variables in Vercel dashboard
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions.

## Documentation

- [Google Sheets Setup](GOOGLE_SHEETS_SETUP.md) - OAuth configuration guide
- [Future Enhancements](FUTURE_ENHANCEMENTS.md) - Feature roadmap
- [Deployment Guide](DEPLOYMENT.md) - Production deployment steps

## Requirements

- Modern browser (Chrome, Firefox, Safari, Edge - latest versions)
- Node.js 20+ (development only)
- Tiller account with Google Sheets (Transactions and Categories sheets)
- Google account for authentication
- Supabase account (free tier sufficient)

## License

This project is for demonstration purposes.

## Credits

Built with Next.js, React, D3.js, Recharts, and Tailwind CSS.
Designed for Tiller users who want better visual insights into their financial data.

---

**Last Updated**: January 2026
**Current Version**: 1.0.0 (MVP)
