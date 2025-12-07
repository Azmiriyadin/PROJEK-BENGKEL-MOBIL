'use server';

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

export async function addDummyServiceTypes() {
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
    { name: 'Ganti Oli Mesin', description: 'Ganti oli mesin menggunakan oli standar atau sintetik.', price: 75.00 },
    { name: 'Rotasi & Balancing Ban', description: 'Memindahkan posisi ban untuk keausan merata dan balancing.', price: 50.00 },
    { name: 'Pemeriksaan Rem Lengkap', description: 'Inspeksi kampas, piringan, dan cairan rem.', price: 60.00 },
    { name: 'Servis AC', description: 'Pembersihan evaporator, cek freon, dan filter kabin.', price: 150.00 },
    { name: 'Tune-Up Mesin', description: 'Pembersihan throttle body, cek busi, dan filter udara.', price: 120.00 },
    { name: 'Spooring 3D', description: 'Meluruskan sudut kemiringan roda sesuai spesifikasi pabrikan.', price: 175.00 },
  ];

  // Use upsert to avoid errors if the data already exists
  const { data, error } = await supabase.from('service_types').upsert(dummyData, { onConflict: 'name' }).select();


  if (error) {
    console.error('Error adding dummy service types:', error);
    return { error: `Failed to add dummy data: ${error.message}` };
  }

  revalidatePath('/dashboard/services');
  return { success: true, count: data.length };
}
