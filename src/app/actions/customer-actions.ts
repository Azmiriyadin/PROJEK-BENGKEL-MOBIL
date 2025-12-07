'use server';

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

export async function addDummyCustomers() {
  const cookieStore = cookies();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return { error: 'Supabase credentials are not configured.' };
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value;
      },
    },
  });

  const dummyData = [
    {
      name: 'Budi Santoso',
      email: 'budi.santoso@example.com',
      phone: '081234567890',
      address: 'Jl. Merdeka 1, Jakarta',
    },
    {
      name: 'Citra Lestari',
      email: 'citra.lestari@example.com',
      phone: '082345678901',
      address: 'Jl. Pahlawan 2, Surabaya',
    },
    {
      name: 'Doni Wijaya',
      email: 'doni.wijaya@example.com',
      phone: '083456789012',
      address: 'Jl. Gajah Mada 3, Bandung',
    },
    {
      name: 'Eka Putri',
      email: 'eka.putri@example.com',
      phone: '084567890123',
      address: 'Jl. Sudirman 4, Medan',
    },
  ];

  const { data, error } = await supabase.from('customers').insert(dummyData).select();

  if (error) {
    return { error: `Failed to add dummy data: ${error.message}` };
  }

  revalidatePath('/dashboard/customers');
  return { success: true, count: data.length };
}
