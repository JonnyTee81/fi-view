import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

const CACHE_PAGE_SIZE = 500;

type CacheTable = 'cached_transactions' | 'cached_categories';

type CacheRow = { id: string } & Record<string, unknown>;

async function retrieveAllRows(
  supabase: Awaited<ReturnType<typeof createClient>>,
  table: CacheTable,
  userId: string
): Promise<CacheRow[]> {
  const rows: CacheRow[] = [];
  const seenIds = new Set<string>();
  let expectedCount: number | null = null;

  while (expectedCount === null || rows.length < expectedCount) {
    const from = rows.length;
    const to = from + CACHE_PAGE_SIZE - 1;
    const isFirstPage = from === 0;
    let query = supabase
      .from(table)
      .select('*', isFirstPage ? { count: 'exact' } : undefined)
      .eq('user_id', userId);

    if (table === 'cached_transactions') {
      query = query.order('date', { ascending: false }).order('id', { ascending: true });
    } else {
      query = query.order('id', { ascending: true });
    }

    const { data, error, count } = await query.range(from, to);

    if (error) {
      throw new Error(error.message);
    }

    if (isFirstPage) {
      if (count === null || count === undefined || count < 0) {
        throw new Error(`Unable to determine the complete ${table} count`);
      }
      expectedCount = count;
    }

    if (expectedCount === null) {
      throw new Error(`Unable to determine the complete ${table} count`);
    }

    const page = (data ?? []) as CacheRow[];
    if (rows.length + page.length > expectedCount) {
      throw new Error(`${table} returned more rows than its reported count`);
    }

    for (const row of page) {
      if (!row.id || seenIds.has(row.id)) {
        throw new Error(`${table} retrieval made no safe progress`);
      }
      seenIds.add(row.id);
      rows.push(row);
    }

    if (rows.length < expectedCount && page.length === 0) {
      throw new Error(`${table} retrieval made no safe progress`);
    }
  }

  return rows;
}

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const transactions = await retrieveAllRows(supabase, 'cached_transactions', user.id);
    const categories = await retrieveAllRows(supabase, 'cached_categories', user.id);

    return NextResponse.json({
      transactions,
      categories,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load cache' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { transactions, categories } = await request.json();

  // Delete existing cached data
  await supabase.from('cached_transactions').delete().eq('user_id', user.id);
  await supabase.from('cached_categories').delete().eq('user_id', user.id);

  // Insert new transactions in chunks to avoid Supabase row limits
  if (transactions && transactions.length > 0) {
    const transactionsToInsert = transactions
      .filter((t: any) => {
        const amount = parseFloat(t.amount);
        const date = new Date(t.date);
        return !isNaN(amount) && !isNaN(date.getTime());
      })
      .map((t: any) => ({
        user_id: user.id,
        date: new Date(t.date).toISOString().split('T')[0], // ensure YYYY-MM-DD
        description: t.description ?? null,
        category: t.category ?? null,
        amount: parseFloat(t.amount),
        account: t.account ?? null,
      }));

    const CHUNK_SIZE = 500;
    for (let i = 0; i < transactionsToInsert.length; i += CHUNK_SIZE) {
      const chunk = transactionsToInsert.slice(i, i + CHUNK_SIZE);
      const { error: transactionsError } = await supabase
        .from('cached_transactions')
        .insert(chunk);

      if (transactionsError) {
        console.error('Error inserting transactions chunk:', transactionsError);
        return NextResponse.json(
          { error: transactionsError.message },
          { status: 500 }
        );
      }
    }
  }

  // Insert new categories in chunks
  if (categories && categories.length > 0) {
    const seen = new Set<string>();
    const categoriesToInsert = categories
      .filter((c: any) => {
        // Only allow valid types (schema CHECK constraint)
        const type = c.type?.trim();
        if (type !== 'Income' && type !== 'Expense') return false;
        // Deduplicate by category name (schema UNIQUE constraint)
        if (!c.category || seen.has(c.category)) return false;
        seen.add(c.category);
        return true;
      })
      .map((c: any) => ({
        user_id: user.id,
        category: c.category,
        group_name: c.group,
        type: c.type.trim(),
        hide_from_reports: c.hideFromReports || false,
      }));

    const CHUNK_SIZE = 500;
    for (let i = 0; i < categoriesToInsert.length; i += CHUNK_SIZE) {
      const chunk = categoriesToInsert.slice(i, i + CHUNK_SIZE);
      const { error: categoriesError } = await supabase
        .from('cached_categories')
        .insert(chunk);

      if (categoriesError) {
        console.error('Error inserting categories chunk:', categoriesError);
        return NextResponse.json(
          { error: categoriesError.message },
          { status: 500 }
        );
      }
    }
  }

  return NextResponse.json({ success: true });
}

export async function DELETE() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await supabase.from('cached_transactions').delete().eq('user_id', user.id);
  await supabase.from('cached_categories').delete().eq('user_id', user.id);

  return NextResponse.json({ success: true });
}
