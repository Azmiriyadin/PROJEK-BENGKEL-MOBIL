import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { createBrowserClient } from '@supabase/ssr'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function createSupabaseBrowserClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Supabase URL or Anon Key is missing. Please check your .env file.");
  }
  
  return createBrowserClient(
    supabaseUrl,
    supabaseKey
  )
}
