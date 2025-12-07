import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { PageHeader } from "@/components/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LandingPageForm } from './landing-page-form';
import type { LandingPageContent } from '@/lib/types';
import { SetupDatabaseCard } from './setup-database-card';


export default async function SuperAdminPage() {
    const cookieStore = cookies();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    let content: LandingPageContent | null = null;
    let dbError = false;

    if (supabaseUrl && supabaseKey) {
        try {
            const supabase = createServerClient(supabaseUrl, supabaseKey, {
                cookies: { get: (name: string) => cookieStore.get(name)?.value },
            });
            const { data, error } = await supabase.from('landing_page_content').select('*').single();
            
            // If there's any error fetching, we assume the table is not set up correctly.
            if (error) {
                // This is a more robust way to check if the table is missing.
                // We'll treat any error here as a sign that setup is needed.
                dbError = true;
                // We don't log the error to console because it's an expected state if the table doesn't exist.
            } else {
                content = data;
            }
        } catch (e) {
             // Catch any other unexpected error during initialization.
            dbError = true;
        }
    }


    return (
        <>
            <PageHeader title="Super Admin" description="Manage the content of the public landing page." />

            <Card>
                <CardHeader>
                    <CardTitle>Landing Page Content</CardTitle>
                    <CardDescription>
                        Use this form to update the text and images on the landing page. Click save when you're done.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {dbError ? (
                        <SetupDatabaseCard />
                    ) : (
                        <LandingPageForm content={content} />
                    )}
                </CardContent>
            </Card>
        </>
    );
}
