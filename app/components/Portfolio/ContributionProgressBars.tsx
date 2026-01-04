'use client';

import { ContributionProgress } from '@/lib/types/portfolio';

interface ContributionProgressBarsProps {
  progress: ContributionProgress[];
}

export default function ContributionProgressBars({ progress }: ContributionProgressBarsProps) {
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getProgressColor = (percentage: number): string => {
    if (percentage >= 100) return 'bg-teal-500';
    if (percentage >= 75) return 'bg-blue-500';
    if (percentage >= 50) return 'bg-purple-500';
    if (percentage >= 25) return 'bg-amber-500';
    return 'bg-slate-500';
  };

  const getMatchColor = (accountType: string): string => {
    return accountType === '401k' ? 'bg-amber-400' : 'bg-slate-400';
  };

  return (
    <div className="bg-slate-900/50 border border-slate-800/50 rounded-lg p-6">
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white">
          {progress[0]?.year || new Date().getFullYear()} Contribution Progress
        </h3>
        <p className="text-sm text-slate-400 mt-1">
          Track your contributions against IRS limits
        </p>
      </div>

      {/* Progress Bars */}
      <div className="space-y-6">
        {progress.map(item => {
          const userPercentage = Math.min((item.userContribution / item.limit) * 100, 100);
          const matchPercentage = item.employerMatch > 0
            ? Math.min((item.employerMatch / item.limit) * 100, 20) // Cap visual display at 20%
            : 0;

          return (
            <div key={item.accountType} className="space-y-3">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-white">{item.accountType}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Limit: {formatCurrency(item.limit)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-white">
                    {formatCurrency(item.userContribution)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.remainingContribution > 0
                      ? `${formatCurrency(item.remainingContribution)} remaining`
                      : 'Limit reached!'}
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="relative h-8 bg-slate-800 rounded-lg overflow-hidden">
                {/* User Contribution Bar */}
                <div
                  className={`absolute left-0 top-0 h-full ${getProgressColor(
                    userPercentage
                  )} transition-all duration-500 flex items-center justify-center`}
                  style={{ width: `${userPercentage}%` }}
                >
                  {userPercentage > 15 && (
                    <span className="text-xs font-semibold text-white px-2">
                      {userPercentage.toFixed(1)}%
                    </span>
                  )}
                </div>

                {/* Percentage Label (if bar too small) */}
                {userPercentage <= 15 && userPercentage > 0 && (
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-300">
                    {userPercentage.toFixed(1)}%
                  </span>
                )}
              </div>

              {/* Employer Match (if applicable) */}
              {item.employerMatch > 0 && (
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded ${getMatchColor(item.accountType)}`}></div>
                    <span className="text-slate-400">Employer Match</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-amber-400 font-semibold">
                      {formatCurrency(item.employerMatch)}
                    </span>
                    <span className="text-slate-500">
                      ({((item.employerMatch / item.userContribution) * 100).toFixed(0)}% of your
                      contribution)
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-6 pt-4 border-t border-slate-800">
        <div className="flex flex-wrap gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-slate-500"></div>
            <span>0-25%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-amber-500"></div>
            <span>25-50%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-purple-500"></div>
            <span>50-75%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-blue-500"></div>
            <span>75-100%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-teal-500"></div>
            <span>100%+</span>
          </div>
        </div>
      </div>
    </div>
  );
}
