'use client';

import { useState } from 'react';
import { DatePreset, DateRange } from '@/lib/types/dateRange';
import { getDateRangeForPreset } from '@/lib/utils/dateHelpers';
import { Button } from '@/app/components/ui/button';

interface Props {
  value: DateRange;
  onChange: (range: DateRange) => void;
}

export default function DateRangeSelector({ value, onChange }: Props) {
  const [pendingRange, setPendingRange] = useState<DateRange>(value);

  const presets: { label: string; value: DatePreset }[] = [
    { label: 'Current Month', value: 'current-month' },
    { label: 'Last 30 Days', value: 'last-30-days' },
    { label: 'Last 3 Months', value: 'last-3-months' },
    { label: 'Custom Range', value: 'custom' },
  ];

  const handlePresetChange = (preset: DatePreset) => {
    const range = getDateRangeForPreset(preset);
    const newRange = { ...range, preset };
    setPendingRange(newRange);
    // Apply immediately for presets (including custom to switch to custom mode)
    onChange(newRange);
  };

  const handleApplyCustomRange = () => {
    onChange(pendingRange);
  };

  return (
    <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => (
          <button
            key={preset.value}
            onClick={() => handlePresetChange(preset.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              value.preset === preset.value
                ? 'text-white'
                : 'text-zinc-300'
            }`}
            style={{
              background: value.preset === preset.value ? 'var(--accent-blue)' : '#27272a',
            }}
            onMouseEnter={(e) => {
              if (value.preset !== preset.value) {
                e.currentTarget.style.background = '#3f3f46';
              }
            }}
            onMouseLeave={(e) => {
              if (value.preset !== preset.value) {
                e.currentTarget.style.background = '#27272a';
              }
            }}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {value.preset === 'custom' && (
        <div className="flex items-center gap-2 flex-wrap">
          <input
            type="date"
            value={pendingRange.startDate.toISOString().split('T')[0]}
            onChange={(e) =>
              setPendingRange({
                ...pendingRange,
                startDate: new Date(e.target.value),
              })
            }
            className="px-3 py-2 rounded text-white text-sm"
            style={{ background: '#27272a', border: '1px solid var(--border)' }}
          />
          <span className="text-zinc-400">to</span>
          <input
            type="date"
            value={pendingRange.endDate.toISOString().split('T')[0]}
            onChange={(e) =>
              setPendingRange({
                ...pendingRange,
                endDate: new Date(e.target.value),
              })
            }
            className="px-3 py-2 rounded text-white text-sm"
            style={{ background: '#27272a', border: '1px solid var(--border)' }}
          />
          <Button
            onClick={handleApplyCustomRange}
            size="sm"
            className="bg-gradient-to-r from-teal-500 via-cyan-500 to-purple-500 hover:from-teal-600 hover:via-cyan-600 hover:to-purple-600 text-white shadow-lg shadow-teal-500/20"
          >
            Apply
          </Button>
        </div>
      )}
    </div>
  );
}
