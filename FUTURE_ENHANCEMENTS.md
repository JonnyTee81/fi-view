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

## Notes

- All enhancements should maintain clean, maintainable code
- Consider user feedback and usage analytics to reprioritize features
- Ensure all new features work well on both desktop and mobile devices
- Keep security and privacy as top priorities
- Test thoroughly before deploying to production
