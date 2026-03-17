# VizFlow

**Transform your Tiller budget data into beautiful, interactive visualizations.**

VizFlow connects directly to your [Tiller](https://www.tillerhq.com) Google Sheet via OAuth and renders your transactions as an interactive Sankey diagram — showing exactly where your money comes from and where it goes, across any date range you choose.

![VizFlow Screenshot](public/screenshot.png)

---

## Features

- **Interactive Sankey Diagrams** — 3-level money flow: income sources → expense groups → individual categories
- **Google Sheets Integration** — One-click OAuth connection to your Tiller spreadsheet, no CSV exports needed
- **Smart Caching** — Data is cached in Supabase so it loads instantly on every sign-in, with auto-refresh after 14 days
- **Date Range Filtering** — Current month, last month, last 3 months, or fully custom date ranges
- **Savings Rate Tracking** — Net income, savings rate, and period-over-period comparisons at a glance
- **Portfolio Dashboard** — Track investment accounts, asset allocation, contributions, and IRS limit progress
- **Demo Mode** — Try the full app with sample data, no account required
- **Privacy First** — Read-only Google Sheets scope; your financial data never leaves your own Supabase instance

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19, TypeScript, Tailwind CSS 4 |
| Auth | Supabase Auth + Google OAuth |
| Database | Supabase PostgreSQL (RLS) |
| Data Source | Google Sheets API v4 |
| Visualization | D3.js / d3-sankey, Recharts |
| Deployment | Vercel |

---

## Getting Started

### Prerequisites

- Node.js 20+
- [Supabase](https://supabase.com) account (free tier works)
- Tiller account with a connected Google Sheet

### Installation

```bash
npm install
cp .env.local.example .env.local
# Fill in your Supabase credentials in .env.local
npm run dev
```

### Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=https://[your-project-ref].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### Database Setup

Run the schema in your Supabase SQL editor:

```bash
# File: supabase/schema.sql
```

This creates `user_settings`, `cached_transactions`, and `cached_categories` tables with Row Level Security policies.

If you're upgrading an existing install, also run:

```sql
ALTER TABLE user_settings
  ADD COLUMN IF NOT EXISTS google_sheet_url TEXT,
  ADD COLUMN IF NOT EXISTS last_sync_time TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS cache_retention_policy TEXT DEFAULT 'forever';
```

### Supabase OAuth Setup

In your Supabase project → **Authentication → Providers → Google**:

1. Enable the Google provider
2. Add your Google OAuth client ID and secret
3. Request the following scopes:
   - `https://www.googleapis.com/auth/spreadsheets.readonly`
   - `https://www.googleapis.com/auth/drive.readonly`
4. Add your domain to the redirect URL allowlist

---

## Usage

1. **Sign in** with Google — OAuth grants read-only access to your Sheets
2. **Paste your Tiller URL** on the Configure page
3. **Select your sheets** — Transactions and Categories are auto-detected
4. **Explore your data** — filter by date range, click categories for breakdowns

On subsequent visits your data loads from cache automatically. Hit the sync button in the header to pull fresh data from Google Sheets at any time.

---

## Project Structure

```
fi-view/
├── app/
│   ├── api/
│   │   ├── cache-data/         # Read/write cached transactions & categories
│   │   └── user-settings/      # User preferences CRUD
│   ├── auth/callback/          # Supabase OAuth callback handler
│   ├── cash-flow/              # Cash Flow dashboard
│   ├── portfolio/              # Portfolio dashboard
│   ├── configure/              # Google Sheets setup
│   ├── account/                # Account management
│   └── contexts/
│       ├── AuthContext.tsx     # Session & sign-in/out
│       └── DataContext.tsx     # Transactions, categories, cache logic
├── lib/
│   ├── googleSheets/
│   │   └── supabaseClient.ts   # Google Sheets API via Supabase provider_token
│   └── supabase/               # Browser & server Supabase clients
└── supabase/
    └── schema.sql              # Database schema & RLS policies
```

---

## Deployment

```bash
vercel --prod
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in your Vercel project environment variables. See [DEPLOYMENT.md](DEPLOYMENT.md) for full instructions.

---

## Security

- OAuth2 through Supabase — no passwords stored
- Read-only Google Sheets scope
- Row Level Security on all database tables — users can only access their own data
- Google provider token kept in session memory only, never written to the database

---

## License

For demonstration purposes.
