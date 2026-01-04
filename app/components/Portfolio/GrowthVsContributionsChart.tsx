'use client';

import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { BalanceHistoryEntry, PortfolioContribution } from '@/lib/types/portfolio';
import { DateRange } from '@/lib/types/dateRange';

interface GrowthVsContributionsChartProps {
  balanceHistory: BalanceHistoryEntry[];
  contributions: PortfolioContribution[];
  dateRange: DateRange;
}

export default function GrowthVsContributionsChart({
  balanceHistory,
  contributions,
  dateRange,
}: GrowthVsContributionsChartProps) {
  // Process data for chart
  const chartData = useMemo(() => {
    // Get unique dates from balance history
    const dates = Array.from(
      new Set(
        balanceHistory
          .filter(
            entry => entry.date >= dateRange.startDate && entry.date <= dateRange.endDate
          )
          .map(entry => entry.date.toISOString().split('T')[0])
      )
    ).sort();

    // Calculate cumulative contributions for each date
    const cumulativeContributions = new Map<string, number>();
    let runningTotal = 0;

    contributions
      .filter(c => c.date <= dateRange.endDate)
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .forEach(c => {
        runningTotal += c.amount;
        const dateKey = c.date.toISOString().split('T')[0];
        cumulativeContributions.set(dateKey, runningTotal);
      });

    // Calculate total portfolio value and growth for each date
    return dates.map(dateStr => {
      const date = new Date(dateStr);

      // Get total portfolio value on this date
      const accountBalances = new Map<string, number>();
      balanceHistory
        .filter(entry => entry.date <= date)
        .forEach(entry => {
          const existing = accountBalances.get(entry.accountName);
          if (!existing || entry.date > new Date(existing)) {
            accountBalances.set(entry.accountName, entry.balance);
          }
        });

      const totalValue = Array.from(accountBalances.values()).reduce(
        (sum, balance) => sum + balance,
        0
      );

      // Get cumulative contributions up to this date
      let cumulativeContributionAmount = 0;
      for (const [contributionDate, amount] of Array.from(cumulativeContributions.entries())) {
        if (contributionDate <= dateStr) {
          cumulativeContributionAmount = amount;
        } else {
          break;
        }
      }

      // Calculate growth (total value - contributions)
      const growth = totalValue - cumulativeContributionAmount;

      return {
        date: dateStr,
        totalValue,
        contributions: cumulativeContributionAmount,
        growth,
      };
    });
  }, [balanceHistory, contributions, dateRange]);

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

  return (
    <div className="bg-slate-900/50 border border-slate-800/50 rounded-lg p-6">
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white">Portfolio Performance</h3>
        <p className="text-sm text-slate-400 mt-1">
          Growth and contributions over time
        </p>
      </div>

      {/* Chart */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorContributions" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="colorGrowth" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.05} />
              </linearGradient>
            </defs>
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
            <Legend wrapperStyle={{ fontSize: '12px' }} iconType="line" />

            <Area
              type="monotone"
              dataKey="contributions"
              stroke="#3b82f6"
              strokeWidth={2}
              fill="url(#colorContributions)"
              name="Total Contributions"
            />
            <Area
              type="monotone"
              dataKey="growth"
              stroke="#14b8a6"
              strokeWidth={2}
              fill="url(#colorGrowth)"
              name="Investment Growth"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
