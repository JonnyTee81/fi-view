'use client';

import { useMemo } from 'react';
import { useDateRange } from '@/app/contexts/DateRangeContext';
import DateRangeSelector from '@/app/components/Controls/DateRangeSelector';
import PortfolioSummaryCards from '@/app/components/Portfolio/PortfolioSummaryCards';
import PortfolioLineChart from '@/app/components/Portfolio/PortfolioLineChart';
import GrowthVsContributionsChart from '@/app/components/Portfolio/GrowthVsContributionsChart';
import AssetAllocationChart from '@/app/components/Portfolio/AssetAllocationChart';
import AccountPerformanceTable from '@/app/components/Portfolio/AccountPerformanceTable';
import ContributionProgressBars from '@/app/components/Portfolio/ContributionProgressBars';

import {
  samplePortfolioAccounts,
  generateSampleBalanceHistory,
  generateSampleContributions,
  generateSampleAssetAllocation,
} from '@/lib/dataProcessing/portfolioSampleData';
import {
  calculatePortfolioSummary,
  calculateAccountPerformance,
  calculateContributionProgress,
} from '@/lib/utils/portfolioCalculations';
import { CONTRIBUTION_LIMITS_2026 } from '@/lib/types/portfolio';

export default function PortfolioPage() {
  const { dateRange, setDateRange } = useDateRange();

  const accounts = samplePortfolioAccounts;
  const balanceHistory = useMemo(() => generateSampleBalanceHistory(), []);
  const contributions = useMemo(() => generateSampleContributions(), []);
  const assetAllocations = useMemo(() => generateSampleAssetAllocation(), []);

  const portfolioSummary = useMemo(
    () => calculatePortfolioSummary(balanceHistory, contributions, dateRange),
    [balanceHistory, contributions, dateRange]
  );

  const accountPerformance = useMemo(
    () => calculateAccountPerformance(accounts, balanceHistory, contributions, dateRange.endDate),
    [accounts, balanceHistory, contributions, dateRange.endDate]
  );

  const contributionProgress = useMemo(
    () =>
      calculateContributionProgress(
        accounts,
        contributions,
        CONTRIBUTION_LIMITS_2026,
        new Date().getFullYear()
      ),
    [accounts, contributions]
  );

  return (
    <main className="flex-1">
      <div className="container mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Portfolio Dashboard</h1>
          <p className="text-slate-400">
            Track your investment growth, contributions, and asset allocation
          </p>
        </div>

        <div className="mb-6">
          <DateRangeSelector value={dateRange} onChange={setDateRange} />
        </div>

        <div className="mb-6">
          <PortfolioSummaryCards summary={portfolioSummary} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <GrowthVsContributionsChart
            balanceHistory={balanceHistory}
            contributions={contributions}
            dateRange={dateRange}
          />
          <AssetAllocationChart
            assetAllocations={assetAllocations}
            accounts={accounts}
            balanceHistory={balanceHistory}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <PortfolioLineChart
            balanceHistory={balanceHistory}
            accounts={accounts}
            dateRange={dateRange}
          />
          <ContributionProgressBars progress={contributionProgress} />
        </div>

        <div className="mb-6">
          <AccountPerformanceTable performance={accountPerformance} />
        </div>
      </div>
    </main>
  );
}
