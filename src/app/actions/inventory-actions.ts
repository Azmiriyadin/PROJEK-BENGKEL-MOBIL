'use server';

import { inventoryReplenishmentSuggestions } from "@/ai/flows/inventory-replenishment-suggestions";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { revalidatePath } from 'next/cache';

/**
 * Fetches inventory suggestions by calling the Genkit AI flow.
 * It gathers all necessary data from the database first.
 */
export async function getInventorySuggestions() {
  const cookieStore = cookies();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Supabase credentials are not configured.");
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value;
      },
    },
  });

  // 1. Fetch historical data (simulated with recent completed appointments)
  const { data: historicalData } = await supabase
    .from('appointments')
    .select('service_type, scheduled_at')
    .eq('status', 'Completed')
    .limit(50);

  // 2. Fetch upcoming appointments
  const { data: upcomingAppointments } = await supabase
    .from('appointments')
    .select('service_type, scheduled_at')
    .eq('status', 'Scheduled')
    .gt('scheduled_at', new Date().toISOString())
    .limit(50);

  // 3. Fetch current stock levels
  const { data: currentStockLevels } = await supabase
    .from('inventory')
    .select('name, quantity, low_stock_threshold');

  // Call the Genkit flow with the fetched data
  const suggestions = await inventoryReplenishmentSuggestions({
    historicalData: JSON.stringify(historicalData || []),
    upcomingAppointments: JSON.stringify(upcomingAppointments || []),
    currentStockLevels: JSON.stringify(currentStockLevels || []),
  });

  return suggestions;
}


export async function addDummyInventory() {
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
      { name: 'Oli Mesin Sintetik 5W-30', sku: 'OIL-SYN-5W30', quantity: 50, price: 12.50, supplier: 'AutoParts Global', low_stock_threshold: 20 },
      { name: 'Filter Oli', sku: 'FILTER-OIL-001', quantity: 150, price: 5.00, supplier: 'FilterMax Inc.', low_stock_threshold: 50 },
      { name: 'Filter Udara', sku: 'FILTER-AIR-001', quantity: 80, price: 15.00, supplier: 'FilterMax Inc.', low_stock_threshold: 30 },
      { name: 'Kampas Rem Depan', sku: 'BRAKE-PAD-F-01', quantity: 40, price: 45.00, supplier: 'StopQuick Brakes', low_stock_threshold: 15 },
      { name: 'Kampas Rem Belakang', sku: 'BRAKE-PAD-R-01', quantity: 40, price: 40.00, supplier: 'StopQuick Brakes', low_stock_threshold: 15 },
      { name: 'Cakram Rem Depan', sku: 'BRAKE-DISC-F-01', quantity: 20, price: 80.00, supplier: 'StopQuick Brakes', low_stock_threshold: 10 },
      { name: 'Busi Iridium', sku: 'SPARK-IRD-01', quantity: 200, price: 8.00, supplier: 'Ignition Corp.', low_stock_threshold: 100 },
      { name: 'Aki Mobil 60Ah', sku: 'BAT-60AH-01', quantity: 25, price: 110.00, supplier: 'PowerUp Batteries', low_stock_threshold: 10 },
      { name: 'Wiper Blade 22 inch', sku: 'WIPER-22IN-01', quantity: 60, price: 10.00, supplier: 'ClearView Wipers', low_stock_threshold: 20 },
      { name: 'Ban 205/55 R16', sku: 'TIRE-205-55-16', quantity: 30, price: 95.00, supplier: 'Global Tires', low_stock_threshold: 12 },
      { name: 'Oli Transmisi ATF', sku: 'OIL-ATF-01', quantity: 35, price: 18.00, supplier: 'AutoParts Global', low_stock_threshold: 15 },
      { name: 'Cairan Pendingin (Coolant) 1L', sku: 'COOLANT-1L-01', quantity: 50, price: 9.00, supplier: 'AutoParts Global', low_stock_threshold: 20 },
      { name: 'Lampu Depan H4', sku: 'BULB-H4-01', quantity: 100, price: 7.50, supplier: 'BrightLite', low_stock_threshold: 40 },
      { name: 'Timing Belt Kit', sku: 'TIMING-BELT-KIT-01', quantity: 15, price: 150.00, supplier: 'Engine Parts Co.', low_stock_threshold: 5 },
      { name: 'Shock Absorber Depan', sku: 'SHOCK-F-01', quantity: 20, price: 70.00, supplier: 'Suspension Pro', low_stock_threshold: 8 },
  ];

  const { data, error } = await supabase.from('inventory').insert(dummyData).select();

  if (error) {
    return { error: `Failed to add dummy data: ${error.message}` };
  }

  revalidatePath('/dashboard/inventory');
  return { success: true, count: data.length };
}