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
    { name: 'Paket Servis Berkala - Basic', description: 'Ganti oli mesin, pengecekan filter, dan inspeksi 21 titik.', price: 150.00 },
    { name: 'Paket Servis Berkala - Advanced', description: 'Ganti oli, filter oli, filter udara, rotasi & balancing ban.', price: 250.00 },
    { name: 'Paket Servis Berkala - Premium', description: 'Servis Advanced ditambah pembersihan ruang bakar dan busi.', price: 400.00 },
    { name: 'Pemeriksaan & Ganti Kampas Rem', description: 'Inspeksi dan penggantian kampas rem depan atau belakang.', price: 120.00 },
    { name: 'Protokol Bubut Piringan Rem', description: 'Meratakan kembali permukaan piringan rem untuk performa optimal.', price: 90.00 },
    { name: 'Kuras & Ganti Minyak Rem', description: 'Menguras total dan mengganti cairan rem dengan standar DOT4.', price: 80.00 },
    { name: 'Servis AC Lengkap', description: 'Pembersihan evaporator, cek & isi freon, ganti filter kabin.', price: 225.00 },
    { name: 'Flushing & Ganti Oli Transmisi Matic', description: 'Menguras total dan mengganti oli transmisi otomatis.', price: 350.00 },
    { name: 'Ganti Oli Transmisi Manual', description: 'Penggantian oli transmisi untuk kendaraan manual.', price: 100.00 },
    { name: 'Spooring & Balancing 3D', description: 'Meluruskan sudut roda dan menyeimbangkan putaran ban.', price: 180.00 },
    { name: 'Tune-Up Injeksi & Pembersihan Throttle', description: 'Membersihkan throttle body dan injector untuk efisiensi bahan bakar.', price: 175.00 },
    { name: 'Kuras Radiator & Ganti Coolant', description: 'Membersihkan sistem pendingin dan mengisi dengan coolant baru.', price: 130.00 },
    { name: 'Inspeksi Kaki-kaki Lengkap', description: 'Pemeriksaan shock absorber, tie rod, ball joint, dan bushing.', price: 95.00 },
    { name: 'Ganti Shock Absorber (per pasang)', description: 'Penggantian peredam kejut depan atau belakang.', price: 200.00 },
    { name: 'Scanner & Diagnosa DTC (Kode Kerusakan)', description: 'Membaca kode kerusakan dari ECU untuk diagnosa masalah.', price: 75.00 },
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
