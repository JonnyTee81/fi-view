import { DatePreset } from '@/lib/types/dateRange';

export function getDateRangeForPreset(preset: DatePreset): {
  startDate: Date;
  endDate: Date;
} {
  const today = new Date();
  const endDate = new Date(today);
  let startDate = new Date(today);

  switch (preset) {
    case 'current-month':
      startDate = new Date(today.getFullYear(), today.getMonth(), 1);
      break;
    case 'last-30-days':
      startDate = new Date(today);
      startDate.setDate(today.getDate() - 30);
      break;
    case 'last-3-months':
      startDate = new Date(today);
      startDate.setMonth(today.getMonth() - 3);
      break;
    case 'custom':
      // Return current defaults, will be overridden by user input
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
