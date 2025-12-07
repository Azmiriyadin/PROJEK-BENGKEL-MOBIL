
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
    // Paket Servis Berkala (5)
    { name: 'Paket Ganti Oli', description: 'Ganti oli mesin dan filter oli. Termasuk oli hingga 4L.', price: 150.00 },
    { name: 'Paket Servis Berkala - Basic', description: 'Ganti oli, filter oli, pengecekan filter udara & AC, inspeksi 21 titik.', price: 250.00 },
    { name: 'Paket Servis Berkala - Advanced', description: 'Servis Basic ditambah rotasi & balancing ban, pembersihan rem.', price: 400.00 },
    { name: 'Paket Servis Berkala - Lengkap', description: 'Servis Advanced ditambah spooring 3D, tune-up ringan.', price: 650.00 },
    { name: 'Paket Servis Tahunan', description: 'Servis Lengkap ditambah kuras radiator, kuras minyak rem, dan engine flush.', price: 950.00 },

    // Servis Rem (5)
    { name: 'Ganti Kampas Rem Depan', description: 'Hanya jasa penggantian kampas rem depan. Suku cadang belum termasuk.', price: 100.00 },
    { name: 'Ganti Kampas Rem Belakang', description: 'Hanya jasa penggantian kampas rem belakang. Suku cadang belum termasuk.', price: 90.00 },
    { name: 'Bubut Piringan Rem (per roda)', description: 'Meratakan kembali permukaan piringan rem untuk menghilangkan getaran.', price: 120.00 },
    { name: 'Kuras & Ganti Minyak Rem', description: 'Menguras total dan mengganti cairan minyak rem dengan standar DOT 4.', price: 150.00 },
    { name: 'Pembersihan & Pelumasan Sistem Rem', description: 'Membersihkan kaliper dan melumasi pin untuk performa optimal.', price: 80.00 },

    // Servis AC & Mesin (7)
    { name: 'Servis AC - Basic', description: 'Pemeriksaan tekanan freon dan pembersihan filter kabin.', price: 125.00 },
    { name: 'Servis AC - Lengkap', description: 'Pembersihan evaporator, kondensor, isi freon, dan ganti oli kompresor.', price: 450.00 },
    { name: 'Tune-Up Injeksi & Pembersihan Throttle', description: 'Membersihkan throttle body dan injector untuk efisiensi bahan bakar.', price: 250.00 },
    { name: 'Carbon Clean / Gurah Mesin', description: 'Membersihkan kerak karbon di ruang bakar tanpa bongkar mesin.', price: 350.00 },
    { name: 'Kuras Radiator & Ganti Coolant', description: 'Membersihkan sistem pendingin dan mengisi dengan coolant baru.', price: 180.00 },
    { name: 'Engine Flush', description: 'Membersihkan jalur oli internal sebelum penggantian oli baru.', price: 150.00 },
    { name: 'Pemeriksaan Sistem Pengapian', description: 'Cek kondisi busi, koil, dan kabel-kabel terkait.', price: 90.00 },

    // Servis Transmisi (3)
    { name: 'Ganti Oli Transmisi Manual', description: 'Penggantian oli transmisi untuk kendaraan manual.', price: 100.00 },
    { name: 'Ganti Oli Transmisi Matic Konvensional', description: 'Penggantian oli transmisi matic dengan metode standar.', price: 150.00 },
    { name: 'Flushing & Ganti Oli Transmisi Matic', description: 'Menguras total (flushing) dan mengganti oli transmisi otomatis.', price: 600.00 },
    
    // Kaki-kaki & Ban (4)
    { name: 'Spooring 3D & Balancing', description: 'Meluruskan sudut roda dan menyeimbangkan putaran 4 ban.', price: 250.00 },
    { name: 'Balancing Roda (per ban)', description: 'Menyeimbangkan putaran ban untuk menghilangkan getaran.', price: 30.00 },
    { name: 'Rotasi Ban', description: 'Memindahkan posisi ban untuk memastikan keausan yang merata.', price: 50.00 },
    { name: 'Inspeksi Kaki-kaki Lengkap', description: 'Pemeriksaan shock absorber, tie rod, ball joint, bushing, dan komponen lainnya.', price: 150.00 },

    // Diagnostik & Lain-lain (6)
    { name: 'Scanner & Diagnosa DTC (Kode Kerusakan)', description: 'Membaca kode kerusakan dari ECU untuk diagnosa masalah elektronik.', price: 150.00 },
    { name: 'Inspeksi Umum / General Check-Up', description: 'Pemeriksaan menyeluruh di 50+ titik kendaraan.', price: 200.00 },
    { name: 'Inspeksi Pra-Pembelian Mobil Bekas', description: 'Pemeriksaan mendalam untuk calon pembeli mobil bekas.', price: 400.00 },
    { name: 'Ganti Aki', description: 'Jasa penggantian aki. Harga belum termasuk aki baru.', price: 75.00 },
    { name: 'Perbaikan Sistem Kelistrikan (per jam)', description: 'Jasa diagnosa dan perbaikan masalah kelistrikan. Dihitung per jam.', price: 200.00 },
    { name: 'Headlight Restoration', description: 'Memoles mika lampu yang kusam atau menguning agar kembali bening.', price: 300.00 },
  ];

  // Use upsert to avoid errors if the data already exists, based on the 'name' column constraint.
  const { data, error } = await supabase.from('service_types').upsert(dummyData, { onConflict: 'name' }).select();

  if (error) {
    console.error('Error adding dummy service types:', error);
    return { error: `Failed to add dummy data: ${error.message}` };
  }

  revalidatePath('/dashboard/services');
  
  if (data.length === 0) {
      return { success: true, count: 0, message: "Service types are already up to date." };
  }

  return { success: true, count: data.length, message: `${data.length} new service types have been added.` };
}
