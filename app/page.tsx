'use client';

import { useState, useRef } from 'react';
import Sidebar from '@/app/components/Layout/Sidebar';
import Header from '@/app/components/Layout/Header';
import CSVUploader from '@/app/components/DataInput/CSVUploader';
import GoogleSheetsConnector from '@/app/components/DataInput/GoogleSheetsConnector';
import SankeyDiagram from '@/app/components/Visualization/SankeyDiagram';
import FlowSummary from '@/app/components/Visualization/FlowSummary';
import CategoryCallouts from '@/app/components/Visualization/CategoryCallouts';
import UnassignedTransactions from '@/app/components/Visualization/UnassignedTransactions';
import DateRangeSelector from '@/app/components/Controls/DateRangeSelector';
import { useCSVParser } from '@/hooks/useCSVParser';
import { useDateRange } from '@/hooks/useDateRange';
import { useSankeyData } from '@/hooks/useSankeyData';
import { getSampleTransactions, getSampleCategories } from '@/lib/dataProcessing/sampleData';

export default function Dashboard() {
  const { dateRange, setDateRange } = useDateRange();
  const [showSavings, setShowSavings] = useState(true);
  const [selectedNodeName, setSelectedNodeName] = useState<string | null>(null);
  const sankeyRef = useRef<HTMLDivElement>(null);
  const {
    transactions,
    categories,
    loadTransactions,
    loadCategories,
    setTransactions,
    setCategories,
    errors,
  } = useCSVParser();
  const sankeyData = useSankeyData(transactions, categories, dateRange, showSavings);

  const handleLoadSample = () => {
    setTransactions(getSampleTransactions());
    setCategories(getSampleCategories());
  };

  const handleCategoryClick = (groupName: string) => {
    // Set the selected node to trigger the pie chart display
    setSelectedNodeName(groupName);
    // Scroll to Sankey diagram
    sankeyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const hasData = transactions.length > 0 && categories.length > 0;

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--background)' }}>
      <Sidebar />

      <main className="flex-1 overflow-y-auto">
        <Header
          onLoadSampleData={handleLoadSample}
          alertComponent={hasData ? <UnassignedTransactions transactions={transactions} dateRange={dateRange} /> : null}
        />

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Date Range Controls */}
          <div className="card">
            <DateRangeSelector value={dateRange} onChange={setDateRange} />
          </div>

          {/* Data Loading Section */}
          {!hasData && (
            <div className="card">
              <h2 className="text-lg font-semibold text-white mb-4">
                Load Your Tiller Data
              </h2>

              {/* Google Sheets Integration */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-zinc-300 mb-3">Option 1: Connect to Google Sheets</h3>
                <GoogleSheetsConnector
                  onTransactionsLoaded={setTransactions}
                  onCategoriesLoaded={setCategories}
                  onError={(error) => {
                    const currentErrors = errors.slice();
                    currentErrors.push(error);
                    // Note: This won't work without updating useCSVParser hook
                    console.error(error);
                  }}
                />
              </div>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full" style={{ borderTop: '1px solid var(--border)' }}></div>
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-2 text-zinc-500" style={{ background: 'var(--card-bg)' }}>OR</span>
                </div>
              </div>

              {/* CSV Upload */}
              <div>
                <h3 className="text-sm font-semibold text-zinc-300 mb-3">Option 2: Upload CSV Files</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <CSVUploader
                    label="Transactions CSV"
                    onUpload={loadTransactions}
                    instructions="Upload your Transactions sheet with columns: Date, Category, Amount"
                  />
                  <CSVUploader
                    label="Categories CSV"
                    onUpload={loadCategories}
                    instructions="Upload your Categories sheet with columns: Category, Group, Type, Hide from Reports"
                  />
                </div>
              </div>

              {errors.length > 0 && (
                <div className="mt-4 p-3 rounded-lg" style={{ background: '#7f1d1d', border: '1px solid #991b1b' }}>
                  <div className="text-sm text-red-300 font-semibold mb-1">Errors:</div>
                  {errors.map((error, i) => (
                    <div key={i} className="text-sm text-red-200">
                      • {error}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Cash Flow Visualization */}
          {hasData && sankeyData && (() => {
            // Calculate totals (excluding Savings)
            const totalIncome = sankeyData.nodes
              .filter(node => node.level === 0 && node.type === 'Income' && node.name !== 'Savings')
              .reduce((sum, node) => sum + node.value, 0);

            const totalSpending = sankeyData.links
              .filter(link => {
                const targetNode = sankeyData.nodes.find(n => n.id === link.target);
                return targetNode && targetNode.level === 2 && targetNode.name !== 'Savings';
              })
              .reduce((sum, link) => sum + link.value, 0);

            // Format date range
            const formatDate = (date: Date) => {
              return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            };
            const periodString = `${formatDate(dateRange.startDate)} - ${formatDate(dateRange.endDate)}`;

            return (
              <>
                {/* Sticky Period Header */}
                <div className="sticky top-0 z-10 py-3 px-6 -mx-6" style={{ background: 'var(--background)', borderBottom: '1px solid var(--border)' }}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-semibold text-white mb-1">Your Money Flow</h2>
                      <p className="text-sm text-zinc-400">For the period of {periodString}</p>
                    </div>
                  </div>
                </div>

                {/* Income, Spending, Net Summary */}
                <div className="card">
                  <FlowSummary totalIncome={totalIncome} totalSpending={totalSpending} />
                </div>

                {/* Category Callouts */}
                <div className="card">
                  <h3 className="text-lg font-semibold text-white mb-4">Spending by Category</h3>
                  <CategoryCallouts data={sankeyData} onCategoryClick={handleCategoryClick} />
                </div>

                {/* Sankey Diagram */}
                <div className="card" ref={sankeyRef}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white">Cash Flow Diagram</h3>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showSavings}
                        onChange={(e) => setShowSavings(e.target.checked)}
                        className="w-4 h-4 rounded"
                        style={{ accentColor: 'var(--accent-green)' }}
                      />
                      <span className="text-sm text-zinc-300">Show Savings</span>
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
                  />
                </div>
              </>
            );
          })()}
        </div>
      </main>
    </div>
  );
}
