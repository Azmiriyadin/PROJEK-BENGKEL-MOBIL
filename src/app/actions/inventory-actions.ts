'use server';

import { inventoryReplenishmentSuggestions } from "@/ai/flows/inventory-replenishment-suggestions";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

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
