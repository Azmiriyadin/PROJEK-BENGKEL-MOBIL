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


export default async function SuperAdminPage() {
    const cookieStore = cookies();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    let content: LandingPageContent | null = null;

    if (supabaseUrl && supabaseKey) {
        const supabase = createServerClient(supabaseUrl, supabaseKey, {
            cookies: { get: (name: string) => cookieStore.get(name)?.value },
        });
        const { data } = await supabase.from('landing_page_content').select('*').single();
        content = data;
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
                    <LandingPageForm content={content} />
                </CardContent>
            </Card>
        </>
    );
}
