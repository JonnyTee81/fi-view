import { beforeEach, describe, expect, it, vi } from 'vitest';

const USER_ID = 'user-a';
const OTHER_USER_ID = 'user-b';

type Row = {
  id: string;
  user_id: string;
  date?: string;
  amount?: number;
  category?: string;
  group_name?: string;
  type?: string;
  hide_from_reports?: boolean;
};

type Table = 'cached_transactions' | 'cached_categories';
type MockConfig = {
  transactions: Row[];
  categories: Row[];
  responseCap: number;
  authenticated?: boolean;
  failure?: { table: Table; start: number; message: string };
  repeatFirstPageAfter?: number;
  omitFirstCount?: boolean;
  exactCountRequests?: number;
};

const makeTransactions = (count: number, userId = USER_ID): Row[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `transaction-${String(index).padStart(4, '0')}`,
    user_id: userId,
    date: new Date(Date.UTC(2025, 0, 1 + (index % 3))).toISOString().slice(0, 10),
    amount: index + 1,
  }));

const makeCategories = (count: number, userId = USER_ID): Row[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `category-${String(index).padStart(4, '0')}`,
    user_id: userId,
    category: `Category ${index}`,
    group_name: 'Expenses',
    type: 'Expense',
    hide_from_reports: false,
  }));

let mockConfig: MockConfig;

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}));

import { createClient } from '@/lib/supabase/server';
import { GET } from './route';

function createQueryBuilder(table: Table) {
  let start = 0;
  let end = Number.MAX_SAFE_INTEGER;
  let userId: string | undefined;
  const orders: Array<{ column: string; ascending: boolean }> = [];

  const builder = {
    select: vi.fn((_columns: string, options?: { count?: string }) => {
      if (options?.count === 'exact') {
        mockConfig.exactCountRequests = (mockConfig.exactCountRequests ?? 0) + 1;
      }
      return builder;
    }),
    eq: vi.fn((column: string, value: string) => {
      if (column === 'user_id') userId = value;
      return builder;
    }),
    order: vi.fn((column: string, options: { ascending: boolean }) => {
      orders.push({ column, ascending: options.ascending });
      return builder;
    }),
    range: vi.fn((nextStart: number, nextEnd: number) => {
      start = nextStart;
      end = nextEnd;
      return builder;
    }),
    then: (resolve: (value: unknown) => unknown) => {
      const configuredRows = table === 'cached_transactions'
        ? mockConfig.transactions
        : mockConfig.categories;
      const rows = configuredRows
        .filter((row) => row.user_id === userId)
        .sort((left, right) => {
          for (const order of orders) {
            const leftValue = left[order.column as keyof Row] ?? '';
            const rightValue = right[order.column as keyof Row] ?? '';
            const comparison = String(leftValue).localeCompare(String(rightValue));
            if (comparison !== 0) return order.ascending ? comparison : -comparison;
          }
          return 0;
        });

      const configuredFailure = mockConfig.failure;
      if (configuredFailure?.table === table && configuredFailure.start === start) {
        return Promise.resolve({
          data: null,
          error: { message: configuredFailure.message },
          count: rows.length,
        }).then(resolve);
      }

      const pageStart = mockConfig.repeatFirstPageAfter !== undefined && start >= mockConfig.repeatFirstPageAfter
        ? 0
        : start;
      const page = rows.slice(pageStart, Math.min(end + 1, pageStart + mockConfig.responseCap));
      return Promise.resolve({
        data: page,
        error: null,
        count: mockConfig.omitFirstCount && start === 0 ? null : rows.length,
      }).then(resolve);
    },
  };

  return builder;
}

function configureClient(config: MockConfig) {
  mockConfig = config;
  vi.mocked(createClient).mockResolvedValue({
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: config.authenticated === false ? null : { id: USER_ID } },
      }),
    },
    from: vi.fn((table: Table) => createQueryBuilder(table)),
  } as never);
}

describe('GET /api/cache-data', () => {
  beforeEach(() => {
    configureClient({ transactions: [], categories: [], responseCap: 500 });
  });

  it.each([
    ['empty', 0, 0],
    ['one-row', 1, 1],
    ['sub-page', 7, 3],
    ['exactly full', 500, 500],
    ['page-plus-one', 501, 501],
    ['exact multiple pages', 1_000, 1_000],
  ])('retrieves %s transaction and category datasets', async (_label, transactionCount, categoryCount) => {
    configureClient({
      transactions: makeTransactions(transactionCount),
      categories: makeCategories(categoryCount),
      responseCap: 500,
    });

    const response = await GET();
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.transactions).toHaveLength(transactionCount);
    expect(payload.categories).toHaveLength(categoryCount);
  });

  it('retrieves every row exactly once under a lower server response cap', async () => {
    const transactions = makeTransactions(2_601);
    const categories = makeCategories(1_003);
    configureClient({ transactions, categories, responseCap: 2 });

    const response = await GET();
    const payload = await response.json();
    const expectedTransactions = [...transactions].sort((left, right) => {
      const dateComparison = String(right.date).localeCompare(String(left.date));
      return dateComparison || String(left.id).localeCompare(String(right.id));
    });

    expect(payload.transactions.map((row: Row) => row.id)).toEqual(expectedTransactions.map((row) => row.id));
    expect(new Set(payload.transactions.map((row: Row) => row.id)).size).toBe(2_601);
    expect(payload.categories.map((row: Row) => row.id)).toEqual(categories.map((row) => row.id));
    expect(payload.transactions.reduce((sum: number, row: Row) => sum + (row.amount ?? 0), 0)).toBe(
      transactions.reduce((sum, row) => sum + (row.amount ?? 0), 0)
    );
    expect(mockConfig.exactCountRequests).toBe(2);
  });

  it('fails when the first page does not provide an exact total count', async () => {
    configureClient({
      transactions: makeTransactions(1),
      categories: makeCategories(1),
      responseCap: 500,
      omitFirstCount: true,
    });

    const response = await GET();

    expect(response.status).toBe(500);
    expect((await response.json()).error).toContain('Unable to determine the complete');
  });

  it('keeps tied-date transaction and category ordering deterministic across reads', async () => {
    const transactions = makeTransactions(7).reverse();
    const categories = makeCategories(7).reverse();
    configureClient({ transactions, categories, responseCap: 2 });

    const first = await GET();
    const second = await GET();

    expect(await first.json()).toEqual(await second.json());
  });

  it.each([
    ['transaction', 'cached_transactions'],
    ['category', 'cached_categories'],
  ] as const)('returns no partial payload when an intermediate %s page fails', async (_label, table) => {
    configureClient({
      transactions: makeTransactions(501),
      categories: makeCategories(501),
      responseCap: 500,
      failure: { table, start: 500, message: `${table} page failed` },
    });

    const response = await GET();

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: `${table} page failed` });
  });

  it('fails safely when a page repeats prior rows instead of advancing', async () => {
    configureClient({
      transactions: makeTransactions(2),
      categories: makeCategories(1),
      responseCap: 1,
      repeatFirstPageAfter: 1,
    });

    const response = await GET();

    expect(response.status).toBe(500);
    expect((await response.json()).error).toContain('made no safe progress');
  });

  it('rejects unauthenticated requests before querying either table', async () => {
    const client = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null } }) },
      from: vi.fn(),
    };
    vi.mocked(createClient).mockResolvedValue(client as never);

    const response = await GET();

    expect(response.status).toBe(401);
    expect(client.from).not.toHaveBeenCalled();
  });

  it('scopes every page to the authenticated user', async () => {
    const clientFrom = vi.fn((table: Table) => createQueryBuilder(table));
    vi.mocked(createClient).mockResolvedValue({
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { id: USER_ID } } }) },
      from: clientFrom,
    } as never);
    mockConfig = {
      transactions: [...makeTransactions(501), ...makeTransactions(501, OTHER_USER_ID)],
      categories: [...makeCategories(501), ...makeCategories(501, OTHER_USER_ID)],
      responseCap: 2,
    };

    const response = await GET();
    const payload = await response.json();

    expect(payload.transactions).toHaveLength(501);
    expect(payload.categories).toHaveLength(501);
    expect(payload.transactions.every((row: Row) => row.user_id === USER_ID)).toBe(true);
    expect(payload.categories.every((row: Row) => row.user_id === USER_ID)).toBe(true);
  });
});
