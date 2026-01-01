'use client';

import { useState } from 'react';
import { DatePreset, DateRange } from '@/lib/types/dateRange';
import { getDateRangeForPreset } from '@/lib/utils/dateHelpers';
import { Calendar, ChevronDown } from 'lucide-react';

interface Props {
  value: DateRange;
  onChange: (range: DateRange) => void;
}

export default function DateRangeSelector({ value, onChange }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [pendingRange, setPendingRange] = useState<DateRange>(value);

  const presets: { label: string; value: DatePreset }[] = [
    { label: 'This Month', value: 'current-month' },
    { label: 'Last Month', value: 'last-month' },
    { label: 'Last 3 Months', value: 'last-3-months' },
    { label: 'Custom Range', value: 'custom' },
  ];

  const handlePresetChange = (preset: DatePreset) => {
    const range = getDateRangeForPreset(preset);
    const newRange = { ...range, preset };
    setPendingRange(newRange);
    onChange(newRange);
    if (preset !== 'custom') {
      setIsOpen(false);
    }
  };

  const handleApplyCustomRange = () => {
    onChange(pendingRange);
    setIsOpen(false);
  };

  const getSelectedLabel = () => {
    const selected = presets.find(p => p.value === value.preset);
    return selected?.label || 'Select Period';
  };

  return (
    <div className="relative">
      {/* Compact Dropdown Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 hover:border-slate-600 transition-colors text-sm text-white"
      >
        <Calendar className="w-4 h-4 text-slate-400" />
        <span className="font-medium">{getSelectedLabel()}</span>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />

          {/* Dropdown Content */}
          <div className="absolute top-full right-0 mt-2 z-20 min-w-[280px] rounded-lg bg-slate-900 border border-slate-700/50 shadow-xl overflow-hidden">
            {/* Preset Options */}
            <div className="p-2">
              {presets.map((preset) => (
                <button
                  key={preset.value}
                  onClick={() => handlePresetChange(preset.value)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    value.preset === preset.value
                      ? 'bg-teal-500/10 text-teal-400'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Custom Date Inputs */}
            {value.preset === 'custom' && (
              <div className="border-t border-slate-700/50 p-3 space-y-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">From</label>
                  <input
                    type="date"
                    value={pendingRange.startDate.toISOString().split('T')[0]}
                    onChange={(e) =>
                      setPendingRange({
                        ...pendingRange,
                        startDate: new Date(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 rounded-md bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">To</label>
                  <input
                    type="date"
                    value={pendingRange.endDate.toISOString().split('T')[0]}
                    onChange={(e) =>
                      setPendingRange({
                        ...pendingRange,
                        endDate: new Date(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 rounded-md bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-teal-500"
                  />
                </div>
                <button
                  onClick={handleApplyCustomRange}
                  className="w-full px-3 py-2 rounded-md bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white text-sm font-medium transition-colors"
                >
                  Apply Custom Range
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
