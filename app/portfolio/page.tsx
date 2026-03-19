'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useDateRange } from '@/app/contexts/DateRangeContext';
import DateRangeSelector from '@/app/components/Controls/DateRangeSelector';
import PortfolioSummaryCards from '@/app/components/Portfolio/PortfolioSummaryCards';
import PortfolioLineChart from '@/app/components/Portfolio/PortfolioLineChart';
import GrowthVsContributionsChart from '@/app/components/Portfolio/GrowthVsContributionsChart';
import AssetAllocationChart from '@/app/components/Portfolio/AssetAllocationChart';
import AccountPerformanceTable from '@/app/components/Portfolio/AccountPerformanceTable';
import ContributionProgressBars from '@/app/components/Portfolio/ContributionProgressBars';
import Footer from '@/app/components/Footer';
import UserMenu from '@/app/components/UserMenu';
import SyncStatus from '@/app/components/SyncStatus';
import UnassignedTransactions from '@/app/components/Visualization/UnassignedTransactions';
import { useData } from '@/app/contexts/DataContext';
import { BarChart3, TrendingUp, Receipt, Wallet, Menu, X, LineChart } from 'lucide-react';

// Sample data imports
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

const navItems = [
  { name: 'Cash Flow', href: '/cash-flow', icon: BarChart3, active: false },
  { name: 'Trends', href: '/trends', icon: LineChart, active: false },
  { name: 'Portfolio', href: '/portfolio', icon: TrendingUp, active: true },
  { name: 'Transactions', href: '/transactions', icon: Receipt, active: false },
  { name: 'Budget', href: '#', icon: Wallet, active: false, comingSoon: true },
];

export default function PortfolioPage() {
  const { dateRange, setDateRange } = useDateRange();
  const { transactions } = useData();
  const hasData = transactions.length > 0;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Generate sample data
  const accounts = samplePortfolioAccounts;
  const balanceHistory = useMemo(() => generateSampleBalanceHistory(), []);
  const contributions = useMemo(() => generateSampleContributions(), []);
  const assetAllocations = useMemo(() => generateSampleAssetAllocation(), []);

  // Calculate summary data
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
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-64 bg-slate-900/95 border-r border-slate-800/50 backdrop-blur-sm">
            <div className="flex items-center justify-between p-6 border-b border-slate-800/50">
              <Link href="/" className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 via-cyan-500 to-purple-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-teal-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                  VizFlow
                </h1>
              </Link>
              <button onClick={() => setSidebarOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>
            <nav className="p-4 space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    item.active
                      ? 'bg-gradient-to-r from-teal-500/10 to-purple-500/10 text-teal-400 border border-teal-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  } ${item.comingSoon ? 'opacity-50 cursor-not-allowed' : ''}`}
                  onClick={(e) => {
                    if (item.comingSoon) e.preventDefault();
                    setSidebarOpen(false);
                  }}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.name}</span>
                  {item.comingSoon && (
                    <span className="ml-auto text-xs bg-slate-800 px-2 py-1 rounded">Soon</span>
                  )}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow border-r border-slate-800/50 bg-slate-900/50 backdrop-blur-sm">
          <div className="flex items-center gap-3 p-6 border-b border-slate-800/50">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 via-cyan-500 to-purple-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-teal-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                VizFlow
              </h1>
            </Link>
          </div>
          <nav className="flex-1 p-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  item.active
                    ? 'bg-gradient-to-r from-teal-500/10 to-purple-500/10 text-teal-400 border border-teal-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                } ${item.comingSoon ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={(e) => item.comingSoon && e.preventDefault()}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.name}</span>
                {item.comingSoon && (
                  <span className="ml-auto text-xs bg-slate-800 px-2 py-1 rounded">Soon</span>
                )}
              </Link>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Header */}
        <header className="border-b border-slate-800/50 backdrop-blur-sm bg-slate-950/30 sticky top-0 z-40">
          <div className="px-4 sm:px-6 py-4">
            <div className="flex items-center justify-between">
              {/* Mobile Menu Button + Logo */}
              <div className="flex items-center gap-3 lg:hidden">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="text-slate-400 hover:text-white"
                >
                  <Menu className="w-6 h-6" />
                </button>
                <Link href="/" className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 via-cyan-500 to-purple-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
                    <BarChart3 className="w-5 h-5 text-white" />
                  </div>
                  <h1 className="text-lg font-bold bg-gradient-to-r from-teal-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                    VizFlow
                  </h1>
                </Link>
              </div>

              <div className="hidden lg:block"><SyncStatus /></div>
              <div className="ml-auto flex items-center gap-2 sm:gap-3">
                {hasData && <UnassignedTransactions />}
                <UserMenu />
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1">
          <div className="container mx-auto px-4 sm:px-6 py-8">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">Portfolio Dashboard</h1>
              <p className="text-slate-400">
                Track your investment growth, contributions, and asset allocation
              </p>
            </div>

            {/* Date Range Selector */}
            <div className="mb-6">
              <DateRangeSelector value={dateRange} onChange={setDateRange} />
            </div>

            {/* Summary Cards */}
            <div className="mb-6">
              <PortfolioSummaryCards summary={portfolioSummary} />
            </div>

            {/* Main Charts Row: Portfolio Performance & Asset Allocation */}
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

            {/* Additional Charts Row: Portfolio Balance & Contribution Progress */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <PortfolioLineChart
                balanceHistory={balanceHistory}
                accounts={accounts}
                dateRange={dateRange}
              />
              <ContributionProgressBars progress={contributionProgress} />
            </div>

            {/* Account Performance Table */}
            <div className="mb-6">
              <AccountPerformanceTable performance={accountPerformance} />
            </div>
          </div>
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
}
