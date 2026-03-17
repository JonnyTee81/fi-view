'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useData } from '@/app/contexts/DataContext';
import { useDateRange } from '@/app/contexts/DateRangeContext';
import { useAuth } from '@/app/contexts/AuthContext';
import { useTrendData, TrendGranularity } from '@/hooks/useTrendData';
import DateRangeSelector from '@/app/components/Controls/DateRangeSelector';
import TrendChart from '@/app/components/Visualization/TrendChart';
import TransactionTable from '@/app/components/Visualization/TransactionTable';
import { Card } from '@/app/components/ui/card';
import { SkeletonCard, SkeletonSankey } from '@/app/components/ui/skeleton';
import { LineChart, Receipt, AlertCircle } from 'lucide-react';

export default function TrendsPage() {
  const { user } = useAuth();
  const { dateRange, setDateRange } = useDateRange();
  const { transactions, categories, loading } = useData();
  const [granularity, setGranularity] = useState<TrendGranularity>('month');
  const [highlightPeriod, setHighlightPeriod] = useState<{ startDate: Date; endDate: Date } | null>(null);

  const { data: trendData, groups } = useTrendData(transactions, categories, dateRange, granularity);
  const hasData = transactions.length > 0 && categories.length > 0;

  const handleBarClick = (period: { startDate: Date; endDate: Date }) => {
    setHighlightPeriod(period.startDate.getTime() === 0 ? null : period);
  };

  return (
    <>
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
              <Link
                href="/cash-flow"
                className="inline-block px-6 py-2 rounded-lg bg-gradient-to-r from-teal-500 to-cyan-500 text-white text-sm font-medium hover:from-teal-600 hover:to-cyan-600 transition-colors"
              >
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
    </>
  );
}
