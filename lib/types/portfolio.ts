export interface PortfolioAccount {
  id: string;
  accountName: string;
  accountType: '401k' | 'IRA' | 'HSA' | 'Brokerage' | 'Other';
  owner?: string; // e.g., "Bob", "Mary"
  classOverride: 'Asset' | 'Liability';
  group: string; // "Portfolio"
  hide: boolean;
  taxTreatment: 'Tax-Advantaged' | 'Taxable';
}

export interface BalanceHistoryEntry {
  id: string;
  date: Date;
  time?: string;
  accountName: string;
  accountNumber?: string;
  balance: number;
  month: string; // e.g., "2024-01"
  week: string; // e.g., "2024-W01"
  type: string;
  class: string;
  dateAdded: Date;
}

export interface AssetAllocation {
  id: string;
  accountName: string;
  assetClass: 'US Stocks' | 'International Stocks' | 'Bonds' | 'Cash' | 'Other';
  percentage: number;
  amount?: number;
}

export interface ContributionLimit {
  accountType: '401k' | 'IRA' | 'HSA';
  year: number;
  standardLimit: number;
  catchUpLimit: number; // For age 50+ (401k/IRA) or 55+ (HSA)
  employerMatchLimit?: number;
}

export interface PortfolioContribution {
  id: string;
  date: Date;
  accountName: string;
  category: 'Contribution' | 'Contribution Match';
  amount: number;
  description?: string;
}

export interface PortfolioSummary {
  totalValue: number;
  totalContributions: number;
  totalEmployerMatch: number;
  totalGrowth: number;
  rateOfReturn: number; // Percentage
  periodStartValue: number;
  periodEndValue: number;
  periodGrowth: number;
  periodContributions: number;
  periodEmployerMatch: number;
}

export interface AccountPerformance {
  accountName: string;
  currentBalance: number;
  contributions: number;
  employerMatch: number;
  growth: number;
  rateOfReturn: number; // Percentage
  taxTreatment: 'Tax-Advantaged' | 'Taxable';
}

export interface ContributionProgress {
  accountType: '401k' | 'IRA' | 'HSA';
  year: number;
  userContribution: number;
  employerMatch: number;
  limit: number;
  percentageComplete: number;
  remainingContribution: number;
}

export interface RetirementMilestone {
  goalAmount: number;
  currentAmount: number;
  percentageComplete: number;
  projectedRetirementDate?: Date;
  monthlyContributionNeeded?: number;
}

// Configuration interface
export interface PortfolioConfig {
  trackContributions: {
    track401k: boolean;
    trackIRA: boolean;
    trackHSA: boolean;
  };
  contributionLimits: ContributionLimit[];
  retirementGoal?: number;
  retirementAge?: number;
}

// Default contribution limits for 2026
export const CONTRIBUTION_LIMITS_2026: ContributionLimit[] = [
  {
    accountType: '401k',
    year: 2026,
    standardLimit: 23500,
    catchUpLimit: 31000,
  },
  {
    accountType: 'IRA',
    year: 2026,
    standardLimit: 7000,
    catchUpLimit: 8000,
  },
  {
    accountType: 'HSA',
    year: 2026,
    standardLimit: 4300, // Individual
    catchUpLimit: 8550, // Family
  },
];
