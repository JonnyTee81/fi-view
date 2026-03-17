'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/contexts/AuthContext';
import SankeyDiagram from '@/app/components/Visualization/SankeyDiagram';
import FlowSummary from '@/app/components/Visualization/FlowSummary';
import CategoryCallouts from '@/app/components/Visualization/CategoryCallouts';
import UnassignedTransactions from '@/app/components/Visualization/UnassignedTransactions';
import DateRangeSelector from '@/app/components/Controls/DateRangeSelector';
import CategoryExcludeDropdown from '@/app/components/Controls/CategoryExcludeDropdown';
import { useData } from '@/app/contexts/DataContext';
import { useDateRange } from '@/app/contexts/DateRangeContext';
import { useSankeyData } from '@/hooks/useSankeyData';
import { ViewMode } from '@/lib/dataProcessing/sankeyTransform';
import { getSampleTransactions, getSampleCategories } from '@/lib/dataProcessing/sampleData';
import { Button } from '@/app/components/ui/button';
import { Card } from '@/app/components/ui/card';
import { SkeletonCard, SkeletonSankey } from '@/app/components/ui/skeleton';
import { BarChart3, TrendingUp, PieChart, AlertCircle, Download, Info } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { calculatePeriodMetrics } from '@/lib/utils/periodComparison';
import Papa from 'papaparse';

export default function CashFlowPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { dateRange, setDateRange } = useDateRange();
  const [showSavings, setShowSavings] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [excludedCategories, setExcludedCategories] = useState<Set<string>>(new Set());
  const [selectedNodeName, setSelectedNodeName] = useState<string | null>('Total Income');
  const sankeyRef = useRef<HTMLDivElement>(null);
  const { transactions, categories, setTransactions, setCategories, loading } = useData();
  const sankeyData = useSankeyData(transactions, categories, dateRange, showSavings, viewMode, excludedCategories);

  const handleLoadSample = () => {
    setTransactions(getSampleTransactions());
    setCategories(getSampleCategories());
  };

  const handleCategoryClick = (groupName: string) => {
    setSelectedNodeName(groupName);
    sankeyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleExportCSV = () => {
    const rows = transactions
      .filter((t) => t.date >= dateRange.startDate && t.date <= dateRange.endDate)
      .map((t) => ({
        Date: t.date.toLocaleDateString('en-US'),
        Description: t.description || '',
        Category: t.category,
        Account: t.account || '',
        Amount: t.amount.toFixed(2),
      }));
    const csv = Papa.unparse(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions-${dateRange.startDate.toISOString().slice(0, 10)}-to-${dateRange.endDate.toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Transactions exported as CSV');
  };

  const handleExportSVG = (svgEl: SVGSVGElement) => {
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgEl);
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cash-flow-${dateRange.startDate.toISOString().slice(0, 10)}-to-${dateRange.endDate.toISOString().slice(0, 10)}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Sankey diagram exported as SVG');
  };

  const hasData = transactions.length > 0 && categories.length > 0;
  const isDemo = !user && hasData;

  return (
    <>
      {/* Demo Banner */}
      {isDemo && (
        <div className="border-b border-amber-900/50 bg-gradient-to-r from-amber-950/50 to-orange-950/50 backdrop-blur-sm">
          <div className="px-4 sm:px-6 py-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-amber-200">
                    You're viewing demo data. Display your Google Sheets data.
                  </p>
                </div>
              </div>
              <Button
                onClick={() => router.push('/configure')}
                size="sm"
                className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white shadow-lg shadow-teal-500/20 whitespace-nowrap"
              >
                Connect Sheets
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Page Title with Controls */}
      <div className="border-b border-slate-800/50 bg-slate-950/30">
        <div className="px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-white">Cash Flow</h1>
          {hasData ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 hover:border-slate-600 text-sm text-slate-300 hover:text-white transition-colors"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">CSV</span>
              </button>
              <UnassignedTransactions transactions={transactions} dateRange={dateRange} />
              <CategoryExcludeDropdown
                categories={categories}
                excluded={excludedCategories}
                onChange={setExcludedCategories}
              />
              <DateRangeSelector value={dateRange} onChange={setDateRange} />
            </div>
          ) : (
            !user && (
              <Button
                onClick={handleLoadSample}
                size="sm"
                className="bg-gradient-to-r from-teal-500 via-cyan-500 to-purple-500 hover:from-teal-600 hover:via-cyan-600 hover:to-purple-600 text-white shadow-lg shadow-teal-500/20"
              >
                <span className="sm:hidden">Sample</span>
                <span className="hidden sm:inline">Load Sample Data</span>
              </Button>
            )
          )}
        </div>
      </div>

      {/* Page Content */}
      <main className="px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {loading ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
            <SkeletonSankey />
          </div>
        ) : !hasData ? (
          <div className="flex items-center justify-center min-h-[60vh]">
            <Card className="bg-slate-900/50 border-slate-800/50 backdrop-blur-sm p-8 sm:p-12 max-w-2xl text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-teal-500/10 to-purple-500/10 flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-8 h-8 text-teal-400" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white mb-4">No Data Loaded</h2>
              <p className="text-slate-400 mb-6 text-sm sm:text-base">
                {user
                  ? 'No cached data found. Click "Refresh Data" to load your data from Google Sheets.'
                  : 'Get started by loading sample data or configure your Tiller data source to begin visualizing your cash flow.'
                }
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                {!user && (
                  <Button
                    onClick={handleLoadSample}
                    size="lg"
                    className="w-full sm:w-auto bg-gradient-to-r from-teal-500 via-cyan-500 to-purple-500 hover:from-teal-600 hover:via-cyan-600 hover:to-purple-600 text-white shadow-lg shadow-teal-500/20"
                  >
                    Load Sample Data
                  </Button>
                )}
                <Link href="/configure" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="w-full border-slate-700 text-slate-300 hover:bg-slate-800/50 hover:text-white">
                    {user ? 'Refresh Data' : 'Configure Data Source'}
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        ) : (
          <>
            {sankeyData && (() => {
              const totalIncome = sankeyData.nodes
                .filter(node => node.level === 0 && node.type === 'Income' && node.name !== 'Savings')
                .reduce((sum, node) => sum + node.value, 0);

              const spendingLinks = sankeyData.links.filter(link => {
                const targetNode = sankeyData.nodes.find(n => n.id === link.target);
                return targetNode && targetNode.level === 2 && targetNode.name !== 'Savings';
              });

              const totalSpending = spendingLinks.reduce((sum, link) => sum + link.value, 0);
              const periodMetrics = calculatePeriodMetrics(transactions, dateRange);

              const formatDate = (date: Date) =>
                date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
              const periodString = `${formatDate(dateRange.startDate)} - ${formatDate(dateRange.endDate)}`;

              return (
                <>
                  {/* Period Header */}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
                      <TrendingUp className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-white">Your Money Flow</h2>
                      <p className="text-xs sm:text-sm text-slate-400">For the period of {periodString}</p>
                    </div>
                  </div>

                  {/* Income, Spending, Net Summary */}
                  <FlowSummary
                    totalIncome={totalIncome}
                    totalSpending={totalSpending}
                    previousIncome={periodMetrics.previous.income}
                    previousSpending={periodMetrics.previous.spending}
                  />

                  {/* Category Callouts */}
                  <Card className="bg-slate-900/50 border-slate-800/50 backdrop-blur-sm p-4 sm:p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
                        <PieChart className="w-5 h-5 text-white" />
                      </div>
                      <h2 className="text-base sm:text-lg font-semibold text-white">Category Breakdown</h2>
                    </div>
                    <CategoryCallouts data={sankeyData} onCategoryClick={handleCategoryClick} />
                  </Card>

                  {/* Sankey Diagram */}
                  <Card className="bg-slate-900/50 border-slate-800/50 backdrop-blur-sm p-4 sm:p-6" ref={sankeyRef}>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
                          <BarChart3 className="w-5 h-5 text-white" />
                        </div>
                        <h2 className="text-base sm:text-lg font-semibold text-white">Cash Flow Diagram</h2>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex rounded-lg bg-slate-800/50 border border-slate-700/50 p-1 gap-1">
                          {(['all', 'income-only', 'expense-only'] as ViewMode[]).map((m) => (
                            <button
                              key={m}
                              onClick={() => setViewMode(m)}
                              className={`px-2 py-1 rounded-md text-xs font-medium transition-colors ${
                                viewMode === m
                                  ? 'bg-slate-700 text-white'
                                  : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              {m === 'all' ? 'All' : m === 'income-only' ? 'Income' : 'Expenses'}
                            </button>
                          ))}
                        </div>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={showSavings}
                            onChange={(e) => setShowSavings(e.target.checked)}
                            className="w-4 h-4 rounded bg-slate-800 border-slate-700 text-teal-500 focus:ring-teal-500 focus:ring-offset-slate-900"
                          />
                          <span className="text-sm text-slate-300">Show Savings</span>
                        </label>
                      </div>
                    </div>
                    <SankeyDiagram
                      data={sankeyData}
                      transactions={transactions}
                      categories={categories}
                      dateRange={dateRange}
                      width={1200}
                      height={600}
                      externalSelectedNode={selectedNodeName}
                      onNodeSelect={setSelectedNodeName}
                      alwaysShowDetails={true}
                      onExportSVG={handleExportSVG}
                    />
                  </Card>
                </>
              );
            })()}
          </>
        )}
      </main>
    </>
  );
}
