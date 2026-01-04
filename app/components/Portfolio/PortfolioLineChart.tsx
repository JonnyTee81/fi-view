'use client';

import { useState, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { BalanceHistoryEntry, PortfolioAccount } from '@/lib/types/portfolio';
import { DateRange } from '@/lib/types/dateRange';

interface PortfolioLineChartProps {
  balanceHistory: BalanceHistoryEntry[];
  accounts: PortfolioAccount[];
  dateRange: DateRange;
}

type ChartView = 'cumulative' | 'individual';

export default function PortfolioLineChart({
  balanceHistory,
  accounts,
  dateRange,
}: PortfolioLineChartProps) {
  const [chartView, setChartView] = useState<ChartView>('cumulative');
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>(
    accounts.map(a => a.accountName)
  );

  // Process data for chart
  const chartData = useMemo(() => {
    // Filter data for date range
    const filteredHistory = balanceHistory.filter(
      entry =>
        entry.date >= dateRange.startDate &&
        entry.date <= dateRange.endDate &&
        selectedAccounts.includes(entry.accountName)
    );

    if (chartView === 'cumulative') {
      // Group by date and sum balances
      const dateMap = new Map<string, number>();

      filteredHistory.forEach(entry => {
        const dateKey = entry.date.toISOString().split('T')[0];
        const current = dateMap.get(dateKey) || 0;
        dateMap.set(dateKey, current + entry.balance);
      });

      return Array.from(dateMap.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([date, total]) => ({
          date,
          total,
        }));
    } else {
      // Individual account view - group by date and account
      const dateMap = new Map<string, Record<string, number>>();

      filteredHistory.forEach(entry => {
        const dateKey = entry.date.toISOString().split('T')[0];
        const dateData = dateMap.get(dateKey) || {};
        dateData[entry.accountName] = entry.balance;
        dateMap.set(dateKey, dateData);
      });

      return Array.from(dateMap.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([date, accountData]) => ({
          date,
          ...accountData,
        }));
    }
  }, [balanceHistory, dateRange, chartView, selectedAccounts]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const accountColors = [
    '#14b8a6', // teal
    '#8b5cf6', // purple
    '#3b82f6', // blue
    '#f59e0b', // amber
    '#ec4899', // pink
  ];

  return (
    <div className="bg-slate-900/50 border border-slate-800/50 rounded-lg p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <h3 className="text-lg font-semibold text-white">Portfolio Balance</h3>

        {/* View Toggle */}
        <div className="flex items-center gap-2">
          <div className="bg-slate-800/50 rounded-lg p-1 inline-flex">
            <button
              onClick={() => setChartView('cumulative')}
              className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                chartView === 'cumulative'
                  ? 'bg-teal-500/20 text-teal-400'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              Cumulative
            </button>
            <button
              onClick={() => setChartView('individual')}
              className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                chartView === 'individual'
                  ? 'bg-teal-500/20 text-teal-400'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              By Account
            </button>
          </div>
        </div>
      </div>

      {/* Account Filter (for individual view) */}
      {chartView === 'individual' && (
        <div className="mb-4 flex flex-wrap gap-2">
          {accounts.map((account, index) => (
            <button
              key={account.id}
              onClick={() => {
                if (selectedAccounts.includes(account.accountName)) {
                  setSelectedAccounts(selectedAccounts.filter(a => a !== account.accountName));
                } else {
                  setSelectedAccounts([...selectedAccounts, account.accountName]);
                }
              }}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                selectedAccounts.includes(account.accountName)
                  ? 'bg-teal-500/20 text-teal-400 border border-teal-500/30'
                  : 'bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:border-slate-600/50'
              }`}
              style={
                selectedAccounts.includes(account.accountName)
                  ? { borderColor: accountColors[index % accountColors.length] + '50' }
                  : undefined
              }
            >
              {account.accountName}
            </button>
          ))}
        </div>
      )}

      {/* Chart */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
            <XAxis
              dataKey="date"
              tickFormatter={formatDate}
              stroke="#64748b"
              style={{ fontSize: '12px' }}
            />
            <YAxis
              tickFormatter={formatCurrency}
              stroke="#64748b"
              style={{ fontSize: '12px' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                fontSize: '12px',
              }}
              labelStyle={{ color: '#e2e8f0' }}
              formatter={(value: number | undefined) => formatCurrency(value || 0)}
              labelFormatter={(label: string) => formatDate(label)}
            />
            <Legend
              wrapperStyle={{ fontSize: '12px' }}
              iconType="line"
            />

            {chartView === 'cumulative' ? (
              <Line
                type="monotone"
                dataKey="total"
                stroke="#14b8a6"
                strokeWidth={2}
                dot={false}
                name="Total Portfolio"
                fillOpacity={0.3}
              />
            ) : (
              selectedAccounts.map((accountName, index) => (
                <Line
                  key={accountName}
                  type="monotone"
                  dataKey={accountName}
                  stroke={accountColors[index % accountColors.length]}
                  strokeWidth={2}
                  dot={false}
                  name={accountName}
                  fillOpacity={0.3}
                />
              ))
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
