import { Transaction } from '@/lib/types/transactions';
import { DateRange } from '@/lib/types/dateRange';

/**
 * Calculate the previous period's date range based on the current period
 */
export function getPreviousPeriod(currentRange: DateRange): DateRange {
  const { startDate, endDate } = currentRange;

  // Calculate the duration of the current period in milliseconds
  const duration = endDate.getTime() - startDate.getTime();

  // Previous period ends one day before current period starts
  const previousEndDate = new Date(startDate);
  previousEndDate.setDate(previousEndDate.getDate() - 1);
  previousEndDate.setHours(23, 59, 59, 999);

  // Previous period starts the same duration before the previous end date
  const previousStartDate = new Date(previousEndDate.getTime() - duration);
  previousStartDate.setHours(0, 0, 0, 0);

  return {
    startDate: previousStartDate,
    endDate: previousEndDate,
    preset: 'custom' // Previous period is always custom
  };
}

/**
 * Calculate total income for a given period
 */
export function calculateIncome(transactions: Transaction[], dateRange: DateRange): number {
  return transactions
    .filter(t => {
      const txDate = new Date(t.date);
      return txDate >= dateRange.startDate &&
             txDate <= dateRange.endDate &&
             t.amount > 0;
    })
    .reduce((sum, t) => sum + t.amount, 0);
}

/**
 * Calculate total spending (absolute value of negative transactions) for a given period
 */
export function calculateSpending(transactions: Transaction[], dateRange: DateRange): number {
  return Math.abs(
    transactions
      .filter(t => {
        const txDate = new Date(t.date);
        return txDate >= dateRange.startDate &&
               txDate <= dateRange.endDate &&
               t.amount < 0;
      })
      .reduce((sum, t) => sum + t.amount, 0)
  );
}

/**
 * Calculate metrics for both current and previous periods
 */
export function calculatePeriodMetrics(
  transactions: Transaction[],
  currentRange: DateRange
) {
  const previousRange = getPreviousPeriod(currentRange);

  const currentIncome = calculateIncome(transactions, currentRange);
  const currentSpending = calculateSpending(transactions, currentRange);
  const previousIncome = calculateIncome(transactions, previousRange);
  const previousSpending = calculateSpending(transactions, previousRange);

  return {
    current: {
      income: currentIncome,
      spending: currentSpending
    },
    previous: {
      income: previousIncome,
      spending: previousSpending
    }
  };
}
