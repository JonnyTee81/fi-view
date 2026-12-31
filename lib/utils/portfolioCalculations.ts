import {
  PortfolioAccount,
  BalanceHistoryEntry,
  PortfolioContribution,
  PortfolioSummary,
  AccountPerformance,
  ContributionProgress,
  RetirementMilestone,
  ContributionLimit,
} from '@/lib/types/portfolio';
import { DateRange } from '@/lib/types/dateRange';

/**
 * Calculate portfolio summary for a given date range
 */
export function calculatePortfolioSummary(
  balanceHistory: BalanceHistoryEntry[],
  contributions: PortfolioContribution[],
  dateRange: DateRange
): PortfolioSummary {
  // Filter data for date range
  const historyInRange = balanceHistory.filter(
    entry => entry.date >= dateRange.startDate && entry.date <= dateRange.endDate
  );
  const contributionsInRange = contributions.filter(
    c => c.date >= dateRange.startDate && c.date <= dateRange.endDate
  );

  // Get period start and end values
  const periodStartEntries = balanceHistory.filter(
    entry => entry.date <= dateRange.startDate
  );
  const periodEndEntries = balanceHistory.filter(
    entry => entry.date <= dateRange.endDate
  );

  // Calculate total values at period start (most recent balance before start date for each account)
  const periodStartValue = calculateTotalBalanceAtDate(balanceHistory, dateRange.startDate);
  const periodEndValue = calculateTotalBalanceAtDate(balanceHistory, dateRange.endDate);

  // Calculate contributions and employer match in period
  const periodContributions = contributionsInRange
    .filter(c => c.category === 'Contribution')
    .reduce((sum, c) => sum + c.amount, 0);

  const periodEmployerMatch = contributionsInRange
    .filter(c => c.category === 'Contribution Match')
    .reduce((sum, c) => sum + c.amount, 0);

  // Calculate growth (balance change minus contributions)
  const periodGrowth = periodEndValue - periodStartValue - periodContributions - periodEmployerMatch;

  // Calculate total contributions and employer match (all time)
  const totalContributions = contributions
    .filter(c => c.category === 'Contribution' && c.date <= dateRange.endDate)
    .reduce((sum, c) => sum + c.amount, 0);

  const totalEmployerMatch = contributions
    .filter(c => c.category === 'Contribution Match' && c.date <= dateRange.endDate)
    .reduce((sum, c) => sum + c.amount, 0);

  // Calculate total invested (contributions + employer match)
  const totalInvested = totalContributions + totalEmployerMatch;

  // Calculate total growth (current value minus total invested)
  const totalGrowth = periodEndValue - totalInvested;

  // Calculate rate of return (ROI)
  const rateOfReturn = totalInvested > 0 ? (totalGrowth / totalInvested) * 100 : 0;

  return {
    totalValue: periodEndValue,
    totalContributions,
    totalEmployerMatch,
    totalGrowth,
    rateOfReturn,
    periodStartValue,
    periodEndValue,
    periodGrowth,
    periodContributions,
    periodEmployerMatch,
  };
}

/**
 * Calculate total portfolio balance at a specific date
 */
export function calculateTotalBalanceAtDate(
  balanceHistory: BalanceHistoryEntry[],
  date: Date
): number {
  // Group by account and get most recent balance before/on date
  const accountBalances = new Map<string, BalanceHistoryEntry>();

  balanceHistory
    .filter(entry => entry.date <= date)
    .forEach(entry => {
      const existing = accountBalances.get(entry.accountName);
      if (!existing || entry.date > existing.date) {
        accountBalances.set(entry.accountName, entry);
      }
    });

  return Array.from(accountBalances.values()).reduce((sum, entry) => sum + entry.balance, 0);
}

/**
 * Calculate performance metrics for each account
 */
export function calculateAccountPerformance(
  accounts: PortfolioAccount[],
  balanceHistory: BalanceHistoryEntry[],
  contributions: PortfolioContribution[],
  endDate: Date
): AccountPerformance[] {
  return accounts
    .filter(account => !account.hide)
    .map(account => {
      // Get current balance (most recent entry on or before endDate)
      const accountHistory = balanceHistory
        .filter(entry => entry.accountName === account.accountName && entry.date <= endDate)
        .sort((a, b) => b.date.getTime() - a.date.getTime());

      const currentBalance = accountHistory[0]?.balance || 0;

      // Calculate contributions
      const accountContributions = contributions
        .filter(c => c.accountName === account.accountName && c.date <= endDate);

      const userContributions = accountContributions
        .filter(c => c.category === 'Contribution')
        .reduce((sum, c) => sum + c.amount, 0);

      const employerMatch = accountContributions
        .filter(c => c.category === 'Contribution Match')
        .reduce((sum, c) => sum + c.amount, 0);

      // Calculate growth
      const totalInvested = userContributions + employerMatch;
      const growth = currentBalance - totalInvested;

      // Calculate rate of return
      const rateOfReturn = totalInvested > 0 ? (growth / totalInvested) * 100 : 0;

      return {
        accountName: account.accountName,
        currentBalance,
        contributions: userContributions,
        employerMatch,
        growth,
        rateOfReturn,
        taxTreatment: account.taxTreatment,
      };
    });
}

/**
 * Calculate contribution progress for current year
 */
export function calculateContributionProgress(
  accounts: PortfolioAccount[],
  contributions: PortfolioContribution[],
  limits: ContributionLimit[],
  year: number
): ContributionProgress[] {
  const progress: ContributionProgress[] = [];

  // Get contributions for current year
  const yearStart = new Date(year, 0, 1);
  const yearEnd = new Date(year, 11, 31);

  const yearContributions = contributions.filter(
    c => c.date >= yearStart && c.date <= yearEnd
  );

  // Calculate for 401k accounts
  const fourOhOneKAccounts = accounts.filter(acc => acc.accountType === '401k');
  if (fourOhOneKAccounts.length > 0) {
    const fourOhOneKLimit = limits.find(l => l.accountType === '401k' && l.year === year);
    if (fourOhOneKLimit) {
      const totalUserContribution = yearContributions
        .filter(c => c.category === 'Contribution' && fourOhOneKAccounts.some(acc => acc.accountName === c.accountName))
        .reduce((sum, c) => sum + c.amount, 0);

      const totalEmployerMatch = yearContributions
        .filter(c => c.category === 'Contribution Match' && fourOhOneKAccounts.some(acc => acc.accountName === c.accountName))
        .reduce((sum, c) => sum + c.amount, 0);

      progress.push({
        accountType: '401k',
        year,
        userContribution: totalUserContribution,
        employerMatch: totalEmployerMatch,
        limit: fourOhOneKLimit.standardLimit,
        percentageComplete: (totalUserContribution / fourOhOneKLimit.standardLimit) * 100,
        remainingContribution: fourOhOneKLimit.standardLimit - totalUserContribution,
      });
    }
  }

  // Calculate for IRA accounts
  const iraAccounts = accounts.filter(acc => acc.accountType === 'IRA');
  if (iraAccounts.length > 0) {
    const iraLimit = limits.find(l => l.accountType === 'IRA' && l.year === year);
    if (iraLimit) {
      const totalUserContribution = yearContributions
        .filter(c => c.category === 'Contribution' && iraAccounts.some(acc => acc.accountName === c.accountName))
        .reduce((sum, c) => sum + c.amount, 0);

      progress.push({
        accountType: 'IRA',
        year,
        userContribution: totalUserContribution,
        employerMatch: 0,
        limit: iraLimit.standardLimit,
        percentageComplete: (totalUserContribution / iraLimit.standardLimit) * 100,
        remainingContribution: iraLimit.standardLimit - totalUserContribution,
      });
    }
  }

  // Calculate for HSA accounts
  const hsaAccounts = accounts.filter(acc => acc.accountType === 'HSA');
  if (hsaAccounts.length > 0) {
    const hsaLimit = limits.find(l => l.accountType === 'HSA' && l.year === year);
    if (hsaLimit) {
      const totalUserContribution = yearContributions
        .filter(c => c.category === 'Contribution' && hsaAccounts.some(acc => acc.accountName === c.accountName))
        .reduce((sum, c) => sum + c.amount, 0);

      progress.push({
        accountType: 'HSA',
        year,
        userContribution: totalUserContribution,
        employerMatch: 0,
        limit: hsaLimit.standardLimit,
        percentageComplete: (totalUserContribution / hsaLimit.standardLimit) * 100,
        remainingContribution: hsaLimit.standardLimit - totalUserContribution,
      });
    }
  }

  return progress;
}

/**
 * Calculate retirement milestone progress
 */
export function calculateRetirementMilestone(
  currentValue: number,
  goalAmount: number,
  monthlyContribution: number,
  annualReturnRate: number = 0.07 // 7% default
): RetirementMilestone {
  const percentageComplete = (currentValue / goalAmount) * 100;

  // Calculate months to reach goal
  let monthsToGoal = 0;
  let projectedValue = currentValue;
  const monthlyRate = annualReturnRate / 12;

  while (projectedValue < goalAmount && monthsToGoal < 600) { // Cap at 50 years
    projectedValue = projectedValue * (1 + monthlyRate) + monthlyContribution;
    monthsToGoal++;
  }

  const projectedRetirementDate = monthsToGoal < 600
    ? new Date(Date.now() + monthsToGoal * 30 * 24 * 60 * 60 * 1000)
    : undefined;

  // Calculate required monthly contribution to reach goal in desired timeframe
  // For now, just return the current monthly contribution
  const monthlyContributionNeeded = monthlyContribution;

  return {
    goalAmount,
    currentAmount: currentValue,
    percentageComplete,
    projectedRetirementDate,
    monthlyContributionNeeded,
  };
}

/**
 * Get balance history time series for chart
 */
export function getBalanceTimeSeries(
  balanceHistory: BalanceHistoryEntry[],
  dateRange: DateRange,
  accountFilter?: string[]
): Array<{ date: Date; balance: number; account?: string }> {
  const filtered = balanceHistory.filter(
    entry =>
      entry.date >= dateRange.startDate &&
      entry.date <= dateRange.endDate &&
      (!accountFilter || accountFilter.includes(entry.accountName))
  );

  return filtered.map(entry => ({
    date: entry.date,
    balance: entry.balance,
    account: entry.accountName,
  }));
}

/**
 * Get cumulative contribution time series for chart
 */
export function getContributionTimeSeries(
  contributions: PortfolioContribution[],
  dateRange: DateRange
): Array<{ date: Date; userContribution: number; employerMatch: number; total: number }> {
  const filtered = contributions.filter(
    c => c.date >= dateRange.startDate && c.date <= dateRange.endDate
  );

  // Group by date and sum contributions
  const grouped = new Map<string, { userContribution: number; employerMatch: number }>();

  filtered.forEach(c => {
    const dateKey = c.date.toISOString().split('T')[0];
    const existing = grouped.get(dateKey) || { userContribution: 0, employerMatch: 0 };

    if (c.category === 'Contribution') {
      existing.userContribution += c.amount;
    } else if (c.category === 'Contribution Match') {
      existing.employerMatch += c.amount;
    }

    grouped.set(dateKey, existing);
  });

  // Convert to array and calculate cumulative
  let cumulativeUser = 0;
  let cumulativeMatch = 0;

  return Array.from(grouped.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([dateStr, amounts]) => {
      cumulativeUser += amounts.userContribution;
      cumulativeMatch += amounts.employerMatch;

      return {
        date: new Date(dateStr),
        userContribution: cumulativeUser,
        employerMatch: cumulativeMatch,
        total: cumulativeUser + cumulativeMatch,
      };
    });
}
