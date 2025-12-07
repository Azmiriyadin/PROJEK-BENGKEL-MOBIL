
'use server';

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import type { LandingPageContent } from '@/lib/types';

/**
 * Inserts the initial default content into the landing_page_content table.
 * This function assumes the table has already been created manually in Supabase.
 * It will not create the table. It will only insert the first row of data.
 */
export async function setupLandingPageTable() {
    const cookieStore = cookies();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
        return { error: 'Supabase credentials are not configured.' };
    }
     const supabase = createServerClient(supabaseUrl, supabaseKey, {
        cookies: { get: (name: string) => cookieStore.get(name)?.value },
    });

    // We no longer attempt to create the table via RPC.
    // We now assume the table exists and just try to insert the initial data.

    // 1. Check if any data already exists
    const { data: existingData, error: checkError } = await supabase
        .from('landing_page_content')
        .select('id')
        .limit(1);

    // If the check itself fails (e.g., table not found), return that specific error.
    if (checkError) {
        return { error: `Database query failed: ${checkError.message}. Please ensure the 'landing_page_content' table exists in Supabase.` };
    }

    // If data already exists, do nothing.
    if (existingData && existingData.length > 0) {
        return { success: true, message: 'Content already exists.' };
    }
    
    // 2. Insert the initial row of data since none exists
    const { error: insertError } = await supabase
        .from('landing_page_content')
        .insert({ 
            id: '1', // Assign a static ID since there's only one row
            hero_title: 'Precision Engineering, Peak Performance.',
            hero_subtitle: 'Selamat datang di Gaspol Garage, tempat di mana teknologi canggih bertemu dengan keahlian mekanik untuk memberikan perawatan terbaik bagi kendaraan Anda.',
            hero_image_url: 'https://images.unsplash.com/photo-1549344234-11887a4f1e5e?q=80&w=2070&auto=format&fit=crop',
            services_title: 'Crafted for Car Enthusiasts',
            services_subtitle: 'Kami tidak hanya memperbaiki mobil, kami menyempurnakannya. Setiap layanan dirancang untuk performa, daya tahan, dan kepuasan berkendara.',
            cta_title: 'Ready for a Flawless Drive?',
            cta_subtitle: 'Mobil Anda layak mendapatkan yang terbaik. Pesan jadwal servis Anda di Gaspol Garage dan rasakan perbedaannya.',
        });

    // If the insert fails, return the error.
    if (insertError) {
         return { error: `Failed to insert initial data: ${insertError.message}` };
    }

    // Revalidate paths to reflect changes immediately
    revalidatePath('/dashboard/superadmin');
    revalidatePath('/landingpage');

    return { success: true };
}


export async function updateLandingPageContent(content: Omit<LandingPageContent, 'id'>) {
    const cookieStore = cookies();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
        return { error: 'Supabase credentials are not configured.' };
    }

    const supabase = createServerClient(supabaseUrl, supabaseKey, {
        cookies: { get: (name: string) => cookieStore.get(name)?.value },
    });

    // We assume there's only ever one row, with a known ID '1'
    const { data, error } = await supabase
        .from('landing_page_content')
        .update({ ...content })
        .eq('id', '1')
        .select();

    if (error) {
        // If the update fails, maybe the row doesn't exist. Let's try to insert it.
        const { error: insertError } = await supabase
            .from('landing_page_content')
            .insert({ id: '1', ...content });

        if (insertError) {
             return { error: `Database operation failed: ${insertError.message}` };
        }
    }

    // Revalidate the landing page to show the new content
    revalidatePath('/landingpage');
    revalidatePath('/dashboard/superadmin');


    return { success: true, data };
}
