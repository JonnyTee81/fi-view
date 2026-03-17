import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Fetch both transactions and categories
  const { data: transactions, error: transactionsError } = await supabase
    .from('cached_transactions')
    .select('*')
    .eq('user_id', user.id)
    .order('date', { ascending: false });

  const { data: categories, error: categoriesError } = await supabase
    .from('cached_categories')
    .select('*')
    .eq('user_id', user.id);

  if (transactionsError || categoriesError) {
    return NextResponse.json(
      { error: transactionsError?.message || categoriesError?.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    transactions: transactions || [],
    categories: categories || [],
  });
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
