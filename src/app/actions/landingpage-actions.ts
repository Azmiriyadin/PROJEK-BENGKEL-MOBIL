'use server';

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import type { LandingPageContent } from '@/lib/types';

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

    // 1. Create the table
    const { error: tableError } = await supabase.rpc('exec', {
        sql: `
            CREATE TABLE IF NOT EXISTS public.landing_page_content (
                id TEXT PRIMARY KEY,
                hero_title TEXT NOT NULL,
                hero_subtitle TEXT NOT NULL,
                hero_image_url TEXT NOT NULL,
                services_title TEXT NOT NULL,
                services_subtitle TEXT NOT NULL,
                cta_title TEXT NOT NULL,
                cta_subtitle TEXT NOT NULL,
                created_at TIMESTAMPTZ DEFAULT NOW()
            );
        `
    });

    if (tableError) {
        return { error: `Failed to create table: ${tableError.message}` };
    }

    // 2. Insert the initial row of data
    const { error: insertError } = await supabase
        .from('landing_page_content')
        .insert({ 
            id: '1',
            hero_title: 'Precision Engineering, Peak Performance.',
            hero_subtitle: 'Selamat datang di Gaspol Garage, tempat di mana teknologi canggih bertemu dengan keahlian mekanik untuk memberikan perawatan terbaik bagi kendaraan Anda.',
            hero_image_url: 'https://images.unsplash.com/photo-1614200179396-2bdb74eb9874?q=80&w=1932&auto=format&fit=crop',
            services_title: 'Crafted for Car Enthusiasts',
            services_subtitle: 'Kami tidak hanya memperbaiki mobil, kami menyempurnakannya. Setiap layanan dirancang untuk performa, daya tahan, dan kepuasan berkendara.',
            cta_title: 'Ready for a Flawless Drive?',
            cta_subtitle: 'Mobil Anda layak mendapatkan yang terbaik. Pesan jadwal servis Anda di Gaspol Garage dan rasakan perbedaannya.',
        });

    // Ignore duplicate error, which is fine.
    if (insertError && insertError.code !== '23505') {
         return { error: `Failed to insert initial data: ${insertError.message}` };
    }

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
