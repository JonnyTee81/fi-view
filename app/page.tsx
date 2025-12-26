'use client';

import Sidebar from '@/app/components/Layout/Sidebar';
import Header from '@/app/components/Layout/Header';
import CSVUploader from '@/app/components/DataInput/CSVUploader';
import SankeyDiagram from '@/app/components/Visualization/SankeyDiagram';
import FlowSummary from '@/app/components/Visualization/FlowSummary';
import DateRangeSelector from '@/app/components/Controls/DateRangeSelector';
import { useCSVParser } from '@/hooks/useCSVParser';
import { useDateRange } from '@/hooks/useDateRange';
import { useSankeyData } from '@/hooks/useSankeyData';
import { getSampleTransactions, getSampleCategories } from '@/lib/dataProcessing/sampleData';

export default function Dashboard() {
  const { dateRange, setDateRange } = useDateRange();
  const {
    transactions,
    categories,
    loadTransactions,
    loadCategories,
    setTransactions,
    setCategories,
    errors,
  } = useCSVParser();
  const sankeyData = useSankeyData(transactions, categories, dateRange);

  const handleLoadSample = () => {
    setTransactions(getSampleTransactions());
    setCategories(getSampleCategories());
  };

  const hasData = transactions.length > 0 && categories.length > 0;

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--background)' }}>
      <Sidebar />

      <main className="flex-1 overflow-y-auto">
        <Header onLoadSampleData={handleLoadSample} />

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Date Range Controls */}
          <div className="card">
            <DateRangeSelector value={dateRange} onChange={setDateRange} />
          </div>

          {/* CSV Upload Section */}
          {!hasData && (
            <div className="card">
              <h2 className="text-lg font-semibold text-white mb-4">
                Load Your Tiller Data
              </h2>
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

          {/* Sankey Diagram with Summary */}
          {hasData && sankeyData && (
            <div className="card">
              <FlowSummary data={sankeyData} dateRange={dateRange} />
              <div className="mt-6">
                <SankeyDiagram data={sankeyData} width={1200} height={600} />
              </div>
            </div>
          )}

          {/* Placeholder sections for future features */}
          {hasData && (
            <div className="grid md:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="text-lg font-semibold text-white mb-4">Budget Trends</h3>
                <div className="h-48 flex items-center justify-center text-zinc-500">
                  Coming soon
                </div>
              </div>
              <div className="card">
                <h3 className="text-lg font-semibold text-white mb-4">Budget Insights</h3>
                <div className="h-48 flex items-center justify-center text-zinc-500">
                  Coming soon
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
