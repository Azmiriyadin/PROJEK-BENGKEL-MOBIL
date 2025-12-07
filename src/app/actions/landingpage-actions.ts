'use server';

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import type { LandingPageContent } from '@/lib/types';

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

    return { success: true, data };
}
