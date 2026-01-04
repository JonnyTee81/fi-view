'use client';

import { useMemo, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { AssetAllocation, PortfolioAccount, BalanceHistoryEntry } from '@/lib/types/portfolio';

interface AssetAllocationChartProps {
  assetAllocations: AssetAllocation[];
  accounts: PortfolioAccount[];
  balanceHistory: BalanceHistoryEntry[];
}

export default function AssetAllocationChart({
  assetAllocations,
  accounts,
  balanceHistory,
}: AssetAllocationChartProps) {
  const [selectedAccount, setSelectedAccount] = useState<string>('All Accounts');

  // Get current balances for each account
  const accountBalances = useMemo(() => {
    const balances = new Map<string, number>();

    accounts.forEach(account => {
      const latestBalance = balanceHistory
        .filter(entry => entry.accountName === account.accountName)
        .sort((a, b) => b.date.getTime() - a.date.getTime())[0];

      if (latestBalance) {
        balances.set(account.accountName, latestBalance.balance);
      }
    });

    return balances;
  }, [accounts, balanceHistory]);

  // Calculate asset allocation with actual dollar amounts
  const chartData = useMemo(() => {
    let filteredAllocations = assetAllocations;

    // Filter by selected account
    if (selectedAccount !== 'All Accounts') {
      filteredAllocations = assetAllocations.filter(
        a => a.accountName === selectedAccount
      );
    }

    // Group by asset class and calculate total amounts
    const assetClassMap = new Map<string, number>();

    filteredAllocations.forEach(allocation => {
      const accountBalance = accountBalances.get(allocation.accountName) || 0;
      const amount = (allocation.percentage / 100) * accountBalance;
      const current = assetClassMap.get(allocation.assetClass) || 0;
      assetClassMap.set(allocation.assetClass, current + amount);
    });

    // Convert to array and calculate percentages
    const totalAmount = Array.from(assetClassMap.values()).reduce((sum, val) => sum + val, 0);

    return Array.from(assetClassMap.entries())
      .map(([assetClass, amount]) => ({
        name: assetClass,
        value: amount,
        percentage: totalAmount > 0 ? (amount / totalAmount) * 100 : 0,
      }))
      .sort((a, b) => b.value - a.value);
  }, [assetAllocations, selectedAccount, accountBalances]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const COLORS = {
    'US Stocks': '#14b8a6', // teal
    'International Stocks': '#8b5cf6', // purple
    'Bonds': '#3b82f6', // blue
    'Cash': '#f59e0b', // amber
    'Other': '#ec4899', // pink
  };

  const accountOptions = ['All Accounts', ...accounts.map(a => a.accountName)];

  return (
    <div className="bg-slate-900/50 border border-slate-800/50 rounded-lg p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <div>
          <h3 className="text-lg font-semibold text-white">Asset Allocation</h3>
          <p className="text-sm text-slate-400 mt-1">Distribution across asset classes</p>
        </div>

        {/* Account Filter */}
        <select
          value={selectedAccount}
          onChange={e => setSelectedAccount(e.target.value)}
          className="px-3 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-sm text-slate-300 hover:border-slate-600/50 focus:outline-none focus:border-teal-500/50 transition-colors"
        >
          {accountOptions.map(option => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      {/* Chart */}
      <div className="h-80 flex items-center justify-center">
        {chartData.length === 0 ? (
          <p className="text-slate-500 text-sm">No asset allocation data available</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(props: any) => `${props.name}: ${props.payload.percentage.toFixed(1)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[entry.name as keyof typeof COLORS] || COLORS.Other}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
                formatter={(value: number | undefined, name: string | undefined, props: any) => [
                  `${formatCurrency(value || 0)} (${props.payload.percentage.toFixed(1)}%)`,
                  name || '',
                ]}
              />
              <Legend
                wrapperStyle={{ fontSize: '12px' }}
                iconType="circle"
                formatter={(value: string, entry: any) => (
                  <span className="text-slate-300">
                    {value}: {formatCurrency(entry.payload.value)}
                  </span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
