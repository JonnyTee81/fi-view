'use client';

import { DatePreset, DateRange } from '@/lib/types/dateRange';
import { getDateRangeForPreset } from '@/lib/utils/dateHelpers';

interface Props {
  value: DateRange;
  onChange: (range: DateRange) => void;
}

export default function DateRangeSelector({ value, onChange }: Props) {
  const presets: { label: string; value: DatePreset }[] = [
    { label: 'Current Month', value: 'current-month' },
    { label: 'Last 30 Days', value: 'last-30-days' },
    { label: 'Last 3 Months', value: 'last-3-months' },
    { label: 'Custom Range', value: 'custom' },
  ];

  const handlePresetChange = (preset: DatePreset) => {
    const range = getDateRangeForPreset(preset);
    onChange({ ...range, preset });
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
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={value.startDate.toISOString().split('T')[0]}
            onChange={(e) =>
              onChange({
                ...value,
                startDate: new Date(e.target.value),
              })
            }
            className="px-3 py-2 rounded text-white text-sm"
            style={{ background: '#27272a', border: '1px solid var(--border)' }}
          />
          <span className="text-zinc-400">to</span>
          <input
            type="date"
            value={value.endDate.toISOString().split('T')[0]}
            onChange={(e) =>
              onChange({
                ...value,
                endDate: new Date(e.target.value),
              })
            }
            className="px-3 py-2 rounded text-white text-sm"
            style={{ background: '#27272a', border: '1px solid var(--border)' }}
          />
        </div>
      )}
    </div>
  );
}
