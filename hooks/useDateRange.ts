import { useState } from 'react';
import { DateRange } from '@/lib/types/dateRange';
import { getDateRangeForPreset } from '@/lib/utils/dateHelpers';

export function useDateRange() {
  const [dateRange, setDateRange] = useState<DateRange>(() => {
    const initial = getDateRangeForPreset('current-month');
    return { ...initial, preset: 'current-month' };
  });

  return { dateRange, setDateRange };
}
