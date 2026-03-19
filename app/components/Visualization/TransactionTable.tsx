'use client';

import { useState, useMemo } from 'react';
import { Transaction } from '@/lib/types/transactions';
import { Category } from '@/lib/types/categories';
import { Search, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

interface Props {
  transactions: Transaction[];
  categories: Category[];
  dateRange: { startDate: Date; endDate: Date };
  highlightPeriod?: { startDate: Date; endDate: Date } | null;
}

type SortKey = 'date' | 'description' | 'category' | 'amount';
type SortDir = 'asc' | 'desc';

export default function TransactionTable({ transactions, categories, dateRange, highlightPeriod }: Props) {
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'all' | 'income' | 'expense'>('all');
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.category, c])),
    [categories]
  );

  const filtered = useMemo(() => {
    return transactions
      .filter((t) => {
        if (t.date < dateRange.startDate || t.date > dateRange.endDate) return false;
        const cat = categoryMap.get(t.category);
        if (cat?.hideFromReports || cat?.type === 'Transfer') return false;
        if (viewMode === 'income' && t.amount <= 0) return false;
        if (viewMode === 'expense' && t.amount >= 0) return false;
        if (search) {
          const q = search.toLowerCase();
          return (
            (t.description || '').toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q) ||
            (t.account || '').toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortKey === 'date') cmp = a.date.getTime() - b.date.getTime();
        else if (sortKey === 'description') cmp = (a.description || '').localeCompare(b.description || '');
        else if (sortKey === 'category') cmp = a.category.localeCompare(b.category);
        else if (sortKey === 'amount') cmp = Math.abs(a.amount) - Math.abs(b.amount);
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [transactions, categoryMap, dateRange, viewMode, search, sortKey, sortDir]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir(key === 'date' ? 'desc' : 'asc');
    }
  };

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <ArrowUpDown className="w-3 h-3 text-slate-500" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3 h-3 text-teal-400" />
    ) : (
      <ArrowDown className="w-3 h-3 text-teal-400" />
    );
  };

  const totalIncome = filtered.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const totalExpense = filtered.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search transactions…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-teal-500"
          />
        </div>

        {/* Income / Expense toggle */}
        <div className="flex rounded-lg bg-slate-800/50 border border-slate-700/50 p-1 gap-1">
          {(['all', 'income', 'expense'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setViewMode(m)}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors capitalize ${
                viewMode === m
                  ? m === 'income'
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : m === 'expense'
                    ? 'bg-red-500/20 text-red-400'
                    : 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {m === 'all' ? 'All' : m === 'income' ? 'Income' : 'Expenses'}
            </button>
          ))}
        </div>
      </div>

      {/* Summary row */}
      <div className="flex gap-4 text-sm text-slate-400">
        <span><span className="text-white font-medium">{filtered.length}</span> transactions</span>
        {viewMode !== 'expense' && (
          <span>Income: <span className="text-emerald-400 font-medium">${totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></span>
        )}
        {viewMode !== 'income' && (
          <span>Spent: <span className="text-red-400 font-medium">${totalExpense.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></span>
        )}
      </div>

      {/* Table */}
      <div className="rounded-lg border border-slate-700/50 overflow-hidden">
        {/* Header */}
        <div className="hidden sm:grid grid-cols-12 gap-2 px-4 py-2 bg-slate-800/50 text-xs font-semibold text-slate-400 uppercase tracking-wider">
          <button
            onClick={() => handleSort('date')}
            className="col-span-2 flex items-center gap-1 hover:text-white transition-colors"
          >
            Date <SortIcon col="date" />
          </button>
          <button
            onClick={() => handleSort('description')}
            className="col-span-4 flex items-center gap-1 hover:text-white transition-colors"
          >
            Description <SortIcon col="description" />
          </button>
          <button
            onClick={() => handleSort('category')}
            className="col-span-3 flex items-center gap-1 hover:text-white transition-colors"
          >
            Category <SortIcon col="category" />
          </button>
          <div className="col-span-2 text-slate-500">Account</div>
          <button
            onClick={() => handleSort('amount')}
            className="col-span-1 flex items-center justify-end gap-1 hover:text-white transition-colors"
          >
            <SortIcon col="amount" /> Amt
          </button>
        </div>

        {/* Rows */}
        <div className="divide-y divide-slate-700/30 max-h-[60vh] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No transactions match your filters.</div>
          ) : (
            filtered.map((txn, i) => {
              const cat = categoryMap.get(txn.category);
              const isIncome = txn.amount > 0;
              const inHighlight =
                highlightPeriod &&
                txn.date >= highlightPeriod.startDate &&
                txn.date <= highlightPeriod.endDate;
              return (
                <div
                  key={i}
                  className={`grid grid-cols-1 sm:grid-cols-12 gap-2 px-4 py-3 hover:bg-slate-800/30 transition-colors ${
                    inHighlight ? 'bg-teal-500/5 border-l-2 border-teal-500' : ''
                  }`}
                >
                  {/* Mobile */}
                  <div className="sm:hidden flex justify-between items-start">
                    <div className="flex-1 min-w-0 pr-2">
                      <p className="text-sm text-white font-medium truncate">{txn.description || '—'}</p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {txn.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        {' · '}
                        {txn.category}
                      </p>
                    </div>
                    <span className={`text-sm font-semibold whitespace-nowrap ${isIncome ? 'text-emerald-400' : 'text-white'}`}>
                      {isIncome ? '+' : ''}${Math.abs(txn.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>

                  {/* Desktop */}
                  <div className="hidden sm:block col-span-2 text-sm text-slate-400">
                    {txn.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                  <div className="hidden sm:block col-span-4 text-sm text-white truncate">{txn.description || '—'}</div>
                  <div className="hidden sm:block col-span-3 text-sm">
                    <span className="text-slate-300">{txn.category}</span>
                    {cat?.group && <span className="text-slate-500 text-xs ml-1">· {cat.group}</span>}
                  </div>
                  <div className="hidden sm:block col-span-2 text-sm text-slate-500 truncate">{txn.account || '—'}</div>
                  <div className={`hidden sm:block col-span-1 text-sm font-semibold text-right ${isIncome ? 'text-emerald-400' : 'text-white'}`}>
                    {isIncome ? '+' : ''}${Math.abs(txn.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
