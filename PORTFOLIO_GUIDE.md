# Portfolio Dashboard Guide

This guide covers the Portfolio dashboard implementation, data structure, and how to integrate it with your Tiller Google Sheets.

## Overview

The Portfolio dashboard tracks investment accounts, contributions, growth, and asset allocation. It provides comprehensive insights into your portfolio performance with multiple visualizations and metrics.

## Features

### Summary Cards (Top Row)
1. **Portfolio Value**: Total current value across all accounts
2. **Rate of Return**: Overall performance percentage
3. **Total Contributions**: Sum of all user contributions
4. **Employer Match**: Sum of all employer matching contributions

### Main Visualizations

#### 1. Portfolio Performance Chart (Area Chart)
- **Blue Area**: Cumulative contributions over time
- **Teal Area**: Investment growth (gains/losses)
- Shows how contributions and market performance combine to grow portfolio

#### 2. Asset Allocation Chart (Pie Chart)
- Distribution across asset classes (US Stocks, International Stocks, Bonds, Cash)
- Filter by account using dropdown
- Shows dollar amounts and percentages

#### 3. Portfolio Balance Chart (Line Chart)
- **Cumulative View**: Total portfolio balance over time
- **By Account View**: Individual account balances (toggleable)
- Account filtering for focused analysis

#### 4. Contribution Progress Bars
- Tracks contributions against 2026 IRS limits
  - 401k: $23,500 (standard), $31,000 (50+ catch-up)
  - IRA: $7,000 (standard), $8,000 (50+ catch-up)
  - HSA: $4,300 (individual), $8,550 (family)
- Shows employer match separately
- Color-coded progress indicators

#### 5. Account Performance Table
- Sortable columns: Account, Balance, Contributions, Employer Match, Growth, ROI, Tax Treatment
- Shows detailed metrics for each account

## Data Structure

### Required Tiller Sheets

#### 1. Accounts Tab (Enhanced)
Your existing Accounts tab should include these columns:

| Column | Description | Example |
|--------|-------------|---------|
| Account | Account name | "401k (Bob)" |
| Class Override | Asset or Liability | "Asset" |
| Group | Account grouping | "Portfolio" |
| Hide | Hide from reports | FALSE |
| Type | Account type | "401k", "IRA", "HSA", "Brokerage" |

**Note**: The `Type` column may need to be added. It should contain one of:
- `401k`
- `IRA`
- `HSA`
- `Brokerage`
- `Taxable` (for other taxable accounts)

#### 2. Balance History Tab (New or Enhanced)
This tab tracks account balances over time.

| Column | Description | Example | Required |
|--------|-------------|---------|----------|
| Date | Transaction date | 2024-01-15 | ✅ |
| Time | Time of snapshot | 16:00:00 | Optional |
| Account | Account name | "401k (Bob)" | ✅ |
| Account # | Account number | ****1234 | Optional |
| Balance | Current balance | 125000.00 | ✅ |
| Month | Month identifier | 2024-01 | Auto-generated |
| Week | Week identifier | 2024-W02 | Auto-generated |
| Type | Account type | Investment | Auto-generated |
| Class | Asset class | Asset | Auto-generated |
| Date Added | When record was added | 2024-01-15 | Auto-generated |

**Frequency**: Record balances at whatever frequency works for you:
- **Daily**: Most accurate for tracking growth
- **Weekly**: Good balance of accuracy and maintenance
- **Monthly**: Minimum recommended frequency
- **Mixed**: Can vary by account or time period

**How to Populate**:
1. Manual entry from account statements
2. Import from brokerage CSV exports
3. Use Tiller's transaction imports if available
4. Google Sheets formula to fetch from account provider APIs

#### 3. Transactions Tab (Enhanced)
Your existing Transactions tab should capture contributions.

Required categories:
- **Contribution**: Your contributions to investment accounts
- **Contribution Match**: Employer matching contributions

Example transactions:
```
Date: 2024-01-15
Description: 401k Contribution
Category: Contribution
Amount: -1958.00
Account: 401k (Bob)

Date: 2024-01-15
Description: Employer 401k Match
Category: Contribution Match
Amount: -1958.00
Account: 401k (Bob)
```

**Note**: Contributions are typically negative in Tiller (money leaving checking account).

#### 4. Asset Allocation Tab (NEW)
Create a new tab to track how your portfolio is allocated across asset classes.

| Column | Description | Example |
|--------|-------------|---------|
| Account | Account name (must match Accounts tab) | "401k (Bob)" |
| Asset Class | Type of asset | "US Stocks" |
| Percentage | Allocation percentage | 60 |

**Asset Class Options**:
- `US Stocks`
- `International Stocks`
- `Bonds`
- `Cash`
- `Other`

**Example Asset Allocation Sheet**:
```
Account                  | Asset Class          | Percentage
-------------------------|---------------------|------------
401k (Bob)              | US Stocks           | 60
401k (Bob)              | International Stocks| 30
401k (Bob)              | Bonds               | 10
401k (Mary)             | US Stocks           | 50
401k (Mary)             | International Stocks| 20
401k (Mary)             | Bonds               | 25
401k (Mary)             | Cash                | 5
Traditional IRA (Mary)  | US Stocks           | 35
Traditional IRA (Mary)  | International Stocks| 15
Traditional IRA (Mary)  | Bonds               | 40
Traditional IRA (Mary)  | Cash                | 10
HSA                     | Cash                | 100
Brokerage               | US Stocks           | 55
Brokerage               | International Stocks| 25
Brokerage               | Bonds               | 20
```

**Tips**:
- Percentages per account should sum to 100
- Update quarterly or when rebalancing
- Use your brokerage statements for accurate allocation
- Cash includes money market funds and savings

## Sample Data Structure

The app includes 2 years of sample data for demonstration:

### Sample Accounts
1. **401k (Bob)**: $120k starting balance, aggressive allocation (90% stocks)
2. **401k (Mary)**: $85k starting balance, moderate allocation (70% stocks)
3. **Traditional IRA (Mary)**: $45k starting balance, conservative allocation (50% stocks)
4. **HSA**: $12k starting balance, 100% cash
5. **Brokerage**: $35k starting balance, growth allocation (80% stocks)

### Sample Contributions (Monthly)
- 401k (Bob): $1,958 + $1,958 match (twice per month)
- 401k (Mary): $1,500 + $1,500 match (twice per month)
- Traditional IRA (Mary): $583 (monthly, no match)
- HSA: $358 (monthly, no match)
- Brokerage: $500 (monthly, no match)

### Sample Growth Rates
- 401k accounts: 0.7% per month (~8.7% annual)
- IRA: 0.6% per month (~7.4% annual)
- HSA: 0.4% per month (~4.9% annual - conservative)
- Brokerage: 0.8% per month (~10% annual)

## Integration with Google Sheets

### Step 1: Prepare Your Data

1. **Review Accounts Tab**: Ensure all portfolio accounts are marked with Group = "Portfolio"
2. **Create Balance History Tab**: Set up the schema above
3. **Populate Balance History**: Add historical balances (start with current month, expand backward as needed)
4. **Review Transactions**: Ensure contributions are categorized as "Contribution" or "Contribution Match"
5. **Create Asset Allocation Tab**: Set up and populate with your current allocation

### Step 2: Connect to VizFlow

1. Sign in to VizFlow
2. Navigate to Configure page
3. Paste your Tiller Google Sheets URL
4. Grant OAuth permissions
5. VizFlow will automatically detect the new tabs

### Step 3: Verify Data

1. Navigate to Portfolio dashboard
2. Check that summary cards show correct values
3. Verify charts display your data
4. Review Asset Allocation pie chart
5. Check Contribution Progress bars

## Calculations

### Rate of Return (ROI)
```
ROI = (Current Value - Total Invested) / Total Invested × 100%

Where:
- Current Value = Latest balance from Balance History
- Total Invested = Total Contributions + Total Employer Match
```

### Portfolio Growth
```
Growth = Current Value - Total Invested
```

### Contribution Progress
```
Progress % = (Current Year Contributions / IRS Limit) × 100%
Remaining = IRS Limit - Current Year Contributions
```

### Account Performance
For each account:
- **Current Balance**: Latest Balance History entry
- **Contributions**: Sum of "Contribution" transactions
- **Employer Match**: Sum of "Contribution Match" transactions
- **Growth**: Current Balance - (Contributions + Employer Match)
- **ROI**: Growth / (Contributions + Employer Match) × 100%

## Tips & Best Practices

### Balance History Maintenance
1. **Consistency**: Pick a frequency (daily/weekly/monthly) and stick with it
2. **Automation**: Use Google Sheets formulas or scripts to fetch balances
3. **Accuracy**: Use actual account balances, not estimated values
4. **Historical Data**: Start with current data, add history as time allows

### Asset Allocation Updates
1. **Quarterly Reviews**: Update allocation after rebalancing
2. **Target vs Actual**: Consider tracking both target and actual allocation
3. **Drift Monitoring**: Large allocation changes may indicate need to rebalance
4. **Documentation**: Note when and why allocations changed

### Contribution Tracking
1. **Bi-weekly 401k**: Most common, record twice per month
2. **Annual IRA**: Can be monthly or lump sum
3. **Employer Match**: Record on same day as contribution
4. **Timing**: Match transaction dates to actual payday/transfer dates

### Data Quality
1. **Reconciliation**: Periodically compare VizFlow totals with actual statements
2. **Missing Data**: Fill gaps in Balance History for accurate growth calculations
3. **Corrections**: Update historical data if you find errors
4. **Categories**: Ensure all contributions are properly categorized

## Troubleshooting

### Charts Not Showing Data
- ✅ Verify Accounts tab has Group = "Portfolio" for investment accounts
- ✅ Check Balance History has recent entries
- ✅ Ensure date range selector includes your data
- ✅ Verify account names match exactly across all tabs

### Incorrect Totals
- ✅ Check for duplicate Balance History entries
- ✅ Verify contribution categories are "Contribution" or "Contribution Match" exactly
- ✅ Ensure all contributions are negative amounts (money out)
- ✅ Look for hidden accounts that shouldn't be included

### Asset Allocation Issues
- ✅ Verify percentages per account sum to 100
- ✅ Check account names match Accounts tab exactly
- ✅ Ensure Asset Class values match expected options
- ✅ Confirm Asset Allocation tab is named correctly

### Contribution Progress Incorrect
- ✅ Verify current year's date range in transactions
- ✅ Check that contributions are categorized correctly
- ✅ Ensure employer match is in separate category
- ✅ Confirm 2026 limits are current (update yearly)

## Extending the Portfolio Dashboard

### Custom Asset Classes
Edit `lib/types/portfolio.ts` to add custom asset classes:
```typescript
assetClass: 'US Stocks' | 'International Stocks' | 'Bonds' | 'Cash' | 'Real Estate' | 'Crypto'
```

### Additional Charts
The modular component structure makes it easy to add:
- Monthly contribution trends
- Tax-loss harvesting opportunities
- Dividend tracking
- Account fee analysis

### Custom Calculations
Extend `lib/utils/portfolioCalculations.ts` to add:
- Sharpe ratio
- Maximum drawdown
- Beta/Alpha calculations
- Time-weighted returns

## Future Enhancements

Planned features for the Portfolio dashboard:
- **Live Data Integration**: Automatic balance updates from brokerage APIs
- **Tax-Loss Harvesting**: Identify opportunities to offset gains
- **Retirement Projections**: Model retirement scenarios based on current savings
- **Benchmarking**: Compare performance against S&P 500 and other indices
- **Goal Tracking**: Multiple savings goals with progress visualization
- **Rebalancing Alerts**: Notifications when allocation drifts from targets

See [FUTURE_ENHANCEMENTS.md](FUTURE_ENHANCEMENTS.md) for complete roadmap.

---

**Questions or Issues?**
- Check the main [README.md](README.md) for general setup
- Review [GOOGLE_SHEETS_SETUP.md](GOOGLE_SHEETS_SETUP.md) for OAuth configuration
- See sample data in `lib/dataProcessing/portfolioSampleData.ts` for reference
