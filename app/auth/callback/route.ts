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

    // Redirect to configure page with refresh=true to trigger session refresh
    // We'll let the client-side handle checking for existing settings
    return NextResponse.redirect(`${origin}/configure?refresh=true`);
  }

  // No code provided, redirect to home
  return NextResponse.redirect(`${origin}/`);
}
