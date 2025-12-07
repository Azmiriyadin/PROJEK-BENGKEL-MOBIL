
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
      // Oils & Fluids
      { name: 'Oli Mesin Sintetik 5W-30 (4L)', sku: 'OIL-SYN-5W30-4L', quantity: 50, price: 45.00, supplier: 'AutoParts Global', low_stock_threshold: 20 },
      { name: 'Oli Mesin Semi-Sintetik 10W-40 (4L)', sku: 'OIL-SEMI-10W40-4L', quantity: 60, price: 30.00, supplier: 'AutoParts Global', low_stock_threshold: 25 },
      { name: 'Oli Gardan 80W-90 (1L)', sku: 'OIL-GEAR-80W90-1L', quantity: 30, price: 15.00, supplier: 'LubriCorp', low_stock_threshold: 10 },
      { name: 'Oli Transmisi ATF (1L)', sku: 'OIL-ATF-01', quantity: 35, price: 18.00, supplier: 'AutoParts Global', low_stock_threshold: 15 },
      { name: 'Cairan Pendingin (Coolant) Merah (5L)', sku: 'COOLANT-RED-5L', quantity: 40, price: 22.00, supplier: 'CoolPro', low_stock_threshold: 15 },
      { name: 'Cairan Pendingin (Coolant) Hijau (5L)', sku: 'COOLANT-GREEN-5L', quantity: 40, price: 22.00, supplier: 'CoolPro', low_stock_threshold: 15 },
      { name: 'Minyak Rem DOT 3 (300ml)', sku: 'BRAKEFL-DOT3-300', quantity: 70, price: 8.00, supplier: 'StopQuick Brakes', low_stock_threshold: 30 },
      { name: 'Minyak Rem DOT 4 (300ml)', sku: 'BRAKEFL-DOT4-300', quantity: 70, price: 10.00, supplier: 'StopQuick Brakes', low_stock_threshold: 30 },
      
      // Filters
      { name: 'Filter Oli - Tipe A', sku: 'FILTER-OIL-A01', quantity: 150, price: 5.00, supplier: 'FilterMax Inc.', low_stock_threshold: 50 },
      { name: 'Filter Oli - Tipe B', sku: 'FILTER-OIL-B01', quantity: 120, price: 6.00, supplier: 'FilterMax Inc.', low_stock_threshold: 50 },
      { name: 'Filter Udara - Tipe A', sku: 'FILTER-AIR-A01', quantity: 80, price: 15.00, supplier: 'FilterMax Inc.', low_stock_threshold: 30 },
      { name: 'Filter Udara - Tipe B', sku: 'FILTER-AIR-B01', quantity: 75, price: 16.00, supplier: 'FilterMax Inc.', low_stock_threshold: 30 },
      { name: 'Filter Bensin', sku: 'FILTER-FUEL-01', quantity: 90, price: 12.00, supplier: 'PureFlow', low_stock_threshold: 40 },
      { name: 'Filter AC/Kabin - Karbon', sku: 'FILTER-CABIN-C01', quantity: 100, price: 20.00, supplier: 'PureFlow', low_stock_threshold: 40 },

      // Brake System
      { name: 'Kampas Rem Depan - Keramik', sku: 'BRAKE-PAD-F-CER', quantity: 40, price: 45.00, supplier: 'StopQuick Brakes', low_stock_threshold: 15 },
      { name: 'Kampas Rem Belakang - Keramik', sku: 'BRAKE-PAD-R-CER', quantity: 40, price: 40.00, supplier: 'StopQuick Brakes', low_stock_threshold: 15 },
      { name: 'Cakram Rem Depan Ventilasi', sku: 'BRAKE-DISC-F-VENT', quantity: 20, price: 80.00, supplier: 'StopQuick Brakes', low_stock_threshold: 10 },
      { name: 'Sepatu Rem Belakang', sku: 'BRAKE-SHOE-R01', quantity: 30, price: 35.00, supplier: 'StopQuick Brakes', low_stock_threshold: 15 },
      
      // Ignition & Electrical
      { name: 'Busi Iridium (per pcs)', sku: 'SPARK-IRD-01', quantity: 200, price: 8.00, supplier: 'Ignition Corp.', low_stock_threshold: 100 },
      { name: 'Busi Nikel (per pcs)', sku: 'SPARK-NKL-01', quantity: 300, price: 3.00, supplier: 'Ignition Corp.', low_stock_threshold: 150 },
      { name: 'Aki Kering 45Ah', sku: 'BAT-MF-45AH', quantity: 25, price: 90.00, supplier: 'PowerUp Batteries', low_stock_threshold: 10 },
      { name: 'Aki Kering 60Ah', sku: 'BAT-MF-60AH', quantity: 25, price: 110.00, supplier: 'PowerUp Batteries', low_stock_threshold: 10 },
      { name: 'Lampu Depan H4 60/55W', sku: 'BULB-H4-01', quantity: 100, price: 7.50, supplier: 'BrightLite', low_stock_threshold: 40 },
      { name: 'Lampu Depan LED H4', sku: 'BULB-H4-LED-01', quantity: 50, price: 25.00, supplier: 'BrightLite', low_stock_threshold: 20 },
      { name: 'Lampu Rem T20', sku: 'BULB-T20-RED', quantity: 150, price: 2.00, supplier: 'BrightLite', low_stock_threshold: 75 },

      // General Parts
      { name: 'Wiper Blade 22 inch', sku: 'WIPER-22IN-01', quantity: 60, price: 10.00, supplier: 'ClearView Wipers', low_stock_threshold: 20 },
      { name: 'Wiper Blade 16 inch', sku: 'WIPER-16IN-01', quantity: 60, price: 8.00, supplier: 'ClearView Wipers', low_stock_threshold: 20 },
      { name: 'Ban 205/55 R16', sku: 'TIRE-205-55-16', quantity: 30, price: 95.00, supplier: 'Global Tires', low_stock_threshold: 12 },
      { name: 'Timing Belt Kit - Tipe A', sku: 'TIMING-BELT-KIT-A', quantity: 15, price: 150.00, supplier: 'Engine Parts Co.', low_stock_threshold: 5 },
      { name: 'Shock Absorber Depan (per pasang)', sku: 'SHOCK-F-PAIR', quantity: 20, price: 140.00, supplier: 'Suspension Pro', low_stock_threshold: 8 },
      { name: 'Shock Absorber Belakang (per pasang)', sku: 'SHOCK-R-PAIR', quantity: 20, price: 120.00, supplier: 'Suspension Pro', low_stock_threshold: 8 },
      { name: 'Fan Belt', sku: 'FANBELT-01', quantity: 50, price: 15.00, supplier: 'Engine Parts Co.', low_stock_threshold: 20 },
  ];

  const { data, error } = await supabase.from('inventory').insert(dummyData).select();

  if (error) {
    return { error: `Failed to add dummy data: ${error.message}` };
  }

  revalidatePath('/dashboard/inventory');
  return { success: true, count: data.length };
}
