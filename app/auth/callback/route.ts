import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const origin = requestUrl.origin;

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      console.error('Error exchanging code for session:', error);
      return NextResponse.redirect(`${origin}/?error=auth_failed`);
    }

    // Check if user has existing settings to determine redirect
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: settings } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', user.id)
        .single();

      // If user has settings, redirect to configure (they might be granting Sheets access)
      // Add a query param to indicate we just came from auth
      // Otherwise redirect to onboarding
      if (settings?.google_sheet_id) {
        return NextResponse.redirect(`${origin}/configure?refresh=true`);
      }
    }
  }

  // Redirect to onboarding for first-time users
  return NextResponse.redirect(`${origin}/onboarding`);
}
