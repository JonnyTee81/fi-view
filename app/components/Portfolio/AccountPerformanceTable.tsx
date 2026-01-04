'use client';

import { useState, useMemo } from 'react';
import { AccountPerformance } from '@/lib/types/portfolio';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

interface AccountPerformanceTableProps {
  performance: AccountPerformance[];
}

type SortKey = keyof AccountPerformance;
type SortDirection = 'asc' | 'desc';

export default function AccountPerformanceTable({ performance }: AccountPerformanceTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('currentBalance');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const sortedData = useMemo(() => {
    return [...performance].sort((a, b) => {
      const aValue = a[sortKey];
      const bValue = b[sortKey];

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
      }

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      return 0;
    });
  }, [performance, sortKey, sortDirection]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDirection('desc');
    }
  };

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

  const SortIcon = ({ columnKey }: { columnKey: SortKey }) => {
    if (sortKey !== columnKey) {
      return <ArrowUpDown className="w-3 h-3 text-slate-500" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="w-3 h-3 text-teal-400" />
    ) : (
      <ArrowDown className="w-3 h-3 text-teal-400" />
    );
  };

  const columns: Array<{
    key: SortKey;
    label: string;
    align?: 'left' | 'right';
    format?: (value: any) => string;
  }> = [
    { key: 'accountName', label: 'Account', align: 'left' },
    { key: 'currentBalance', label: 'Current Balance', align: 'right', format: formatCurrency },
    { key: 'contributions', label: 'Contributions', align: 'right', format: formatCurrency },
    { key: 'employerMatch', label: 'Employer Match', align: 'right', format: formatCurrency },
    { key: 'growth', label: 'Growth', align: 'right', format: formatCurrency },
    { key: 'rateOfReturn', label: 'ROI', align: 'right', format: formatPercent },
    { key: 'taxTreatment', label: 'Tax Treatment', align: 'left' },
  ];

  return (
    <div className="bg-slate-900/50 border border-slate-800/50 rounded-lg p-6">
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white">Account Performance</h3>
        <p className="text-sm text-slate-400 mt-1">
          Detailed breakdown of each investment account
        </p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800">
              {columns.map(column => (
                <th
                  key={column.key}
                  className={`pb-3 text-xs font-medium text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-300 transition-colors ${
                    column.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                  onClick={() => handleSort(column.key)}
                >
                  <div
                    className={`flex items-center gap-1 ${
                      column.align === 'right' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <span>{column.label}</span>
                    <SortIcon columnKey={column.key} />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedData.map((row, index) => (
              <tr
                key={row.accountName}
                className={`border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors ${
                  index === sortedData.length - 1 ? 'border-b-0' : ''
                }`}
              >
                {columns.map(column => {
                  const value = row[column.key];
                  const formattedValue = column.format
                    ? column.format(value)
                    : String(value);

                  return (
                    <td
                      key={column.key}
                      className={`py-4 text-sm ${
                        column.align === 'right' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {column.key === 'accountName' ? (
                        <span className="font-medium text-white">{formattedValue}</span>
                      ) : column.key === 'growth' || column.key === 'rateOfReturn' ? (
                        <span
                          className={
                            typeof value === 'number' && value >= 0
                              ? 'text-teal-400'
                              : 'text-red-400'
                          }
                        >
                          {formattedValue}
                        </span>
                      ) : column.key === 'taxTreatment' ? (
                        <span
                          className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                            value === 'Tax-Advantaged'
                              ? 'bg-teal-500/20 text-teal-400'
                              : 'bg-purple-500/20 text-purple-400'
                          }`}
                        >
                          {formattedValue}
                        </span>
                      ) : (
                        <span className="text-slate-300">{formattedValue}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
