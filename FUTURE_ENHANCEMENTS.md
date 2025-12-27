# Future Enhancements

This document tracks planned enhancements and features for VizFlow for Tiller.

## Comparison & Analytics

### Period-over-Period Comparison
- **Description**: Add comparison values and percentages to show if Income, Spending, and Net Savings have gone up or down compared to the previous period
- **Implementation Notes**:
  - Add a toggle or automatic detection for comparison period (e.g., previous month, same month last year)
  - Display delta values with up/down arrows and color coding (green for positive, red for negative)
  - Show percentage change alongside absolute dollar amounts
  - Add comparison context to FlowSummary component
- **Priority**: High
- **Estimated Effort**: Medium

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

### Google Sheets API Integration ✅ IMPLEMENTED
- **Status**: ✅ Complete
- **Description**: Directly fetch data from Tiller Google Sheets instead of requiring CSV upload
- **Implemented Features**:
  - ✅ OAuth2 authentication using Google Identity Services
  - ✅ Sheet selection UI with auto-detection
  - ✅ Auto-detect common Tiller sheet names
  - ✅ Full integration with existing data flow
- **Future Enhancements**:
  - Add refresh button to sync latest data without re-authorization
  - Cache data locally for offline access
  - Add support for custom column mapping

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

### Data Caching
- **Description**: Implement client-side caching to improve performance with large datasets
- **Implementation Notes**:
  - Cache processed Sankey data
  - Use service workers for offline access
  - Implement incremental data updates
- **Priority**: Low
- **Estimated Effort**: Medium

---

## Implementation Priority

1. **High Priority**
   - Period-over-Period Comparison
   - Google Sheets API Integration

2. **Medium Priority**
   - Dark Mode / Light Mode Toggle
   - Print-Friendly View
   - Unassigned Transactions Management
   - Additional Chart Types
   - Export Capabilities

3. **Low Priority**
   - Interactive Node Selection (complete implementation)
   - Data Caching

---

## Notes

- All enhancements should maintain backward compatibility with CSV upload workflow
- Consider user feedback and usage analytics to reprioritize features
- Ensure all new features work well on both desktop and mobile devices
