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


export async function addDummyVehicles() {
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

  // 1. Fetch existing customers
  const { data: customers, error: customerError } = await supabase.from('customers').select('id');
  if (customerError || customers.length === 0) {
    return { error: 'No customers found. Please add at least one customer before adding vehicles.' };
  }
  const customerIds = customers.map(c => c.id);

  // 2. Prepare dummy vehicle data
  const vehicleTemplates = [
    { make: 'Toyota', model: 'Avanza', year: 2022 },
    { make: 'Honda', model: 'Brio', year: 2023 },
    { make: 'Mitsubishi', model: 'Xpander', year: 2021 },
    { make: 'Suzuki', model: 'Ertiga', year: 2020 },
    { make: 'Daihatsu', model: 'Terios', year: 2022 },
    { make: 'Honda', model: 'HR-V', year: 2021 },
    { make: 'Toyota', model: 'Innova', year: 2019 },
    { make: 'Wuling', model: 'Almaz', year: 2023 },
    { make: 'Hyundai', model: 'Creta', year: 2022 },
    { make: 'Mazda', model: 'CX-5', year: 2020 },
  ];

  const dummyData = vehicleTemplates.map(v => {
    const randomPlate = `B ${Math.floor(1000 + Math.random() * 9000)} ${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`;
    const randomCustomerId = customerIds[Math.floor(Math.random() * customerIds.length)];
    return {
      ...v,
      license_plate: randomPlate,
      customer_id: randomCustomerId
    }
  });

  // 3. Insert data
  const { data, error } = await supabase.from('vehicles').insert(dummyData).select();

  if (error) {
    return { error: `Failed to add dummy vehicles: ${error.message}` };
  }

  revalidatePath('/dashboard/customers');
  return { success: true, count: data.length };
}
