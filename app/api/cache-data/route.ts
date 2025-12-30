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

  // Insert new transactions
  if (transactions && transactions.length > 0) {
    const transactionsToInsert = transactions.map((t: any) => ({
      user_id: user.id,
      date: t.date,
      description: t.description,
      category: t.category,
      amount: t.amount,
      account: t.account,
    }));

    const { error: transactionsError } = await supabase
      .from('cached_transactions')
      .insert(transactionsToInsert);

    if (transactionsError) {
      return NextResponse.json(
        { error: transactionsError.message },
        { status: 500 }
      );
    }
  }

  // Insert new categories
  if (categories && categories.length > 0) {
    const categoriesToInsert = categories.map((c: any) => ({
      user_id: user.id,
      category: c.category,
      group_name: c.group,
      type: c.type,
      hide_from_reports: c.hideFromReports || false,
    }));

    const { error: categoriesError } = await supabase
      .from('cached_categories')
      .insert(categoriesToInsert);

    if (categoriesError) {
      return NextResponse.json(
        { error: categoriesError.message },
        { status: 500 }
      );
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
