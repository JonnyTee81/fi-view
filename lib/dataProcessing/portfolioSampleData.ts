import {
  PortfolioAccount,
  BalanceHistoryEntry,
  AssetAllocation,
  PortfolioContribution,
} from '@/lib/types/portfolio';

/**
 * Sample portfolio accounts
 */
export const samplePortfolioAccounts: PortfolioAccount[] = [
  {
    id: '1',
    accountName: '401k (Bob)',
    accountType: '401k',
    owner: 'Bob',
    classOverride: 'Asset',
    group: 'Portfolio',
    hide: false,
    taxTreatment: 'Tax-Advantaged',
  },
  {
    id: '2',
    accountName: '401k (Mary)',
    accountType: '401k',
    owner: 'Mary',
    classOverride: 'Asset',
    group: 'Portfolio',
    hide: false,
    taxTreatment: 'Tax-Advantaged',
  },
  {
    id: '3',
    accountName: 'Traditional IRA (Mary)',
    accountType: 'IRA',
    owner: 'Mary',
    classOverride: 'Asset',
    group: 'Portfolio',
    hide: false,
    taxTreatment: 'Tax-Advantaged',
  },
  {
    id: '4',
    accountName: 'HSA',
    accountType: 'HSA',
    classOverride: 'Asset',
    group: 'Portfolio',
    hide: false,
    taxTreatment: 'Tax-Advantaged',
  },
  {
    id: '5',
    accountName: 'Brokerage',
    accountType: 'Brokerage',
    classOverride: 'Asset',
    group: 'Portfolio',
    hide: false,
    taxTreatment: 'Taxable',
  },
];

/**
 * Generate balance history entries for a single account over 2 years
 * Mix of daily, weekly, and monthly entries
 */
function generateBalanceHistory(
  account: PortfolioAccount,
  startingBalance: number,
  monthlyGrowthRate: number, // e.g., 0.008 for 0.8% monthly
  monthlyContribution: number,
  monthlyEmployerMatch: number
): BalanceHistoryEntry[] {
  const entries: BalanceHistoryEntry[] = [];
  const startDate = new Date('2024-01-01');
  const endDate = new Date('2025-12-31');

  let currentBalance = startingBalance;
  let currentDate = new Date(startDate);
  let entryId = 1;

  while (currentDate <= endDate) {
    const monthStr = currentDate.toISOString().slice(0, 7); // "2024-01"
    const weekNum = getWeekNumber(currentDate);
    const weekStr = `${currentDate.getFullYear()}-W${String(weekNum).padStart(2, '0')}`;

    entries.push({
      id: `${account.id}-${entryId++}`,
      date: new Date(currentDate),
      time: '16:00:00', // Market close
      accountName: account.accountName,
      accountNumber: `****${account.id.padStart(4, '0')}`,
      balance: Math.round(currentBalance * 100) / 100,
      month: monthStr,
      week: weekStr,
      type: 'Investment',
      class: 'Asset',
      dateAdded: new Date(currentDate),
    });

    // Determine next entry frequency (mix of daily, weekly, monthly)
    const rand = Math.random();
    let daysToAdd: number;

    if (rand < 0.3) {
      // 30% daily entries
      daysToAdd = 1;
    } else if (rand < 0.6) {
      // 30% weekly entries
      daysToAdd = 7;
    } else {
      // 40% monthly entries
      daysToAdd = 30;
    }

    currentDate = new Date(currentDate.getTime() + daysToAdd * 24 * 60 * 60 * 1000);

    // Add monthly contribution and growth at the start of each month
    if (currentDate.getDate() >= 1 && currentDate.getDate() <= 15) {
      const isNewMonth = currentDate.getMonth() !== new Date(currentDate.getTime() - daysToAdd * 24 * 60 * 60 * 1000).getMonth();
      if (isNewMonth) {
        currentBalance += monthlyContribution + monthlyEmployerMatch;
        currentBalance *= (1 + monthlyGrowthRate);
      }
    }

    // Apply market volatility (random daily fluctuations)
    const volatility = (Math.random() - 0.5) * 0.02; // +/- 1%
    currentBalance *= (1 + volatility);
  }

  return entries;
}

/**
 * Get ISO week number for a date
 */
function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

/**
 * Generate balance history for all sample accounts
 */
export function generateSampleBalanceHistory(): BalanceHistoryEntry[] {
  const allEntries: BalanceHistoryEntry[] = [];

  // 401k (Bob) - Starting balance: $120,000, Monthly contribution: $1,958, Match: $1,958, Growth: 0.7%/month
  allEntries.push(
    ...generateBalanceHistory(samplePortfolioAccounts[0], 120000, 0.007, 1958, 1958)
  );

  // 401k (Mary) - Starting balance: $85,000, Monthly contribution: $1,500, Match: $1,500, Growth: 0.7%/month
  allEntries.push(
    ...generateBalanceHistory(samplePortfolioAccounts[1], 85000, 0.007, 1500, 1500)
  );

  // Traditional IRA (Mary) - Starting balance: $45,000, Monthly contribution: $583, Match: $0, Growth: 0.6%/month
  allEntries.push(
    ...generateBalanceHistory(samplePortfolioAccounts[2], 45000, 0.006, 583, 0)
  );

  // HSA - Starting balance: $12,000, Monthly contribution: $358, Match: $0, Growth: 0.4%/month
  allEntries.push(
    ...generateBalanceHistory(samplePortfolioAccounts[3], 12000, 0.004, 358, 0)
  );

  // Brokerage - Starting balance: $35,000, Monthly contribution: $500, Match: $0, Growth: 0.8%/month
  allEntries.push(
    ...generateBalanceHistory(samplePortfolioAccounts[4], 35000, 0.008, 500, 0)
  );

  return allEntries.sort((a, b) => a.date.getTime() - b.date.getTime());
}

/**
 * Generate contribution transactions for 2024-2025
 */
export function generateSampleContributions(): PortfolioContribution[] {
  const contributions: PortfolioContribution[] = [];
  const startDate = new Date('2024-01-01');
  const endDate = new Date('2025-12-31');
  let contributionId = 1;

  // Monthly contributions for each account
  const contributionSchedule = [
    { account: '401k (Bob)', userAmount: 1958, matchAmount: 1958 },
    { account: '401k (Mary)', userAmount: 1500, matchAmount: 1500 },
    { account: 'Traditional IRA (Mary)', userAmount: 583, matchAmount: 0 },
    { account: 'HSA', userAmount: 358, matchAmount: 0 },
    { account: 'Brokerage', userAmount: 500, matchAmount: 0 },
  ];

  let currentDate = new Date(startDate);
  while (currentDate <= endDate) {
    contributionSchedule.forEach(schedule => {
      // User contribution (twice per month for 401k, monthly for others)
      const contributionsPerMonth = schedule.account.includes('401k') ? 2 : 1;
      const amountPerContribution = schedule.userAmount / contributionsPerMonth;
      const matchPerContribution = schedule.matchAmount / contributionsPerMonth;

      for (let i = 0; i < contributionsPerMonth; i++) {
        const contributionDate = new Date(currentDate);
        contributionDate.setDate(i === 0 ? 1 : 15);

        contributions.push({
          id: `contribution-${contributionId++}`,
          date: contributionDate,
          accountName: schedule.account,
          category: 'Contribution',
          amount: Math.round(amountPerContribution * 100) / 100,
          description: `${schedule.account} contribution`,
        });

        if (matchPerContribution > 0) {
          contributions.push({
            id: `contribution-${contributionId++}`,
            date: contributionDate,
            accountName: schedule.account,
            category: 'Contribution Match',
            amount: Math.round(matchPerContribution * 100) / 100,
            description: `${schedule.account} employer match`,
          });
        }
      }
    });

    // Move to next month
    currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
  }

  return contributions.sort((a, b) => a.date.getTime() - b.date.getTime());
}

/**
 * Generate sample asset allocation data
 */
export function generateSampleAssetAllocation(): AssetAllocation[] {
  return [
    // 401k (Bob) - Aggressive allocation (90% stocks, 10% bonds)
    {
      id: 'aa-1',
      accountName: '401k (Bob)',
      assetClass: 'US Stocks',
      percentage: 60,
    },
    {
      id: 'aa-2',
      accountName: '401k (Bob)',
      assetClass: 'International Stocks',
      percentage: 30,
    },
    {
      id: 'aa-3',
      accountName: '401k (Bob)',
      assetClass: 'Bonds',
      percentage: 10,
    },

    // 401k (Mary) - Moderate allocation (70% stocks, 25% bonds, 5% cash)
    {
      id: 'aa-4',
      accountName: '401k (Mary)',
      assetClass: 'US Stocks',
      percentage: 50,
    },
    {
      id: 'aa-5',
      accountName: '401k (Mary)',
      assetClass: 'International Stocks',
      percentage: 20,
    },
    {
      id: 'aa-6',
      accountName: '401k (Mary)',
      assetClass: 'Bonds',
      percentage: 25,
    },
    {
      id: 'aa-7',
      accountName: '401k (Mary)',
      assetClass: 'Cash',
      percentage: 5,
    },

    // Traditional IRA (Mary) - Conservative allocation (50% stocks, 40% bonds, 10% cash)
    {
      id: 'aa-8',
      accountName: 'Traditional IRA (Mary)',
      assetClass: 'US Stocks',
      percentage: 35,
    },
    {
      id: 'aa-9',
      accountName: 'Traditional IRA (Mary)',
      assetClass: 'International Stocks',
      percentage: 15,
    },
    {
      id: 'aa-10',
      accountName: 'Traditional IRA (Mary)',
      assetClass: 'Bonds',
      percentage: 40,
    },
    {
      id: 'aa-11',
      accountName: 'Traditional IRA (Mary)',
      assetClass: 'Cash',
      percentage: 10,
    },

    // HSA - Conservative (100% cash for near-term medical expenses)
    {
      id: 'aa-12',
      accountName: 'HSA',
      assetClass: 'Cash',
      percentage: 100,
    },

    // Brokerage - Growth allocation (80% stocks, 20% bonds)
    {
      id: 'aa-13',
      accountName: 'Brokerage',
      assetClass: 'US Stocks',
      percentage: 55,
    },
    {
      id: 'aa-14',
      accountName: 'Brokerage',
      assetClass: 'International Stocks',
      percentage: 25,
    },
    {
      id: 'aa-15',
      accountName: 'Brokerage',
      assetClass: 'Bonds',
      percentage: 20,
    },
  ];
}
