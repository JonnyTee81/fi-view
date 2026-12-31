import { describe, expect, it } from 'vitest';
import { vi } from 'vitest';
import {
  applyCacheResult,
  loadAndApplyCache,
  parseCacheResponse,
  shouldInitializeFromGoogleSheets,
} from './DataContext';

const transactionPayload = {
  date: '2025-01-01',
  description: 'Synthetic transaction',
  category: 'Expense',
  amount: '-10',
  account: 'Checking',
};

const categoryPayload = {
  category: 'Expense',
  group_name: 'Expenses',
  type: 'Expense',
  hide_from_reports: false,
};

function loadAndApply(
  transactions: unknown[],
  categories: unknown[]
) {
  const setTransactions = vi.fn();
  const setCategories = vi.fn();
  const result = applyCacheResult(
    parseCacheResponse({ transactions, categories }),
    setTransactions,
    setCategories
  );

  return { result, setTransactions, setCategories };
}

describe('cache initialization fallback', () => {
  it.each([
    ['transactions and categories present', [transactionPayload], [categoryPayload], 'loaded', false],
    ['transactions present and categories empty', [transactionPayload], [], 'loaded', false],
    ['transactions empty and categories present', [], [categoryPayload], 'empty', true],
    ['both datasets empty', [], [], 'empty', true],
  ])('classifies %s using the production parser and state application', (_label, transactions, categories, expectedResult, shouldFallback) => {
    const applied = loadAndApply(transactions, categories);

    expect(applied.result).toBe(expectedResult);
    expect(shouldInitializeFromGoogleSheets(applied.result)).toBe(shouldFallback);
    expect(applied.setTransactions).toHaveBeenCalledOnce();
    expect(applied.setCategories).toHaveBeenCalledOnce();
  });

  it.each([
    ['missing transactions', { categories: [categoryPayload] }],
    ['missing categories', { transactions: [transactionPayload] }],
    ['null transactions', { transactions: null, categories: [] }],
    ['incorrectly typed categories', { transactions: [], categories: {} }],
  ])('rejects %s before any state application', (_label, payload) => {
    const setTransactions = vi.fn();
    const setCategories = vi.fn();

    expect(() => applyCacheResult(
      parseCacheResponse(payload),
      setTransactions,
      setCategories
    )).toThrow();
    expect(setTransactions).not.toHaveBeenCalled();
    expect(setCategories).not.toHaveBeenCalled();
  });

  it('preserves prior state after retries are exhausted', async () => {
    const setTransactions = vi.fn();
    const setCategories = vi.fn();
    const setLastSyncTime = vi.fn();

    const result = await loadAndApplyCache({
      readCache: async () => {
        throw new Error('synthetic cache failure');
      },
      readSettings: async () => null,
      setTransactions,
      setCategories,
      setLastSyncTime,
    });

    expect(result).toBe('failed');
    expect(setTransactions).not.toHaveBeenCalled();
    expect(setCategories).not.toHaveBeenCalled();
    expect(shouldInitializeFromGoogleSheets(result)).toBe(false);
  });
});
