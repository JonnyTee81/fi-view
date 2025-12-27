'use client';

import { useState } from 'react';
import { SankeyData } from '@/lib/types/sankey';

interface CategoryCalloutsProps {
  data: SankeyData;
  onCategoryClick?: (groupName: string) => void;
}

export default function CategoryCallouts({ data, onCategoryClick }: CategoryCalloutsProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  // Calculate totals by expense group (level 1 nodes, excluding Savings)
  const groupTotals = new Map<string, number>();
  data.nodes
    .filter(node => node.level === 1 && node.type === 'Expense' && node.name !== 'Savings')
    .forEach(node => {
      const groupTotal = data.links
        .filter(link => link.target === node.id)
        .reduce((sum, link) => sum + link.value, 0);
      groupTotals.set(node.name, groupTotal);
    });

  // Expanded color palette
  const getGroupColor = (groupName: string, index: number): string => {
    const colorPalette = [
      '#6366f1', // indigo
      '#ec4899', // pink
      '#8b5cf6', // purple
      '#14b8a6', // teal
      '#f59e0b', // amber
      '#3b82f6', // blue
      '#10b981', // emerald
      '#f97316', // orange
      '#06b6d4', // cyan
      '#a855f7', // violet
      '#84cc16', // lime
      '#f43f5e', // rose
      '#0ea5e9', // sky
      '#d946ef', // fuchsia
      '#eab308', // yellow
    ];

    const predefinedColors: Record<string, string> = {
      'Bills': '#6366f1',
      'Investments': '#3b82f6',
      'Shopping': '#ec4899',
      'Food & Drink': '#8b5cf6',
      'Entertainment': '#14b8a6',
    };

    return predefinedColors[groupName] || colorPalette[index % colorPalette.length];
  };

  const sortedGroups = Array.from(groupTotals.entries()).sort((a, b) => b[1] - a[1]);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-white">Spending by Category</h3>
          <span className="text-xs text-zinc-500">({sortedGroups.length} categories)</span>
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-xs text-zinc-400 hover:text-white transition-colors flex items-center gap-1"
        >
          {isExpanded ? '▼ Collapse' : '▶ Expand'}
        </button>
      </div>

      {isExpanded && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {sortedGroups.map(([groupName, amount], index) => (
            <div
              key={groupName}
              className="p-3 rounded-lg cursor-pointer transition-all hover:scale-105"
              style={{ background: 'var(--card-bg)', border: '1px solid var(--border)' }}
              onClick={() => onCategoryClick?.(groupName)}
            >
              <div className="text-xs text-zinc-400 mb-1">{groupName}</div>
              <div className="text-lg font-semibold" style={{ color: getGroupColor(groupName, index) }}>
                ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>
          ))}
        </div>
      )}

      {!isExpanded && (
        <div className="text-sm text-zinc-500 italic">
          Click "Expand" to view category breakdown
        </div>
      )}
    </div>
  );
}
