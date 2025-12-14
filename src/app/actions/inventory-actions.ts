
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
      set(name: string, value: string, options) {
        cookieStore.set({ name, value, ...options });
      },
      remove(name: string, options) {
        cookieStore.set({ name, value: '', ...options });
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
      set(name: string, value: string, options) {
        cookieStore.set({ name, value, ...options });
      },
      remove(name: string, options) {
        cookieStore.set({ name, value: '', ...options });
      },
    },
  });

  const dummyData = [
      // Oils & Fluids
      { name: 'Oli Mesin Sintetik 5W-30 (4L)', sku: 'OIL-SYN-5W30-4L', quantity: 50, price: 650000, supplier: 'AutoParts Global', low_stock_threshold: 20 },
      { name: 'Oli Mesin Semi-Sintetik 10W-40 (4L)', sku: 'OIL-SEMI-10W40-4L', quantity: 60, price: 450000, supplier: 'AutoParts Global', low_stock_threshold: 25 },
      { name: 'Oli Gardan 80W-90 (1L)', sku: 'OIL-GEAR-80W90-1L', quantity: 30, price: 95000, supplier: 'LubriCorp', low_stock_threshold: 10 },
      { name: 'Oli Transmisi ATF (1L)', sku: 'OIL-ATF-01', quantity: 35, price: 120000, supplier: 'AutoParts Global', low_stock_threshold: 15 },
      { name: 'Oli Transmisi Manual MTF (1L)', sku: 'OIL-MTF-01', quantity: 25, price: 110000, supplier: 'LubriCorp', low_stock_threshold: 10 },
      { name: 'Cairan Pendingin (Coolant) Merah (5L)', sku: 'COOLANT-RED-5L', quantity: 40, price: 250000, supplier: 'CoolPro', low_stock_threshold: 15 },
      { name: 'Cairan Pendingin (Coolant) Hijau (5L)', sku: 'COOLANT-GREEN-5L', quantity: 40, price: 250000, supplier: 'CoolPro', low_stock_threshold: 15 },
      { name: 'Minyak Rem DOT 3 (300ml)', sku: 'BRAKEFL-DOT3-300', quantity: 70, price: 35000, supplier: 'StopQuick Brakes', low_stock_threshold: 30 },
      { name: 'Minyak Rem DOT 4 (300ml)', sku: 'BRAKEFL-DOT4-300', quantity: 70, price: 45000, supplier: 'StopQuick Brakes', low_stock_threshold: 30 },
      { name: 'Cairan Power Steering (1L)', sku: 'FLUID-PS-1L', quantity: 20, price: 90000, supplier: 'LubriCorp', low_stock_threshold: 10 },

      // Filters
      { name: 'Filter Oli - Tipe A (Toyota)', sku: 'FILTER-OIL-A01', quantity: 150, price: 45000, supplier: 'FilterMax Inc.', low_stock_threshold: 50 },
      { name: 'Filter Oli - Tipe B (Honda)', sku: 'FILTER-OIL-B01', quantity: 120, price: 50000, supplier: 'FilterMax Inc.', low_stock_threshold: 50 },
      { name: 'Filter Oli - Tipe C (Mitsubishi)', sku: 'FILTER-OIL-C01', quantity: 90, price: 48000, supplier: 'FilterMax Inc.', low_stock_threshold: 40 },
      { name: 'Filter Udara - Tipe A (Toyota)', sku: 'FILTER-AIR-A01', quantity: 80, price: 125000, supplier: 'FilterMax Inc.', low_stock_threshold: 30 },
      { name: 'Filter Udara - Tipe B (Honda)', sku: 'FILTER-AIR-B01', quantity: 75, price: 135000, supplier: 'FilterMax Inc.', low_stock_threshold: 30 },
      { name: 'Filter Bensin (Universal In-Line)', sku: 'FILTER-FUEL-01', quantity: 90, price: 85000, supplier: 'PureFlow', low_stock_threshold: 40 },
      { name: 'Filter AC/Kabin - Karbon Aktif', sku: 'FILTER-CABIN-C01', quantity: 100, price: 150000, supplier: 'PureFlow', low_stock_threshold: 40 },
      { name: 'Filter AC/Kabin - Standar', sku: 'FILTER-CABIN-S01', quantity: 120, price: 80000, supplier: 'PureFlow', low_stock_threshold: 50 },

      // Brake System
      { name: 'Kampas Rem Depan - Keramik (Tipe A)', sku: 'BRAKE-PAD-F-CER-A', quantity: 40, price: 550000, supplier: 'StopQuick Brakes', low_stock_threshold: 15 },
      { name: 'Kampas Rem Belakang - Keramik (Tipe A)', sku: 'BRAKE-PAD-R-CER-A', quantity: 40, price: 480000, supplier: 'StopQuick Brakes', low_stock_threshold: 15 },
      { name: 'Kampas Rem Depan - Organik (Tipe B)', sku: 'BRAKE-PAD-F-ORG-B', quantity: 50, price: 350000, supplier: 'StopQuick Brakes', low_stock_threshold: 20 },
      { name: 'Cakram Rem Depan Ventilasi (Tipe A)', sku: 'BRAKE-DISC-F-VENT-A', quantity: 20, price: 750000, supplier: 'StopQuick Brakes', low_stock_threshold: 10 },
      { name: 'Cakram Rem Belakang Solid (Tipe A)', sku: 'BRAKE-DISC-R-SOL-A', quantity: 20, price: 600000, supplier: 'StopQuick Brakes', low_stock_threshold: 10 },
      { name: 'Sepatu Rem Belakang (Tipe A)', sku: 'BRAKE-SHOE-R-A01', quantity: 30, price: 320000, supplier: 'StopQuick Brakes', low_stock_threshold: 15 },
      { name: 'Caliper Pin Grease (Sachet)', sku: 'GREASE-CALIPER-SACH', quantity: 100, price: 15000, supplier: 'LubriCorp', low_stock_threshold: 50 },
      { name: 'Brake Cleaner (Can)', sku: 'CLEANER-BRAKE-CAN', quantity: 50, price: 65000, supplier: 'AutoParts Global', low_stock_threshold: 20 },
      
      // Ignition & Electrical
      { name: 'Busi Iridium (per pcs)', sku: 'SPARK-IRD-01', quantity: 200, price: 120000, supplier: 'Ignition Corp.', low_stock_threshold: 100 },
      { name: 'Busi Nikel (per pcs)', sku: 'SPARK-NKL-01', quantity: 300, price: 25000, supplier: 'Ignition Corp.', low_stock_threshold: 150 },
      { name: 'Busi Laser Platinum (per pcs)', sku: 'SPARK-LSR-PLT-01', quantity: 150, price: 95000, supplier: 'Ignition Corp.', low_stock_threshold: 70 },
      { name: 'Aki Kering MF 45Ah', sku: 'BAT-MF-45AH', quantity: 25, price: 950000, supplier: 'PowerUp Batteries', low_stock_threshold: 10 },
      { name: 'Aki Kering MF 60Ah', sku: 'BAT-MF-60AH', quantity: 25, price: 1250000, supplier: 'PowerUp Batteries', low_stock_threshold: 10 },
      { name: 'Aki Basah 40Ah', sku: 'BAT-WET-40AH', quantity: 15, price: 750000, supplier: 'PowerUp Batteries', low_stock_threshold: 5 },
      { name: 'Lampu Depan H4 60/55W', sku: 'BULB-H4-01', quantity: 100, price: 35000, supplier: 'BrightLite', low_stock_threshold: 40 },
      { name: 'Lampu Depan LED H4', sku: 'BULB-H4-LED-01', quantity: 50, price: 250000, supplier: 'BrightLite', low_stock_threshold: 20 },
      { name: 'Lampu Rem T20 Merah', sku: 'BULB-T20-RED', quantity: 150, price: 15000, supplier: 'BrightLite', low_stock_threshold: 75 },
      { name: 'Lampu Sein T20 Amber', sku: 'BULB-T20-AMBER', quantity: 150, price: 15000, supplier: 'BrightLite', low_stock_threshold: 75 },
      { name: 'Sekring Blade 10A (Set)', sku: 'FUSE-BLADE-10A-SET', quantity: 80, price: 10000, supplier: 'Ignition Corp.', low_stock_threshold: 30 },
      { name: 'Coil Pengapian (Tipe A)', sku: 'COIL-IGN-A01', quantity: 30, price: 450000, supplier: 'Ignition Corp.', low_stock_threshold: 10 },

      // Suspension & Steering
      { name: 'Shock Absorber Depan (per pasang)', sku: 'SHOCK-F-PAIR-A', quantity: 20, price: 1800000, supplier: 'Suspension Pro', low_stock_threshold: 8 },
      { name: 'Shock Absorber Belakang (per pasang)', sku: 'SHOCK-R-PAIR-A', quantity: 20, price: 1400000, supplier: 'Suspension Pro', low_stock_threshold: 8 },
      { name: 'Link Stabilizer Depan (per pcs)', sku: 'LINK-STAB-F-01', quantity: 40, price: 250000, supplier: 'Suspension Pro', low_stock_threshold: 20 },
      { name: 'Tie Rod End (per pcs)', sku: 'TIE-ROD-END-01', quantity: 30, price: 280000, supplier: 'SteerWell', low_stock_threshold: 15 },
      { name: 'Long Tie Rod / Rack End (per pcs)', sku: 'RACK-END-01', quantity: 30, price: 320000, supplier: 'SteerWell', low_stock_threshold: 15 },
      { name: 'Ball Joint Bawah (per pcs)', sku: 'BALL-JOINT-LOW-01', quantity: 25, price: 400000, supplier: 'Suspension Pro', low_stock_threshold: 10 },
      { name: 'Karet Support Shock Depan (per pcs)', sku: 'SUPPORT-SHOCK-F-01', quantity: 40, price: 180000, supplier: 'Suspension Pro', low_stock_threshold: 15 },
      { name: 'Boot CV Joint Luar', sku: 'BOOT-CVJ-OUTER', quantity: 50, price: 95000, supplier: 'DuraDrive', low_stock_threshold: 20 },
      { name: 'Boot CV Joint Dalam', sku: 'BOOT-CVJ-INNER', quantity: 50, price: 95000, supplier: 'DuraDrive', low_stock_threshold: 20 },
      { name: 'Grease CV Joint (Sachet)', sku: 'GREASE-CVJ-SACH', quantity: 100, price: 20000, supplier: 'LubriCorp', low_stock_threshold: 40 },

      // Engine & Belts
      { name: 'Timing Belt Kit (Tipe A)', sku: 'TIMING-BELT-KIT-A', quantity: 15, price: 1600000, supplier: 'Engine Parts Co.', low_stock_threshold: 5 },
      { name: 'Fan Belt / V-Belt', sku: 'FANBELT-V-01', quantity: 50, price: 125000, supplier: 'Engine Parts Co.', low_stock_threshold: 20 },
      { name: 'Serpentine Belt', sku: 'SERPENTINE-BELT-01', quantity: 40, price: 220000, supplier: 'Engine Parts Co.', low_stock_threshold: 15 },
      { name: 'Tensioner Pulley', sku: 'PULLEY-TENSIONER-01', quantity: 20, price: 450000, supplier: 'Engine Parts Co.', low_stock_threshold: 10 },
      { name: 'PCV Valve', sku: 'VALVE-PCV-01', quantity: 60, price: 75000, supplier: 'PureFlow', low_stock_threshold: 25 },
      { name: 'Engine Mounting Kanan', sku: 'MOUNT-ENG-R-01', quantity: 15, price: 850000, supplier: 'DuraDrive', low_stock_threshold: 5 },
      { name: 'Gasket Tutup Klep', sku: 'GASKET-VALVE-COVER-A', quantity: 30, price: 150000, supplier: 'SealRight', low_stock_threshold: 10 },
      { name: 'Gasket Karter Oli', sku: 'GASKET-OIL-PAN-A', quantity: 20, price: 130000, supplier: 'SealRight', low_stock_threshold: 8 },
      { name: 'Selang Radiator Atas', sku: 'HOSE-RAD-UPPER-A', quantity: 25, price: 180000, supplier: 'CoolPro', low_stock_threshold: 10 },
      { name: 'Selang Radiator Bawah', sku: 'HOSE-RAD-LOWER-A', quantity: 25, price: 180000, supplier: 'CoolPro', low_stock_threshold: 10 },
      
      // General Parts & Consumables
      { name: 'Wiper Blade 22 inch', sku: 'WIPER-22IN-01', quantity: 60, price: 95000, supplier: 'ClearView Wipers', low_stock_threshold: 20 },
      { name: 'Wiper Blade 16 inch', sku: 'WIPER-16IN-01', quantity: 60, price: 75000, supplier: 'ClearView Wipers', low_stock_threshold: 20 },
      { name: 'Air Wiper (Cairan Wiper) 1L', sku: 'FLUID-WIPER-1L', quantity: 50, price: 25000, supplier: 'ClearView Wipers', low_stock_threshold: 20 },
      { name: 'Ban 205/55 R16', sku: 'TIRE-205-55-16', quantity: 30, price: 950000, supplier: 'Global Tires', low_stock_threshold: 12 },
      { name: 'Ban 185/65 R15', sku: 'TIRE-185-65-15', quantity: 40, price: 750000, supplier: 'Global Tires', low_stock_threshold: 16 },
      { name: 'Pentil Ban Tubeless (per pcs)', sku: 'VALVE-TIRE-TUBELESS', quantity: 200, price: 10000, supplier: 'Global Tires', low_stock_threshold: 100 },
      { name: 'Injector Cleaner (Cairan)', sku: 'CLEANER-INJECTOR-LIQ', quantity: 40, price: 90000, supplier: 'PureFlow', low_stock_threshold: 15 },
      { name: 'Throttle Body Cleaner (Spray)', sku: 'CLEANER-THROTTLE-SPRAY', quantity: 40, price: 75000, supplier: 'AutoParts Global', low_stock_threshold: 15 },
      { name: 'Klem Selang (Set)', sku: 'CLAMP-HOSE-SET', quantity: 100, price: 35000, supplier: 'SealRight', low_stock_threshold: 50 },
      { name: 'Lap Microfiber', sku: 'CLOTH-MICROFIBER', quantity: 100, price: 25000, supplier: 'DetailPro', low_stock_threshold: 50 },
      { name: 'Sarung Tangan Nitril (Box)', sku: 'GLOVES-NITRILE-BOX', quantity: 30, price: 85000, supplier: 'SafetyFirst', low_stock_threshold: 10 },
      { name: 'WD-40 / Penetrating Oil (Can)', sku: 'LUBE-PENETRATING-CAN', quantity: 40, price: 60000, supplier: 'LubriCorp', low_stock_threshold: 20 },
  ];

  // Use upsert to prevent duplicates based on the 'sku' column
  const { data, error } = await supabase.from('inventory').upsert(dummyData, { onConflict: 'sku' }).select();

  if (error) {
    console.error('Error adding dummy inventory:', error);
    return { error: `Failed to add dummy data: ${error.message}` };
  }

  revalidatePath('/dashboard/inventory');
  
  if (!data || data.length === 0) {
      return { success: true, count: 0, message: "Inventory is already up to date." };
  }

  return { success: true, count: data.length, message: `${data.length} new inventory items have been added.` };
}

    