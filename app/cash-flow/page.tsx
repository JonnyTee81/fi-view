'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/app/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import SankeyDiagram from '@/app/components/Visualization/SankeyDiagram';
import FlowSummary from '@/app/components/Visualization/FlowSummary';
import CategoryCallouts from '@/app/components/Visualization/CategoryCallouts';
import UnassignedTransactions from '@/app/components/Visualization/UnassignedTransactions';
import DateRangeSelector from '@/app/components/Controls/DateRangeSelector';
import { useData } from '@/app/contexts/DataContext';
import { useDateRange } from '@/hooks/useDateRange';
import { useSankeyData } from '@/hooks/useSankeyData';
import { getSampleTransactions, getSampleCategories } from '@/lib/dataProcessing/sampleData';
import { Button } from '@/app/components/ui/button';
import { Card } from '@/app/components/ui/card';
import { BarChart3, Settings, TrendingUp, PieChart, Filter, AlertCircle, Menu, X, Receipt, Wallet, Info } from 'lucide-react';
import Link from 'next/link';
import UserMenu from '@/app/components/UserMenu';
import SyncStatus from '@/app/components/SyncStatus';
import {
  extractSpreadsheetId,
  listSheets,
  fetchSheetData,
  parseTransactionsFromSheet,
  parseCategoriesFromSheet,
} from '@/lib/googleSheets/supabaseClient';

const navItems = [
  { name: 'Cash Flow', href: '/cash-flow', icon: BarChart3, active: true },
  { name: 'Transactions', href: '#', icon: Receipt, active: false, comingSoon: true },
  { name: 'Budget', href: '#', icon: Wallet, active: false, comingSoon: true },
];

export default function CashFlowPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, signInWithGoogle } = useAuth();
  const { dateRange, setDateRange } = useDateRange();
  const [showSavings, setShowSavings] = useState(true);
  const [selectedNodeName, setSelectedNodeName] = useState<string | null>('Total Income');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sankeyRef = useRef<HTMLDivElement>(null);
  const { transactions, categories, setTransactions, setCategories, saveToCache, setLastSyncTime, loadFromGoogleSheets } = useData();
  const sankeyData = useSankeyData(transactions, categories, dateRange, showSavings);

  // Remove refresh query param after OAuth redirect
  useEffect(() => {
    const refresh = searchParams.get('refresh');
    if (refresh === 'true') {
      router.replace('/cash-flow');
    }
  }, [searchParams, router]);

  const handleLoadSample = () => {
    setTransactions(getSampleTransactions());
    setCategories(getSampleCategories());
  };

  const handleCategoryClick = (groupName: string) => {
    setSelectedNodeName(groupName);
    sankeyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error('Error signing in:', error);
    }
  };

  const handleRefresh = async () => {
    if (!user) return;

    try {
      // Get user's saved Google Sheet settings
      const response = await fetch('/api/user-settings');
      const { data: settings } = await response.json();

      if (!settings?.google_sheet_id) {
        throw new Error('No Google Sheet configured');
      }

      // Fetch sheets to get available sheets
      const sheets = await listSheets(settings.google_sheet_id);

      // Find transactions and categories sheets
      const transactionsSheet = sheets.find((s) =>
        s.name.toLowerCase().includes('transaction')
      );
      const categoriesSheet = sheets.find((s) =>
        s.name.toLowerCase().includes('categor')
      );

      if (!transactionsSheet || !categoriesSheet) {
        throw new Error('Could not find required sheets');
      }

      // Fetch fresh data
      const transactionsData = await fetchSheetData(settings.google_sheet_id, transactionsSheet.name);
      const freshTransactions = parseTransactionsFromSheet(transactionsData);
      setTransactions(freshTransactions);

      const categoriesData = await fetchSheetData(settings.google_sheet_id, categoriesSheet.name);
      const freshCategories = parseCategoriesFromSheet(categoriesData);
      setCategories(freshCategories);

      // Save to cache
      await saveToCache();

      // Update last sync time
      setLastSyncTime(new Date());
    } catch (error) {
      console.error('Error refreshing data:', error);
    }
  };

  const hasData = transactions.length > 0 && categories.length > 0;
  const isDemo = !user && hasData;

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

              {/* Sync Status */}
              <div className="hidden lg:block">
                <SyncStatus onRefresh={handleRefresh} />
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 sm:gap-3 ml-auto">
                {hasData && <UnassignedTransactions transactions={transactions} dateRange={dateRange} />}
                {user ? (
                  <UserMenu />
                ) : (
                  <Button onClick={handleLoadSample} size="sm" className="bg-gradient-to-r from-teal-500 via-cyan-500 to-purple-500 hover:from-teal-600 hover:via-cyan-600 hover:to-purple-600 text-white shadow-lg shadow-teal-500/20">
                    <span className="sm:hidden">Sample</span>
                    <span className="hidden sm:inline">Load Sample Data</span>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </header>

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

        {/* Page Title */}
        <div className="border-b border-slate-800/50 bg-slate-950/30">
          <div className="px-4 sm:px-6 py-4">
            <h1 className="text-2xl font-bold text-white">Cash Flow</h1>
          </div>
        </div>

        {/* Page Content */}
        <main className="px-4 sm:px-6 py-6 sm:py-8 space-y-6">
          {!hasData ? (
            /* Empty State */
            <div className="flex items-center justify-center min-h-[60vh]">
              <Card className="bg-slate-900/50 border-slate-800/50 backdrop-blur-sm p-8 sm:p-12 max-w-2xl text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-teal-500/10 to-purple-500/10 flex items-center justify-center mx-auto mb-6">
                  <AlertCircle className="w-8 h-8 text-teal-400" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white mb-4">No Data Loaded</h2>
                <p className="text-slate-400 mb-6 text-sm sm:text-base">
                  Get started by loading sample data or configure your Tiller data source to begin visualizing your cash flow.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Button onClick={handleLoadSample} size="lg" className="w-full sm:w-auto bg-gradient-to-r from-teal-500 via-cyan-500 to-purple-500 hover:from-teal-600 hover:via-cyan-600 hover:to-purple-600 text-white shadow-lg shadow-teal-500/20">
                    Load Sample Data
                  </Button>
                  <Link href="/configure" className="w-full sm:w-auto">
                    <Button size="lg" variant="outline" className="w-full border-slate-700 text-slate-300 hover:bg-slate-800/50 hover:text-white">
                      Configure Data Source
                    </Button>
                  </Link>
                </div>
              </Card>
            </div>
          ) : (
            <>
              {/* Date Range Controls */}
              <Card className="bg-slate-900/50 border-slate-800/50 backdrop-blur-sm p-4 sm:p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
                    <Filter className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-base sm:text-lg font-semibold text-white">Filter by Date Range</h2>
                </div>
                <DateRangeSelector value={dateRange} onChange={setDateRange} />
              </Card>

              {/* Cash Flow Visualization */}
              {sankeyData && (() => {
                // Calculate totals (excluding Savings)
                const totalIncome = sankeyData.nodes
                  .filter(node => node.level === 0 && node.type === 'Income' && node.name !== 'Savings')
                  .reduce((sum, node) => sum + node.value, 0);

                const spendingLinks = sankeyData.links.filter(link => {
                  const targetNode = sankeyData.nodes.find(n => n.id === link.target);
                  return targetNode && targetNode.level === 2 && targetNode.name !== 'Savings';
                });

                const totalSpending = spendingLinks.reduce((sum, link) => sum + link.value, 0);

                console.log('=== CASH FLOW PAGE SPENDING CALCULATION ===');
                console.log('Date Range Preset:', dateRange.preset);
                console.log('Date Range:', {
                  startDate: dateRange.startDate.toLocaleDateString(),
                  endDate: dateRange.endDate.toLocaleDateString(),
                });
                console.log('Total Income (from nodes):', totalIncome);
                console.log('Spending links count:', spendingLinks.length);

                // Group spending links by source level
                const linksBySourceLevel = {
                  fromLevel0: spendingLinks.filter(l => {
                    const sourceNode = sankeyData.nodes.find(n => n.id === l.source);
                    return sourceNode && sourceNode.level === 0;
                  }),
                  fromLevel1: spendingLinks.filter(l => {
                    const sourceNode = sankeyData.nodes.find(n => n.id === l.source);
                    return sourceNode && sourceNode.level === 1;
                  }),
                };

                console.log('Links from Level 0 (Income) to Level 2:', linksBySourceLevel.fromLevel0.length);
                console.log('Links from Level 1 (Groups) to Level 2:', linksBySourceLevel.fromLevel1.length);
                console.log('Sum from Level 0→2:', linksBySourceLevel.fromLevel0.reduce((s, l) => s + l.value, 0));
                console.log('Sum from Level 1→2:', linksBySourceLevel.fromLevel1.reduce((s, l) => s + l.value, 0));

                console.log('Spending links:', spendingLinks.map(l => {
                  const sourceNode = sankeyData.nodes.find(n => n.id === l.source);
                  return {
                    source: l.source,
                    sourceLevel: sourceNode?.level,
                    target: l.target,
                    value: l.value,
                  };
                }));
                console.log('Total Spending (from ALL links to L2):', totalSpending);
                console.log('Net:', totalIncome - totalSpending);

                // Format date range
                const formatDate = (date: Date) => {
                  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                };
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
                    <Card className="bg-slate-900/50 border-slate-800/50 backdrop-blur-sm p-4 sm:p-6">
                      <FlowSummary totalIncome={totalIncome} totalSpending={totalSpending} />
                    </Card>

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
                      />
                    </Card>
                  </>
                );
              })()}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
