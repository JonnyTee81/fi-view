# Future Enhancements

This document tracks planned enhancements and features for VizFlow for Tiller.

## Recently Completed ✅

### Authentication & User Management (December 2024)
- ✅ **Supabase Authentication**: Google OAuth integration with session management
- ✅ **User Account Page**: Profile viewing, Google Sheets URL management, cache statistics
- ✅ **Data Persistence**: User settings and cached data stored in PostgreSQL
- ✅ **Privacy Controls**: Data retention policies (forever, 90 days, 30 days, manual only)
- ✅ **Account Deletion**: Complete data removal on request
- ✅ **Smart Authentication Flow**: Returning users auto-redirected to dashboard
- ✅ **Privacy Policy Page**: Comprehensive privacy documentation
- ✅ **Protected Routes**: Middleware-based route protection

### Google Sheets Integration (December 2024 - January 2025)
- ✅ **Direct Google Sheets Connection**: OAuth-based read access to Tiller spreadsheets
- ✅ **Auto-Load for Returning Users**: Saved Google Sheets URL auto-populates
- ✅ **Manual Refresh**: Sync button to pull latest data from Google Sheets
- ✅ **Auto-Refresh for Stale Data**: Automatically refreshes data in background if 14+ days old
- ✅ **Smart Configure Page UI**: Different UI for new vs returning users

### Bug Fixes (December 2024)
- ✅ **Date Range Precision**: Fixed spending calculation discrepancies between date presets
- ✅ **Database Schema**: Added missing columns for Google Sheets URL and retention policy

---

## Quick Wins (High Priority)

These are small improvements that can be completed quickly:

### Remove Debug Logging ✅ COMPLETED
- **Status**: ✅ Complete (December 2024)
- **Description**: Removed all console.log debug statements from production code
- **Files Cleaned**:
  - `lib/dataProcessing/sankeyTransform.ts`
  - `app/cash-flow/page.tsx`
  - `app/contexts/DataContext.tsx`
  - `lib/googleSheets/client.ts`

### Toast Notification System ✅ COMPLETED
- **Status**: ✅ Complete (December 2024)
- **Description**: Replaced browser alerts with elegant toast notifications using Sonner
- **Implementation Details**:
  - Installed `sonner` library with dark theme matching app design
  - Added Toaster component to root layout
  - Replaced all alert() calls with toast.success() and toast.error()
  - Toast notifications added for:
    - Successful data load from Google Sheets
    - Settings saved successfully
    - Cache cleared successfully
    - Retention policy updated
    - All error messages
  - Positioned top-right with custom dark theme styling

### Improve Loading States ✅ COMPLETED
- **Status**: ✅ Complete (December 2024)
- **Description**: Added skeleton loaders and better loading indicators throughout the app
- **Implementation Details**:
  - Created reusable Skeleton component with shimmer animation
  - Added SkeletonCard and SkeletonSankey components
  - Cash Flow page shows skeleton loaders while data is loading
  - Account page shows skeleton while fetching user settings
  - Replaced generic "Loading..." text with visual skeleton screens
  - Smooth loading states improve perceived performance
  - All loading states match dark theme design

---

## Comparison & Analytics

### Auto-Refresh for Stale Data ✅ COMPLETED
- **Status**: ✅ Complete (January 2025)
- **Description**: Automatically refresh data from Google Sheets when returning user's data is 14+ days old
- **Implementation Details**:
  - ✅ Added `isDataStale()` method to DataContext (checks if last sync ≥ 14 days old)
  - ✅ Added `refreshInBackground()` method to DataContext (refreshes without loading state)
  - ✅ Created `RefreshBanner` component showing "Refreshing..." message
  - ✅ Auto-refresh triggers on Cash Flow page load if data is stale
  - ✅ Shows cached data immediately while refreshing in background
  - ✅ Toast notification on success or error
  - ✅ On error: keeps cached data visible, shows error toast
  - ✅ 14-day threshold is hardcoded (can be made configurable later)
- **User Experience**:
  - User sees cached data immediately (no waiting)
  - Small banner shows refresh is happening
  - Success/error notification when done
  - If refresh fails, cached data remains usable

### Period-over-Period Comparison ✅ COMPLETED
- **Status**: ✅ Complete (January 2025)
- **Description**: Add comparison values and percentages to show if Income, Spending, and Net Savings have gone up or down compared to the previous period
- **Implementation Details**:
  - ✅ Created `periodComparison.ts` utility to calculate previous period metrics
  - ✅ Added previous period income/spending props to FlowSummary component
  - ✅ Display percentage change with up/down arrows and color coding
  - ✅ Shows trending indicators on all four summary cards
  - ✅ Previous period calculated dynamically based on current date range selection

### Background Sparklines for Summary Cards
- **Description**: Add subtle background sparkline charts to Summary Cards showing trend over the last 6-12 periods
- **Implementation Notes**:
  - Add lightweight sparkline component (could use recharts or custom SVG)
  - Display 6-12 data points showing historical trend behind the gradient background
  - Make sparklines subtle/semi-transparent to not distract from primary metric
  - Use white/light color at low opacity to work with existing gradients
  - Store historical period data for sparkline rendering
  - Consider adding tooltip on sparkline hover showing historical values
- **Priority**: Medium
- **Estimated Effort**: Medium
- **Files to Modify**:
  - `app/components/Visualization/FlowSummary.tsx` - Add sparkline rendering
  - `lib/utils/periodComparison.ts` - Extend to calculate multiple historical periods
  - May need to cache historical aggregated data for performance

## User Interface Enhancements

### Global Date Range Picker
- **Description**: Create a global date range selector that can be applied to any dashboard view as new views are created
- **Implementation Notes**:
  - Extract date range state into a global context accessible by all dashboard pages
  - Create a shared DateRangeSelector component with consistent styling
  - Persist selected date range in URL query params or local storage
  - Allow each dashboard view to subscribe to global date range changes
  - Add "Reset to Default" option
  - Consider adding quick preset buttons (Last 7 days, Last 30 days, YTD, etc.)
- **Priority**: High
- **Estimated Effort**: Low-Medium
- **Files to Create/Modify**:
  - Create `contexts/DateRangeContext.tsx` for global date range state
  - Modify `app/components/Controls/DateRangeSelector.tsx` to use global context
  - Update all dashboard pages to consume global date range

### User Profile Improvements
- **Description**: Expand user profile capabilities with editable fields and preferences
- **Implementation Notes**:
  - Add ability to edit display name, timezone, currency preference
  - Add profile photo upload/update functionality
  - Add notification preferences (email, in-app)
  - Add default dashboard preference (which page loads on login)
  - Add custom date format preference
  - Persist all preferences to `user_settings` table
  - Add validation for all editable fields
- **Priority**: Medium
- **Estimated Effort**: Medium
- **Files to Modify**:
  - `app/account/page.tsx` - Add edit functionality for profile fields
  - `supabase/migrations/` - Add new columns to user_settings table
  - `app/contexts/AuthContext.tsx` - Potentially add user preferences to context

### Global Footer with Privacy Link ✅ COMPLETED
- **Status**: ✅ Complete (January 2025)
- **Description**: Add a consistent footer to all pages with privacy link and other important links
- **Implementation Details**:
  - ✅ Created shared `Footer.tsx` component with responsive design
  - ✅ Includes Privacy Policy link, Support email, Built with Claude Code attribution
  - ✅ Added copyright notice and version number (v1.0.0)
  - ✅ Footer is responsive (stacks vertically on mobile)
  - ✅ Uses subtle dark theme styling consistent with app design
  - ✅ Added to all pages: homepage, configure, account, cash-flow, privacy, onboarding

### Dark Mode / Light Mode Toggle
- **Description**: Allow users to switch between dark and light color themes
- **Implementation Notes**:
  - Create a theme context with CSS variables for both themes
  - Add toggle button in header or sidebar
  - Persist theme preference in localStorage
  - Update all components to use theme-aware CSS variables
  - Ensure Sankey diagram and charts work well in both modes
- **Priority**: Medium
- **Estimated Effort**: Medium

### Print-Friendly View
- **Description**: Add a "Print-Friendly" button that generates an optimized view for printing or PDF export
- **Implementation Notes**:
  - Create a print stylesheet with appropriate sizing and spacing
  - Hide interactive elements (sidebar, toggle buttons) in print view
  - Ensure charts and diagrams scale appropriately for paper
  - Add option to include/exclude specific sections
  - Consider adding a "Download as PDF" option using a library like jsPDF
- **Priority**: Medium
- **Estimated Effort**: Medium

## Data & Categorization

### Unassigned Transactions Management
- **Status**: Partially implemented (warning callout exists)
- **Next Steps**:
  - Add ability to categorize unassigned transactions directly within the app
  - Create a dedicated "Unassigned Transactions" view with categorization interface
  - Add bulk categorization actions
  - Sync categorization back to Google Sheets via API
- **Priority**: Medium
- **Estimated Effort**: High

### Interactive Node Selection
- **Status**: Partially implemented (scroll-to-diagram on category click)
- **Next Steps**:
  - Programmatically select and highlight the corresponding node when a category callout is clicked
  - Add visual indication of selected node state
  - Sync selection state between multiple visualizations
- **Priority**: Low
- **Estimated Effort**: Low

## Data Integration

### Google Sheets API Integration ✅ COMPLETED
- **Status**: ✅ Complete (December 2024)
- **Description**: Directly fetch data from Tiller Google Sheets instead of requiring CSV upload
- **Implemented Features**:
  - ✅ OAuth2 authentication via Supabase Auth with provider tokens
  - ✅ Auto-load saved Google Sheets URL for returning users
  - ✅ Manual refresh button to sync latest data
  - ✅ Cache data in Supabase PostgreSQL for offline access
  - ✅ Full integration with existing data flow
- **Potential Future Enhancements**:
  - Add support for custom column mapping (for non-Tiller sheets)
  - Auto-refresh on a schedule (daily, weekly)
  - Multi-sheet support (multiple Tiller accounts)

## Visualization Enhancements

### Additional Chart Types
- **Description**: Add complementary visualizations beyond Sankey diagrams
- **Options**:
  - Trend charts showing spending over time
  - Budget vs. actual comparison charts
  - Category distribution pie charts
  - Income source breakdown
- **Priority**: Medium
- **Estimated Effort**: Medium-High

### Export Capabilities
- **Description**: Allow users to export visualizations and data
- **Options**:
  - Export Sankey diagram as PNG/SVG
  - Export filtered transaction data as CSV
  - Generate PDF reports with charts and summaries
- **Priority**: Medium
- **Estimated Effort**: Medium

## Performance

### Data Caching ✅ COMPLETED
- **Status**: ✅ Complete (December 2024)
- **Description**: Server-side caching in Supabase PostgreSQL for faster loading
- **Implemented Features**:
  - ✅ Cached transactions and categories in database
  - ✅ User-configurable retention policies
  - ✅ Auto-load cached data for returning users
- **Potential Future Enhancements**:
  - Client-side caching with service workers for true offline access
  - Cache processed Sankey data (not just raw transactions)
  - Implement incremental data updates (only sync new transactions)

### Query Optimization
- **Status**: Not started
- **Description**: Optimize database queries and data processing for large datasets
- **Implementation Notes**:
  - Add database indexes for common query patterns
  - Implement pagination for transaction lists
  - Lazy load Sankey data only when needed
  - Use React.memo and useMemo more aggressively
- **Priority**: Medium
- **Estimated Effort**: Medium

---

## Implementation Roadmap

### Phase 1: Quick Wins ✅ COMPLETED
1. ✅ Remove debug logging
2. ✅ Add toast notification system
3. ✅ Improve loading states

### Phase 2: Analytics & Insights (1-2 weeks)
1. Period-over-period comparison
2. Additional chart types (trends, budget vs actual)
3. Interactive drill-down into transaction details

### Phase 3: UX Enhancements (1 week)
1. Dark/light mode toggle
2. Print-friendly view and PDF export
3. Complete interactive node selection implementation

### Phase 4: Advanced Features (2-3 weeks)
1. Unassigned transactions management with in-app categorization
2. Export capabilities (PNG, CSV, PDF)
3. Custom column mapping for non-Tiller sheets

### Phase 5: Performance & Scale (1 week)
1. Query optimization for large datasets
2. Client-side caching with service workers
3. Incremental data updates

---

## Implementation Priority

### Immediate (This Week)
- ✅ **DONE**: Authentication, user management, Google Sheets integration, privacy controls
- ✅ **DONE**: Quick wins (debug logging, toast notifications, loading states)

### High Priority (Next 2 Weeks)
- Period-over-Period Comparison

### Medium Priority (Next Month)
- Dark Mode / Light Mode Toggle
- Print-Friendly View
- Additional Chart Types
- Export Capabilities

### Low Priority (Future)
- Interactive Node Selection (complete implementation)
- Unassigned Transactions Management
- Query Optimization
- Multi-sheet support

---

## Testing & Quality Assurance

### Create Test Flows for New and Returning Users
- **Description**: Establish comprehensive test flows to ensure smooth user experience for both new users and returning users
- **Implementation Notes**:
  - **New User Flow Testing**:
    - Sign up with Google OAuth → Should redirect to onboarding
    - Complete onboarding by connecting Google Sheets → Should save settings and redirect to cash-flow
    - Skip onboarding → Should redirect to cash-flow with empty state
    - Load sample data → Should populate dashboard with demo data
    - Test error handling (invalid Google Sheets URL, permission denied, etc.)
  - **Returning User Flow Testing**:
    - Sign in with Google → Should auto-load saved Google Sheets settings
    - Dashboard loads with cached data → Should display last synced data immediately
    - Auto-refresh for stale data (14+ days) → Should refresh in background
    - Manual refresh → Should sync latest data from Google Sheets
    - Account page → Should display correct user info and settings
  - **Edge Cases to Test**:
    - User revokes Google Sheets access mid-session
    - Network errors during data fetch
    - Large datasets (10,000+ transactions)
    - Missing or corrupted cached data
    - Multiple browser tabs/devices simultaneously
- **Testing Tools**:
  - Manual QA testing checklist
  - Automated E2E tests with Playwright or Cypress
  - Unit tests for critical data processing functions
- **Priority**: High
- **Estimated Effort**: Medium
- **Files to Create**:
  - `tests/e2e/new-user-flow.spec.ts` - E2E tests for new user journey
  - `tests/e2e/returning-user-flow.spec.ts` - E2E tests for returning user journey
  - `tests/unit/dataProcessing.test.ts` - Unit tests for data transformation
  - `docs/QA_CHECKLIST.md` - Manual testing checklist

### Create Test Flows for Fetching and Caching Google Sheets Data
- **Description**: Comprehensive testing for the Google Sheets integration and caching mechanisms
- **Implementation Notes**:
  - **Google Sheets Fetching Tests**:
    - OAuth token acquisition and refresh
    - Listing available sheets in a spreadsheet
    - Fetching data from Transactions sheet
    - Fetching data from Categories sheet
    - Parsing raw sheet data into app format
    - Handling malformed data (missing columns, incorrect types)
    - Rate limiting and quota management
    - Large spreadsheets (100,000+ rows)
  - **Caching Tests**:
    - Save transactions and categories to database
    - Load cached data on subsequent sessions
    - Cache invalidation on manual refresh
    - Retention policy enforcement (30 days, 90 days, forever, manual)
    - Cache corruption recovery
    - Concurrent cache updates from multiple sessions
  - **Sync Logic Tests**:
    - Initial sync (no cache exists)
    - Incremental updates (cache exists, data changed)
    - Full refresh (manual override)
    - Auto-refresh for stale data (14+ days old)
    - Conflict resolution (cache vs. fresh data)
  - **Error Handling Tests**:
    - Network timeouts during fetch
    - Invalid Google Sheets URL
    - Spreadsheet not found (deleted or moved)
    - Permission denied (user revoked access)
    - Database connection failures
    - Retry logic with exponential backoff
- **Testing Tools**:
  - Mock Google Sheets API responses for unit tests
  - Test database for integration tests
  - Network simulation tools for timeout/failure scenarios
- **Priority**: High
- **Estimated Effort**: Medium-High
- **Files to Create**:
  - `tests/integration/google-sheets.test.ts` - Integration tests for Google Sheets API
  - `tests/integration/caching.test.ts` - Integration tests for cache logic
  - `tests/unit/errorHandler.test.ts` - Unit tests for error normalization and retry logic
  - `tests/mocks/googleSheetsApi.ts` - Mock Google Sheets API for testing

### Explore How to Make Application Scalable for More Users
- **Description**: Research and implement scalability improvements to handle growth from hundreds to thousands of users
- **Current Limitations**:
  - Single-region Supabase database (potential latency for global users)
  - No CDN for static assets
  - No connection pooling or query optimization
  - Limited monitoring and observability
  - No auto-scaling infrastructure
- **Areas to Explore**:
  - **Database Scalability**:
    - Connection pooling (Supabase Pooler or pgBouncer)
    - Read replicas for geographically distributed users
    - Partitioning large tables (e.g., transactions by date range)
    - Database indexing optimization for common queries
    - Query performance monitoring and slow query analysis
  - **Application Scalability**:
    - Edge caching with Vercel Edge Network or Cloudflare
    - Static page generation (SSG) for homepage and privacy page
    - Incremental Static Regeneration (ISR) for dashboard pages
    - API route optimization and caching
    - Lazy loading and code splitting for client bundles
  - **Data Processing Scalability**:
    - Move heavy data transformations to server-side API routes
    - Background job processing for large dataset imports
    - Streaming data processing for large Google Sheets
    - Caching processed Sankey data (not just raw transactions)
  - **Monitoring & Observability**:
    - Application Performance Monitoring (APM) with Sentry or DataDog
    - Database query monitoring with Supabase Dashboard
    - Real User Monitoring (RUM) for frontend performance
    - Error tracking and alerting
    - Usage analytics to identify bottlenecks
  - **Infrastructure & DevOps**:
    - Auto-scaling on Vercel (already provided)
    - Database backup and disaster recovery strategy
    - Rate limiting and DDoS protection
    - Multi-region deployment for global users
  - **Cost Optimization**:
    - Supabase pricing tiers (current: Free tier limits)
    - Vercel pricing (current: Hobby tier)
    - Google Sheets API quota management (10,000 reads/day per user)
    - Database storage costs (cached data retention policies)
- **Implementation Priority**:
  1. **Immediate** (Support 100-500 users):
     - Add database indexes for common queries
     - Implement connection pooling
     - Add basic monitoring (Sentry for errors)
     - Optimize data processing (useMemo, React.memo)
  2. **Short-term** (Support 500-2,000 users):
     - Enable Vercel Edge caching
     - Add API route caching
     - Implement query optimization
     - Add usage analytics
  3. **Long-term** (Support 2,000+ users):
     - Multi-region database replicas
     - Background job processing
     - Advanced caching strategies
     - Load testing and capacity planning
- **Priority**: Medium (plan now, implement as needed)
- **Estimated Effort**: High (ongoing effort)
- **Files to Create/Modify**:
  - `docs/SCALABILITY.md` - Scalability strategy and benchmarks
  - `supabase/migrations/add-indexes.sql` - Database index optimizations
  - `lib/utils/monitoring.ts` - Monitoring utilities (if needed)
  - `next.config.js` - Add caching headers and optimizations

---

## Notes

- All enhancements should maintain clean, maintainable code
- Consider user feedback and usage analytics to reprioritize features
- Ensure all new features work well on both desktop and mobile devices
- Keep security and privacy as top priorities
- Test thoroughly before deploying to production
