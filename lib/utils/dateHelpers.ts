import { DatePreset } from '@/lib/types/dateRange';

export function getDateRangeForPreset(preset: DatePreset): {
  startDate: Date;
  endDate: Date;
} {
  const today = new Date();
  // Normalize to end of day for endDate (23:59:59.999)
  const endDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999);
  let startDate: Date;

  switch (preset) {
    case 'current-month':
      // First day of current month at midnight
      startDate = new Date(today.getFullYear(), today.getMonth(), 1, 0, 0, 0, 0);
      break;
    case 'last-30-days':
      // 30 days ago at midnight
      const date30DaysAgo = new Date(today);
      date30DaysAgo.setDate(today.getDate() - 30);
      startDate = new Date(date30DaysAgo.getFullYear(), date30DaysAgo.getMonth(), date30DaysAgo.getDate(), 0, 0, 0, 0);
      break;
    case 'last-3-months':
      // 3 months ago at midnight
      const date3MonthsAgo = new Date(today);
      date3MonthsAgo.setMonth(today.getMonth() - 3);
      startDate = new Date(date3MonthsAgo.getFullYear(), date3MonthsAgo.getMonth(), date3MonthsAgo.getDate(), 0, 0, 0, 0);
      break;
    case 'custom':
      // Return current defaults, will be overridden by user input
      startDate = new Date(today.getFullYear(), today.getMonth(), 1, 0, 0, 0, 0);
      break;
  }

  return { startDate, endDate };
}

export function formatDateRange(start: Date, end: Date): string {
  const options: Intl.DateTimeFormatOptions = {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  };
  return `${start.toLocaleDateString('en-US', options)} - ${end.toLocaleDateString('en-US', options)}`;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
