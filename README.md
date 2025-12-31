# VizFlow for Tiller

A web application that visualizes Tiller budget data using interactive Sankey diagrams to show cash flow patterns across income sources and expense categories.

**Deployed at:** [Vercel](https://vercel.com) (or your custom domain)

![Dashboard Preview](requirements/sankey-budget.png)

## Features

### Core Functionality
- **Interactive Sankey Diagrams**: Visualize money flow from income sources through expense categories with 3-level hierarchy
- **Google Sheets Integration**: Direct OAuth connection to your Tiller spreadsheet
- **Sample Data Demo**: Try the visualizer without signing in
- **Date Range Filtering**: View data for current month, last 30 days, last 3 months, or custom ranges
- **Dark Theme**: Modern, clean UI optimized for extended viewing

### User Management
- **Google OAuth Authentication**: Secure sign-in with your Google account
- **Data Persistence**: Your Google Sheets connection and preferences are saved
- **User Account Page**: View profile, manage Google Sheets URL, configure data retention
- **Privacy Controls**: Choose how long cached data is retained (forever, 90 days, 30 days, or manual only)
- **Account Deletion**: Permanently delete your account and all cached data

## Installation & Setup

### Prerequisites

1. **Supabase Project**: Create a free account at [supabase.com](https://supabase.com)
2. **Google Cloud Project**: Set up OAuth credentials for Google Sheets API
3. **Node.js**: Version 20+ required

### Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=https://[project-id].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[anon-key]
SUPABASE_SERVICE_ROLE_KEY=[service-role-key]
```

### Database Setup

Run the SQL schema in your Supabase project:

```bash
# Located in: /supabase/schema.sql
# Run via Supabase Dashboard → SQL Editor
```

This creates:
- `user_settings` table (Google Sheets URL, preferences, retention policy)
- `cached_transactions` table (offline access to transaction data)
- `cached_categories` table (offline access to category data)
- Row Level Security (RLS) policies for data isolation

### Local Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### Deployment to Vercel

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions.

**Quick Deploy:**
```bash
vercel --prod
```

Make sure to add environment variables in Vercel dashboard.

## Usage

### First-Time User Flow

1. **Visit Homepage**: See the demo and value proposition
2. **Sign In with Google**: Authenticate using your Google account
3. **Connect Google Sheet**:
   - Paste your Tiller Google Sheets URL
   - Grant read-only access via OAuth
   - App auto-loads your Transactions and Categories sheets
4. **View Dashboard**: Interactive Sankey diagram displays your cash flow

### Returning User Flow

1. **Sign In**: Use Google OAuth to authenticate
2. **Auto-Load Data**: Your saved Google Sheets connection loads automatically
3. **Explore Dashboard**: View up-to-date visualizations
4. **Manual Refresh**: Click sync button to pull latest data from Google Sheets

### Demo Mode (No Sign-In)

1. **Click "View Demo"** on homepage
2. **Explore Sample Data**: Interactive dashboard with pre-loaded demo data
3. **Try Features**: Date filters, spending breakdown, Sankey interactions
4. **Sign In Banner**: Prompts you to connect your own data

### Date Range Controls

Use the date range selector to filter transactions:
- **Current Month**: Shows current month transactions (midnight to end of day)
- **Last 30 Days**: Rolling 30-day window
- **Last 3 Months**: Last quarter view
- **Custom Range**: Pick specific start and end dates

### Account Management

Navigate to **Account** page to:
- View profile information (from Google)
- Edit Google Sheets URL
- View cache statistics (transaction/category counts)
- Configure data retention policy (forever, 90 days, 30 days, manual)
- Clear cached data
- Delete account and all data

## Development

### Project Structure

```
fi-view/
├── app/                          # Next.js App Router
│   ├── components/
│   │   ├── DataInput/           # Google Sheets connector, CSV fallback
│   │   ├── Layout/              # Sidebar, header, user menu
│   │   ├── Visualization/       # Sankey diagram (D3.js)
│   │   └── Controls/            # Date range selector
│   ├── contexts/
│   │   ├── AuthContext.tsx      # Supabase authentication state
│   │   └── DataContext.tsx      # Transaction & category data management
│   ├── api/
│   │   ├── user-settings/       # User preferences CRUD
│   │   ├── cache-data/          # Transaction/category caching
│   │   └── google-sheets/       # Google Sheets data fetching
│   ├── auth/callback/           # OAuth callback handler
│   ├── cash-flow/               # Main dashboard page
│   ├── configure/               # Google Sheets connection setup
│   ├── account/                 # User account management
│   ├── privacy/                 # Privacy policy page
│   ├── page.tsx                 # Homepage
│   ├── layout.tsx               # Root layout with providers
│   └── globals.css              # Dark theme styles
├── lib/
│   ├── types/                   # TypeScript interfaces
│   ├── dataProcessing/          # Transformation, validation
│   ├── utils/                   # Date helpers, formatters
│   ├── supabase/
│   │   ├── client.ts            # Client-side Supabase client
│   │   └── server.ts            # Server-side Supabase client
│   └── googleSheets/
│       └── api.ts               # Google Sheets API wrapper
├── hooks/                        # React custom hooks (useDateRange, useSankeyData)
├── supabase/
│   ├── schema.sql               # Database schema
│   └── migrations/              # Database migrations
├── middleware.ts                 # Route protection
└── public/                       # Static assets
```

### Tech Stack

- **Framework**: Next.js 16.1.1 with App Router
- **UI**: React 19, TypeScript 5, Tailwind CSS 4
- **Authentication**: Supabase Auth with Google OAuth
- **Database**: Supabase PostgreSQL with Row Level Security (RLS)
- **Data Integration**: Google Sheets API v4 (read-only with OAuth)
- **Visualization**: D3.js + d3-sankey
- **Data Processing**: Custom parsers for Google Sheets data
- **Deployment**: Vercel (serverless functions + static assets)

### Development Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server locally
npm start

# Lint code
npm run lint

# Type check
npm run type-check
```

## Architecture

### Authentication & Data Flow

1. **User Signs In**: Google OAuth via Supabase Auth
2. **Session Created**: Provider token stored for Google Sheets API access
3. **User Settings Loaded**: Google Sheets URL retrieved from database
4. **Data Fetched**: Google Sheets API reads Transactions and Categories
5. **Data Cached**: Stored in Supabase PostgreSQL for offline access
6. **Visualization Rendered**: D3.js Sankey diagram displays cash flow

### 3-Level Sankey Hierarchy

**Level 0 (Left)**: Income Sources (Primary Salary, Side Business, etc.)
**Level 1 (Middle)**: Expense Groups (Bills, Investments, Shopping, etc.)
**Level 2 (Right)**: Individual Categories (Gas, Electric, Crypto, etc.)

**Flow Logic**:
- Income sources flow proportionally to all expense groups
- Expense groups aggregate to individual categories
- Savings node appears at Level 0 (deficit) or Level 2 (surplus)

### Database Schema

**user_settings**:
- `user_id` (UUID, foreign key to auth.users)
- `google_sheet_url` (TEXT)
- `google_sheet_id` (TEXT)
- `google_sheet_name` (TEXT)
- `default_date_preset` (TEXT)
- `show_savings` (BOOLEAN)
- `cache_retention_policy` (TEXT: forever, 90days, 30days, manual)

**cached_transactions**:
- `user_id` (UUID, foreign key to auth.users)
- `date` (DATE)
- `description` (TEXT)
- `category` (TEXT)
- `amount` (DECIMAL)
- `account` (TEXT)

**cached_categories**:
- `user_id` (UUID, foreign key to auth.users)
- `category` (TEXT)
- `group_name` (TEXT)
- `type` (TEXT: Income, Expense, Transfer)
- `hide_from_reports` (BOOLEAN)

All tables have Row Level Security (RLS) enabled to ensure users only access their own data.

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

1. **Google Sheets Fetch**: OAuth token used to read Transactions and Categories sheets
2. **Parsing**: Sheet data converted to typed TypeScript objects
3. **Validation**: Checks for required columns and valid data types
4. **Caching**: Data stored in Supabase for offline access (based on retention policy)
5. **Filtering**: Date range filter applied to transactions
6. **Transformation**: Aggregates data into Sankey nodes and links (3-level hierarchy)
7. **Rendering**: D3.js renders interactive SVG diagram

### Security Considerations

- **OAuth2 with Google**: Industry standard authentication, no password storage
- **Row Level Security (RLS)**: Database policies ensure data isolation
- **HTTPS Enforced**: All traffic encrypted (Supabase + Vercel)
- **Environment Variables**: API keys stored securely, never committed to Git
- **Server-Side Session Validation**: Middleware protects routes
- **Read-Only Google Sheets Access**: OAuth scope limited to spreadsheets.readonly

## Privacy & Data Retention

Users have full control over their data:

- **Data Collected**: Google account info (name, email, avatar), Google Sheets URL, cached transaction data, preferences
- **Data NOT Collected**: Passwords, bank credentials, Google Sheets access tokens (session-only)
- **Retention Policies**: Users choose how long cached data is retained (forever, 90 days, 30 days, or manual only)
- **Account Deletion**: Immediately and permanently removes all cached data from database
- **No Third-Party Sharing**: Data is never sold or shared with third parties

See [/privacy](https://your-domain.com/privacy) for full privacy policy.

## Future Enhancements

See [FUTURE_ENHANCEMENTS.md](FUTURE_ENHANCEMENTS.md) for the complete roadmap, including:
- Period-over-period comparison analytics
- Dark/light mode toggle
- Print-friendly view and PDF export
- Additional chart types (trends, budget vs actual)
- Interactive drill-down into transaction details

## Requirements

- **Modern Browser**: Chrome, Firefox, Safari, or Edge (latest versions)
- **Node.js**: Version 20+ (for development only)
- **Tiller Account**: With Google Sheets containing Transactions and Categories sheets
- **Google Account**: For authentication and Google Sheets access
- **Supabase Account**: Free tier sufficient for personal use

## License

This project is for demonstration purposes.

## Credits

Built with Next.js, React, D3.js, and Tailwind CSS.
Designed for Tiller users who want better visual insights into their budget data.
