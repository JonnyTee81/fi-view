import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const origin = requestUrl.origin;

  if (code) {
    const supabase = await createClient();

    // Exchange code for session
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

    if (exchangeError) {
      console.error('Error exchanging code for session:', exchangeError);
      return NextResponse.redirect(`${origin}/?error=auth_failed`);
    }

    // Get the authenticated user
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      // Check if user has existing settings with a Google Sheets URL
      const { data: settings } = await supabase
        .from('user_settings')
        .select('google_sheet_url')
        .eq('user_id', user.id)
        .single();

      // If user has a saved Google Sheets URL, redirect to dashboard
      // Otherwise, redirect to configure page for setup
      if (settings?.google_sheet_url) {
        return NextResponse.redirect(`${origin}/cash-flow`);
      }
    }

    // New user or no settings - redirect to configure page
    return NextResponse.redirect(`${origin}/configure`);
  }

  // No code provided, redirect to home
  return NextResponse.redirect(`${origin}/`);
}
