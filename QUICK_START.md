# Quick Start Guide

Quick reference for resuming development on VizFlow.

## Current State (January 2026)

✅ **Completed**:
- Cash Flow dashboard with Sankey diagrams
- Portfolio dashboard with comprehensive visualizations
- Google Sheets OAuth integration
- User authentication and data persistence
- Sample data for both dashboards
- Responsive design with dark theme
- Global date range selector
- Footer, error handling, accessibility improvements

🚧 **In Progress**: None

📋 **Next Priorities**: See [FUTURE_ENHANCEMENTS.md](FUTURE_ENHANCEMENTS.md)

## Development Setup

### Start Development Server
```bash
npm run dev
# Open http://localhost:3000
```

### Build & Test
```bash
npm run build    # Production build
npm start        # Test production build locally
npm run lint     # Check code quality
```

### Environment Check
```bash
# Verify .env.local has:
# NEXT_PUBLIC_SUPABASE_URL
# NEXT_PUBLIC_SUPABASE_ANON_KEY
# SUPABASE_SERVICE_ROLE_KEY
```

## Key Features

### Cash Flow Dashboard (`/cash-flow`)
- Sankey diagram: income → expense groups → categories
- Google Sheets integration for Transactions & Categories tabs
- Date range filtering (current month, last month, last 3 months, custom)
- Sample data demo mode

### Portfolio Dashboard (`/portfolio`)
- 4 summary cards: Value, ROI, Contributions, Employer Match
- Portfolio Performance area chart (growth + contributions)
- Asset Allocation pie chart (with account filtering)
- Portfolio Balance line chart (cumulative or per-account)
- Contribution Progress bars (2026 IRS limits)
- Account Performance table (sortable)
- Sample data: 5 accounts, 2 years history

## File Structure Highlights

```
app/
├── cash-flow/page.tsx          # Cash Flow dashboard
├── portfolio/page.tsx          # Portfolio dashboard
├── components/
│   ├── Portfolio/              # All portfolio components
│   ├── Visualization/          # Sankey diagram
│   └── Controls/               # Shared controls
├── contexts/
│   ├── DateRangeContext.tsx    # Global date range state
│   ├── DataContext.tsx         # Transaction/category data
│   └── AuthContext.tsx         # Authentication
lib/
├── types/portfolio.ts          # Portfolio TypeScript types
├── dataProcessing/
│   └── portfolioSampleData.ts  # Sample portfolio data
└── utils/
    └── portfolioCalculations.ts # Portfolio metrics & calculations
```

## Common Tasks

### Add a New Dashboard Page
1. Create page: `app/new-dashboard/page.tsx`
2. Add to navigation: Update `navItems` in `app/cash-flow/page.tsx` and `app/portfolio/page.tsx`
3. Style consistently: Use existing components and Tailwind classes

### Modify Portfolio Charts
- **Summary Cards**: `app/components/Portfolio/PortfolioSummaryCards.tsx`
- **Performance Chart**: `app/components/Portfolio/GrowthVsContributionsChart.tsx`
- **Asset Allocation**: `app/components/Portfolio/AssetAllocationChart.tsx`
- **Balance Chart**: `app/components/Portfolio/PortfolioLineChart.tsx`
- **Progress Bars**: `app/components/Portfolio/ContributionProgressBars.tsx`
- **Table**: `app/components/Portfolio/AccountPerformanceTable.tsx`

### Update Sample Data
- **Cash Flow**: `lib/dataProcessing/sampleData.ts`
- **Portfolio**: `lib/dataProcessing/portfolioSampleData.ts`

### Add Portfolio Calculations
Edit `lib/utils/portfolioCalculations.ts` and update types in `lib/types/portfolio.ts`

## Integration Points

### Google Sheets Required Tabs

**For Cash Flow**:
- Transactions (Date, Description, Category, Amount, Account)
- Categories (Category, Group, Type, Hide from Reports)

**For Portfolio** (see [PORTFOLIO_GUIDE.md](PORTFOLIO_GUIDE.md)):
- Accounts (Account, Class Override, Group, Hide, Type)
- Balance History (Date, Account, Balance)
- Transactions (with "Contribution" and "Contribution Match" categories)
- Asset Allocation (Account, Asset Class, Percentage)

### Global State Management
- **Date Range**: `useDateRange()` hook from `DateRangeContext`
- **Auth**: `useAuth()` hook from `AuthContext`
- **Data**: `useData()` hook from `DataContext`

## Design System

### Colors (Tailwind)
- **Primary**: Teal (`teal-400`, `teal-500`)
- **Secondary**: Purple (`purple-400`, `purple-500`)
- **Accent**: Cyan (`cyan-400`, `cyan-500`)
- **Backgrounds**: Slate (`slate-900`, `slate-950`)
- **Text**: Slate (`slate-300`, `slate-400`)
- **Borders**: Slate (`slate-700`, `slate-800`)

### Component Patterns
- Cards: `bg-slate-900/50 border border-slate-800/50 rounded-lg p-6`
- Gradients: `bg-gradient-to-br from-{color}-500/20 to-{color}-500/20`
- Hover: `hover:border-slate-700/50 transition-colors`
- Icons: `w-5 h-5` (standard), `w-4 h-4` (small)

## Testing Checklist

Before pushing changes:
- [ ] `npm run build` succeeds
- [ ] Both dashboards load with sample data
- [ ] Date range selector works across dashboards
- [ ] Mobile responsive (check at 375px, 768px, 1024px)
- [ ] Navigation works (sidebar + mobile menu)
- [ ] No console errors
- [ ] TypeScript compiles without errors

## Deployment

### Vercel
```bash
vercel --prod
```

Make sure environment variables are set in Vercel dashboard:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

## Documentation

- **README.md**: Main project documentation
- **PORTFOLIO_GUIDE.md**: Portfolio dashboard setup and data structure
- **FUTURE_ENHANCEMENTS.md**: Feature roadmap and planned improvements
- **GOOGLE_SHEETS_SETUP.md**: OAuth configuration for Google Sheets
- **DEPLOYMENT.md**: Production deployment instructions

## Recent Changes (January 2026)

### Portfolio Dashboard Updates
- Changed "Portfolio Growth" to "Portfolio Value" in summary cards
- Made summary cards more vibrant with gradient backgrounds
- Reorganized layout: Performance + Asset Allocation as main charts
- Updated chart title to "Portfolio Performance"

### Sample Data
- 5 accounts with 2 years of balance history
- Mixed daily/weekly/monthly balance entries
- Realistic contribution amounts with employer match
- Asset allocation across multiple asset classes

### Global Features
- Date range selector persists to localStorage
- Shared across all dashboards via React Context
- Error handling with retry logic
- Accessibility improvements (ARIA labels, keyboard nav)
- Performance optimizations (console.log removal, source maps disabled)

## Quick Tips

- Use `npm run dev` with fast refresh for quick iterations
- Check browser console for errors during development
- Use React DevTools to inspect component state
- Test with sample data before integrating Google Sheets
- Keep components small and focused (follow existing patterns)
- Update types in `lib/types/` when adding new data structures

## Get Help

- **Issues**: Check existing components for patterns
- **Sample Code**: Review `portfolioSampleData.ts` for data structure examples
- **Charts**: Recharts docs at https://recharts.org
- **Next.js**: App Router docs at https://nextjs.org/docs
- **Tailwind**: Utility reference at https://tailwindcss.com/docs

---

**Last Updated**: January 2026
**Status**: MVP Complete
**Version**: 1.0.0
