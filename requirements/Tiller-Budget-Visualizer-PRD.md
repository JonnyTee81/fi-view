# Tiller Budget Visualizer - Product Requirements Document

## Overview
A Chrome extension that visualizes Tiller (https://tiller.com/) budget data from Google Sheets using interactive Sankey diagrams to show cash flow patterns across income sources and expense categories.

## Core Problem
Tiller users need better visual insights into their cash flow patterns. The standard Google Sheets interface doesn't provide intuitive visualizations for understanding how money flows from income sources through various spending categories.

## Target User
Individual Tiller users who want to visualize their personal finance data without leaving their browser workflow.

## MVP Scope

### Primary Features
1. **Chrome Extension Activation**
   - User clicks extension icon while viewing their Tiller Google Sheet
   - Opens new browser tab with dashboard interface
   - Clean, modern UI with Tiller branding/colors

2. **Data Input (MVP)**
   - Manual CSV paste/upload functionality for Transactions and Categories data
   - Simple instructions for users to copy-paste data from their Tiller sheets
   - Data validation to ensure required columns are present

3. **Sankey Diagram Visualization**
   - **Flow Structure**: Income Sources → Category Groups → Individual Categories → Expenses
   - Shows both income (left side) and expense (right side) flows in single diagram
   - Visual hierarchy: Type (Income/Expense) → Group → Category
   - Node sizing based on transaction amounts
   - Color coding by Type and Group for visual clarity
   - Respects "Hide from Reports" flag in Categories sheet

4. **Date Range Controls**
   - Preset options: Current Month, Last 30 Days, Last 3 Months, Custom Range
   - Date picker for custom range selection
   - Automatic recalculation and re-render on date change

### Data Requirements
**Transactions Sheet Columns**: Date, Category, Amount, Type (derived from Categories lookup)
**Categories Sheet Columns**: Category, Group, Type, Hide from Reports

### Technical Constraints
- Chrome extension (Manifest V3)
- Opens in new tab (not popup or side panel)
- Client-side processing only for MVP
- No data persistence between sessions

## Success Criteria
- Extension loads and opens new tab successfully from Tiller Google Sheet
- Users can paste/upload transaction and category data
- Sankey diagram accurately represents cash flow for selected date range
- Date range selector updates visualization in <2 seconds
- Works on latest Chrome version (v120+)

## Fast-Follow Features (Post-MVP)
1. **Google Sheets API Integration** - Direct authentication and data pull from user's Tiller sheet
2. **Interactive Drill-Down** - Click category/group nodes to view:
   - Transaction list table below diagram
   - Pie chart or bar chart of subcategory breakdown
3. **Data Caching** - Store recent data locally to reduce load times
4. **Additional Visualizations** - Trends over time, budget vs actual, spending breakdowns
5. **Export Options** - Save diagrams as images or PDFs

## Technology Stack (Recommended)
- **Extension**: Chrome Extension (Manifest V3), TypeScript
- **Frontend**: React or Next.js (static export for extension compatibility)
- **Visualization**: D3.js or Recharts for Sankey diagrams
- **Data Processing**: TypeScript/JavaScript (client-side)
- **Styling**: Tailwind CSS
- **Build**: Vite or Next.js with extension adapter

## Out of Scope (MVP)
- Multi-user support
- Cloud data storage
- Mobile app version
- Real-time data sync
- Budget planning/forecasting features
- Tiller account integration beyond Google Sheets

---
*Version 1.0 | December 2025*
