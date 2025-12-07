import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { createBrowserClient } from '@supabase/ssr'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// This function is intended for client-side components.
// It will throw an error if the environment variables are not set.
export function createSupabaseBrowserClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    // This error will be caught by developers during development
    // if they have not set up their .env file correctly.
    throw new Error("Supabase URL or Anon Key is missing in client-side. Please check your .env file.");
  }
  
  return createBrowserClient(
    supabaseUrl,
    supabaseKey
  )
}
