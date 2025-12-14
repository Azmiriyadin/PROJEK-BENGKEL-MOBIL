'use server';

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

export async function resetAllTransactions() {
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

  // We must delete from invoice_items first if there were any, but since we know they are broken,
  // we go straight to invoices which will cascade delete items if the foreign key is set up correctly.
  
  // 1. Delete all invoices
  const { data: deletedInvoices, error: invoiceError } = await supabase
    .from('invoices')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000') // Placeholder to delete all rows
    .select();

  if (invoiceError) {
    return { error: `Failed to delete invoices: ${invoiceError.message}` };
  }

  // 2. Delete all appointments
  const { data: deletedAppointments, error: appointmentError } = await supabase
    .from('appointments')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000') // Placeholder to delete all rows
    .select();

  if (appointmentError) {
    return { error: `Failed to delete appointments: ${appointmentError.message}` };
  }

  // Revalidate all relevant paths
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/bookings');
  revalidatePath('/dashboard/invoices');
  revalidatePath('/dashboard/history');

  return {
    success: true,
    deletedInvoicesCount: deletedInvoices?.length || 0,
    deletedAppointmentsCount: deletedAppointments?.length || 0,
  };
}

    