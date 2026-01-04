'use client';

import { PortfolioSummary } from '@/lib/types/portfolio';
import { TrendingUp, Percent, DollarSign, Handshake } from 'lucide-react';

interface PortfolioSummaryCardsProps {
  summary: PortfolioSummary;
}

export default function PortfolioSummaryCards({ summary }: PortfolioSummaryCardsProps) {
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercent = (value: number): string => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  const cards = [
    {
      title: 'Portfolio Value',
      value: formatCurrency(summary.totalValue),
      subtitle: `${formatPercent(summary.rateOfReturn)} return`,
      icon: TrendingUp,
      iconColor: 'text-teal-400',
      iconBg: 'bg-gradient-to-br from-teal-500/20 to-cyan-500/20',
      borderColor: 'border-teal-500/30',
    },
    {
      title: 'Rate of Return',
      value: formatPercent(summary.rateOfReturn),
      subtitle: 'Overall performance',
      icon: Percent,
      iconColor: summary.rateOfReturn >= 0 ? 'text-purple-400' : 'text-red-400',
      iconBg: 'bg-gradient-to-br from-purple-500/20 to-pink-500/20',
      borderColor: 'border-purple-500/30',
    },
    {
      title: 'Total Contributions',
      value: formatCurrency(summary.totalContributions),
      subtitle: 'Your investments',
      icon: DollarSign,
      iconColor: 'text-blue-400',
      iconBg: 'bg-gradient-to-br from-blue-500/20 to-cyan-500/20',
      borderColor: 'border-blue-500/30',
    },
    {
      title: 'Employer Match',
      value: formatCurrency(summary.totalEmployerMatch),
      subtitle: 'Free money!',
      icon: Handshake,
      iconColor: 'text-amber-400',
      iconBg: 'bg-gradient-to-br from-amber-500/20 to-orange-500/20',
      borderColor: 'border-amber-500/30',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div
            key={index}
            className={`relative overflow-hidden bg-slate-900/50 border ${card.borderColor} rounded-lg p-6 hover:border-opacity-50 transition-all hover:shadow-lg group`}
          >
            {/* Gradient background overlay */}
            <div className={`absolute inset-0 ${card.iconBg} opacity-0 group-hover:opacity-100 transition-opacity`}></div>

            <div className="relative z-10">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <p className="text-sm text-slate-400 mb-1">{card.title}</p>
                  <p className="text-2xl font-bold text-white">{card.value}</p>
                </div>
                <div className={`p-2.5 rounded-lg ${card.iconBg} border ${card.borderColor}`}>
                  <Icon className={`w-5 h-5 ${card.iconColor}`} />
                </div>
              </div>
              <p className="text-xs text-slate-500">{card.subtitle}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
