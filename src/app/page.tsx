import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Loader2 } from 'lucide-react';

// This page acts as an entry point to decide where to redirect the user.
// The logic is similar to the middleware but provides a server-side check.
export default async function Home() {
  const cookieStore = cookies();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseKey) {
    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
      },
    });
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      redirect('/dashboard');
    }
  }
  
  // If no session or Supabase is not configured, go to login
  redirect('/login');

  // Fallback loader, though it should not be visible due to redirects.
  return (
    <div className="flex h-screen items-center justify-center">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
    </div>
  );
}
