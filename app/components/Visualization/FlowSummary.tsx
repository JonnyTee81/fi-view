'use client';

import { TrendingUp, TrendingDown } from 'lucide-react';

interface FlowSummaryProps {
  totalIncome: number;
  totalSpending: number;
  previousIncome?: number;
  previousSpending?: number;
}

export default function FlowSummary({
  totalIncome,
  totalSpending,
  previousIncome = 0,
  previousSpending = 0
}: FlowSummaryProps) {
  const net = totalIncome - totalSpending;
  const previousNet = previousIncome - previousSpending;
  const savingsRate = totalIncome > 0 ? (net / totalIncome) * 100 : 0;
  const previousSavingsRate = previousIncome > 0 ? (previousNet / previousIncome) * 100 : 0;

  // Calculate percentage changes
  const incomeChange = previousIncome > 0 ? ((totalIncome - previousIncome) / previousIncome) * 100 : 0;
  const spendingChange = previousSpending > 0 ? ((totalSpending - previousSpending) / previousSpending) * 100 : 0;
  const netChange = previousNet !== 0 ? ((net - previousNet) / Math.abs(previousNet)) * 100 : 0;
  const savingsRateChange = savingsRate - previousSavingsRate;

  const formatPercent = (value: number) => {
    const sign = value > 0 ? '+' : '';
    return `${sign}${value.toFixed(1)}%`;
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Income - Teal/Green gradient */}
      <div className="relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-teal-600 via-emerald-600 to-green-700 shadow-lg">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full -ml-12 -mb-12"></div>
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            {previousIncome > 0 && (
              <div className="ml-auto flex items-center gap-1 text-white/90 text-sm font-medium">
                {incomeChange >= 0 ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                {formatPercent(incomeChange)}
              </div>
            )}
          </div>
          <div className="text-white/80 text-sm font-medium mb-1">Total Income</div>
          <div className="text-3xl font-bold text-white">
            ${totalIncome.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          </div>
        </div>
      </div>

      {/* Total Expenses - Red/Pink gradient */}
      <div className="relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-rose-600 via-red-600 to-pink-700 shadow-lg">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full -ml-12 -mb-12"></div>
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-white" />
            </div>
            {previousSpending > 0 && (
              <div className="ml-auto flex items-center gap-1 text-white/90 text-sm font-medium">
                {spendingChange >= 0 ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                {formatPercent(spendingChange)}
              </div>
            )}
          </div>
          <div className="text-white/80 text-sm font-medium mb-1">Total Expenses</div>
          <div className="text-3xl font-bold text-white">
            ${totalSpending.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          </div>
        </div>
      </div>

      {/* Net Savings - Purple/Blue gradient */}
      <div className="relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 shadow-lg">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full -ml-12 -mb-12"></div>
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
              {net >= 0 ? (
                <TrendingUp className="w-5 h-5 text-white" />
              ) : (
                <TrendingDown className="w-5 h-5 text-white" />
              )}
            </div>
            {previousNet !== 0 && (
              <div className="ml-auto flex items-center gap-1 text-white/90 text-sm font-medium">
                {netChange >= 0 ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                {formatPercent(netChange)}
              </div>
            )}
          </div>
          <div className="text-white/80 text-sm font-medium mb-1">Net Savings</div>
          <div className="text-3xl font-bold text-white">
            ${net.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          </div>
        </div>
      </div>

      {/* Savings Rate - Orange/Amber gradient */}
      <div className="relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-amber-600 via-orange-600 to-yellow-700 shadow-lg">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full -ml-12 -mb-12"></div>
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
              {savingsRate >= 0 ? (
                <TrendingUp className="w-5 h-5 text-white" />
              ) : (
                <TrendingDown className="w-5 h-5 text-white" />
              )}
            </div>
            {previousSavingsRate !== 0 && (
              <div className="ml-auto flex items-center gap-1 text-white/90 text-sm font-medium">
                {savingsRateChange >= 0 ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                {formatPercent(savingsRateChange)}
              </div>
            )}
          </div>
          <div className="text-white/80 text-sm font-medium mb-1">Savings Rate</div>
          <div className="text-3xl font-bold text-white">
            {savingsRate.toFixed(1)}%
          </div>
        </div>
      </div>
    </div>
  );
}
