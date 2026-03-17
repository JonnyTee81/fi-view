'use client';

import { useData } from '@/app/contexts/DataContext';
import { useDateRange } from '@/app/contexts/DateRangeContext';
import DateRangeSelector from '@/app/components/Controls/DateRangeSelector';
import TransactionTable from '@/app/components/Visualization/TransactionTable';
import { Card } from '@/app/components/ui/card';
import { SkeletonCard } from '@/app/components/ui/skeleton';
import { Receipt, Download, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import Papa from 'papaparse';

export default function TransactionsPage() {
  const { dateRange, setDateRange } = useDateRange();
  const { transactions, categories, loading } = useData();

  const hasData = transactions.length > 0 && categories.length > 0;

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

  return (
    <>
      {/* Page Title */}
      <div className="border-b border-slate-800/50 bg-slate-950/30">
        <div className="px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-white">Transactions</h1>
          <div className="flex items-center gap-2">
            {hasData && (
              <>
                <button
                  onClick={handleExportCSV}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 hover:border-slate-600 text-sm text-slate-300 hover:text-white transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Export CSV</span>
                </button>
                <DateRangeSelector value={dateRange} onChange={setDateRange} />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="px-4 sm:px-6 py-6 sm:py-8">
        {loading ? (
          <div className="space-y-4">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : !hasData ? (
          <div className="flex items-center justify-center min-h-[60vh]">
            <Card className="bg-slate-900/50 border-slate-800/50 backdrop-blur-sm p-8 sm:p-12 max-w-lg text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-teal-500/10 to-purple-500/10 flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-8 h-8 text-teal-400" />
              </div>
              <h2 className="text-xl font-bold text-white mb-4">No Data Loaded</h2>
              <p className="text-slate-400 mb-6 text-sm">
                Load your data from the Cash Flow page to browse transactions here.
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
          <Card className="bg-slate-900/50 border-slate-800/50 backdrop-blur-sm p-4 sm:p-6">
            <TransactionTable
              transactions={transactions}
              categories={categories}
              dateRange={dateRange}
            />
          </Card>
        )}
      </main>
    </>
  );
}
