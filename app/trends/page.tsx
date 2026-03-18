'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useData } from '@/app/contexts/DataContext';
import { useDateRange } from '@/app/contexts/DateRangeContext';
import { useAuth } from '@/app/contexts/AuthContext';
import { useTrendData, TrendGranularity } from '@/hooks/useTrendData';
import DateRangeSelector from '@/app/components/Controls/DateRangeSelector';
import TrendChart from '@/app/components/Visualization/TrendChart';
import SpendingSunburst from '@/app/components/Visualization/SpendingSunburst';
import TransactionTable from '@/app/components/Visualization/TransactionTable';
import UserMenu from '@/app/components/UserMenu';
import SyncStatus from '@/app/components/SyncStatus';
import UnassignedTransactions from '@/app/components/Visualization/UnassignedTransactions';
import Footer from '@/app/components/Footer';
import { Card } from '@/app/components/ui/card';
import { SkeletonCard, SkeletonSankey } from '@/app/components/ui/skeleton';
import { BarChart3, TrendingUp, Receipt, Wallet, Menu, X, AlertCircle, LineChart, PieChart } from 'lucide-react';

const navItems = [
  { name: 'Cash Flow', href: '/cash-flow', icon: BarChart3, active: false },
  { name: 'Trends', href: '/trends', icon: LineChart, active: true },
  { name: 'Portfolio', href: '/portfolio', icon: TrendingUp, active: false },
  { name: 'Transactions', href: '/transactions', icon: Receipt, active: false },
  { name: 'Budget', href: '#', icon: Wallet, active: false, comingSoon: true },
];

export default function TrendsPage() {
  const { user } = useAuth();
  const { dateRange, setDateRange } = useDateRange();
  const { transactions, categories, loading } = useData();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [granularity, setGranularity] = useState<TrendGranularity>('month');
  const [highlightPeriod, setHighlightPeriod] = useState<{ startDate: Date; endDate: Date } | null>(null);

  const { data: trendData, groups } = useTrendData(transactions, categories, dateRange, granularity);
  const hasData = transactions.length > 0 && categories.length > 0;

  const handleBarClick = (period: { startDate: Date; endDate: Date }) => {
    setHighlightPeriod(period.startDate.getTime() === 0 ? null : period);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-64 bg-slate-900/95 border-r border-slate-800/50 backdrop-blur-sm">
            <div className="flex items-center justify-between p-6 border-b border-slate-800/50">
              <Link href="/" className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 via-cyan-500 to-purple-500 flex items-center justify-center">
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
                  } ${(item as any).comingSoon ? 'opacity-50 cursor-not-allowed' : ''}`}
                  onClick={(e) => {
                    if ((item as any).comingSoon) e.preventDefault();
                    setSidebarOpen(false);
                  }}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.name}</span>
                  {(item as any).comingSoon && (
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
                } ${(item as any).comingSoon ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={(e) => (item as any).comingSoon && e.preventDefault()}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.name}</span>
                {(item as any).comingSoon && (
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
              <div className="flex items-center gap-3 lg:hidden">
                <button onClick={() => setSidebarOpen(true)} className="text-slate-400 hover:text-white">
                  <Menu className="w-6 h-6" />
                </button>
                <Link href="/" className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 via-cyan-500 to-purple-500 flex items-center justify-center">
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
                {user && <UserMenu />}
              </div>
            </div>
          </div>
        </header>

        {/* Page Title */}
        <div className="border-b border-slate-800/50 bg-slate-950/30">
          <div className="px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
            <h1 className="text-2xl font-bold text-white">Spending Trends</h1>
            {hasData && <DateRangeSelector value={dateRange} onChange={setDateRange} />}
          </div>
        </div>

        {/* Content */}
        <main className="px-4 sm:px-6 py-6 sm:py-8 space-y-6">
          {loading ? (
            <div className="space-y-6">
              <SkeletonCard />
              <SkeletonSankey />
            </div>
          ) : !hasData ? (
            <div className="flex items-center justify-center min-h-[60vh]">
              <Card className="bg-slate-900/50 border-slate-800/50 backdrop-blur-sm p-8 sm:p-12 max-w-lg text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-teal-500/10 to-purple-500/10 flex items-center justify-center mx-auto mb-6">
                  <AlertCircle className="w-8 h-8 text-teal-400" />
                </div>
                <h2 className="text-xl font-bold text-white mb-4">No Data Loaded</h2>
                <p className="text-slate-400 mb-6 text-sm">
                  Load your data from the Cash Flow page to view spending trends.
                </p>
                <Link href="/cash-flow" className="inline-block px-6 py-2 rounded-lg bg-gradient-to-r from-teal-500 to-cyan-500 text-white text-sm font-medium hover:from-teal-600 hover:to-cyan-600 transition-colors">
                  Go to Cash Flow
                </Link>
              </Card>
            </div>
          ) : (
            <>
              {/* Trend Chart */}
              <Card className="bg-slate-900/50 border-slate-800/50 backdrop-blur-sm p-4 sm:p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
                    <LineChart className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-semibold text-white">Spending by Category Group</h2>
                    <p className="text-xs text-slate-400">
                      {highlightPeriod
                        ? `Filtered: ${highlightPeriod.startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${highlightPeriod.endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
                        : 'Click a bar to filter transactions below'}
                    </p>
                  </div>
                </div>
                <TrendChart
                  data={trendData}
                  groups={groups}
                  granularity={granularity}
                  onGranularityChange={setGranularity}
                  onBarClick={handleBarClick}
                />
              </Card>

              {/* Spending Sunburst */}
              <Card className="bg-slate-900/50 border-slate-800/50 backdrop-blur-sm p-4 sm:p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
                    <PieChart className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-semibold text-white">Spending Breakdown</h2>
                    <p className="text-xs text-slate-400">Hover a segment to inspect · Click a group to expand categories</p>
                  </div>
                </div>
                <SpendingSunburst
                  transactions={transactions}
                  categories={categories}
                  dateRange={dateRange}
                />
              </Card>

              {/* Transaction List */}
              <Card className="bg-slate-900/50 border-slate-800/50 backdrop-blur-sm p-4 sm:p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
                    <Receipt className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-base sm:text-lg font-semibold text-white">Transactions</h2>
                </div>
                <TransactionTable
                  transactions={transactions}
                  categories={categories}
                  dateRange={highlightPeriod ?? dateRange}
                  highlightPeriod={highlightPeriod}
                />
              </Card>
            </>
          )}
        </main>

        <Footer />
      </div>
    </div>
  );
}
