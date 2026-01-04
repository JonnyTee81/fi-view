'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { DateRange, DatePreset } from '@/lib/types/dateRange';
import { getDateRangeForPreset } from '@/lib/utils/dateHelpers';

interface DateRangeContextType {
  dateRange: DateRange;
  setDateRange: (range: DateRange) => void;
  resetDateRange: () => void;
}

const DateRangeContext = createContext<DateRangeContextType | undefined>(undefined);

const DEFAULT_PRESET: DatePreset = 'current-month';

export function DateRangeProvider({ children }: { children: ReactNode }) {
  const [dateRange, setDateRangeState] = useState<DateRange>(() => {
    // Try to load from localStorage on client
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('dateRangePreset');
      const preset = (saved as DatePreset) || DEFAULT_PRESET;
      const initial = getDateRangeForPreset(preset);
      return { ...initial, preset };
    }
    // Fallback for SSR
    const initial = getDateRangeForPreset(DEFAULT_PRESET);
    return { ...initial, preset: DEFAULT_PRESET };
  });

  // Save preset to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined' && dateRange.preset) {
      localStorage.setItem('dateRangePreset', dateRange.preset);
    }
  }, [dateRange.preset]);

  const setDateRange = (range: DateRange) => {
    setDateRangeState(range);
  };

  const resetDateRange = () => {
    const initial = getDateRangeForPreset(DEFAULT_PRESET);
    setDateRangeState({ ...initial, preset: DEFAULT_PRESET });
    if (typeof window !== 'undefined') {
      localStorage.removeItem('dateRangePreset');
    }
  };

  return (
    <DateRangeContext.Provider value={{ dateRange, setDateRange, resetDateRange }}>
      {children}
    </DateRangeContext.Provider>
  );
}

export function useDateRange() {
  const context = useContext(DateRangeContext);
  if (!context) {
    throw new Error('useDateRange must be used within DateRangeProvider');
  }
  return context;
}
