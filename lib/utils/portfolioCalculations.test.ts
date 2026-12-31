import { describe, expect, it } from 'vitest';
import type { BalanceHistoryEntry } from '@/lib/types/portfolio';
import { calculateTotalBalanceAtDate } from './portfolioCalculations';

const requestedDate = new Date('2025-01-15T00:00:00.000Z');

function balance(
  id: string,
  accountName: string,
  date: string,
  amount: number
): BalanceHistoryEntry {
  return {
    id,
    date: new Date(date),
    accountName,
    balance: amount,
    month: date.slice(0, 7),
    week: '2025-W03',
    type: 'Asset',
    class: 'Investment',
    dateAdded: new Date('2025-01-16T00:00:00.000Z'),
  };
}

describe('calculateTotalBalanceAtDate', () => {
  it('selects the latest eligible balance for an account from nonchronological input', () => {
    const history = [
      balance('later', 'Brokerage', '2025-01-10T00:00:00.000Z', 130),
      balance('earlier', 'Brokerage', '2025-01-01T00:00:00.000Z', 100),
    ];

    expect(calculateTotalBalanceAtDate(history, requestedDate)).toBe(130);
  });

  it('is independent of the order of identical historical records', () => {
    const history = [
      balance('jan10', 'Brokerage', '2025-01-10T00:00:00.000Z', 130),
      balance('jan01', 'Brokerage', '2025-01-01T00:00:00.000Z', 100),
    ];

    expect(calculateTotalBalanceAtDate(history, requestedDate)).toBe(
      calculateTotalBalanceAtDate([...history].reverse(), requestedDate)
    );
  });

  it('selects each account’s latest eligible balance independently', () => {
    const history = [
      balance('ira-old', 'IRA', '2025-01-01T00:00:00.000Z', 200),
      balance('brokerage-new', 'Brokerage', '2025-01-12T00:00:00.000Z', 450),
      balance('ira-new', 'IRA', '2025-01-08T00:00:00.000Z', 250),
      balance('brokerage-old', 'Brokerage', '2025-01-03T00:00:00.000Z', 400),
    ];

    expect(calculateTotalBalanceAtDate(history, requestedDate)).toBe(700);
  });

  it('excludes entries after the requested date', () => {
    const history = [
      balance('before', 'Brokerage', '2025-01-10T00:00:00.000Z', 130),
      balance('after', 'Brokerage', '2025-01-20T00:00:00.000Z', 180),
    ];

    expect(calculateTotalBalanceAtDate(history, requestedDate)).toBe(130);
  });

  it('includes an entry exactly on the requested date', () => {
    const history = [
      balance('on-date', 'Brokerage', '2025-01-15T00:00:00.000Z', 150),
    ];

    expect(calculateTotalBalanceAtDate(history, requestedDate)).toBe(150);
  });

  it('returns zero when no entries are eligible', () => {
    const history = [
      balance('after', 'Brokerage', '2025-01-20T00:00:00.000Z', 180),
    ];

    expect(calculateTotalBalanceAtDate(history, requestedDate)).toBe(0);
  });

  it('preserves a newer legitimate zero balance over an older nonzero balance', () => {
    const history = [
      balance('newer-zero', 'Brokerage', '2025-01-10T00:00:00.000Z', 0),
      balance('older-nonzero', 'Brokerage', '2025-01-01T00:00:00.000Z', 180),
    ];

    expect(calculateTotalBalanceAtDate(history, requestedDate)).toBe(0);
    expect(calculateTotalBalanceAtDate([...history].reverse(), requestedDate)).toBe(0);
  });
});
