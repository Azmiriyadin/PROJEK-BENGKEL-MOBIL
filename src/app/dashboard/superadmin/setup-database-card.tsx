'use client';

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Database, Loader2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { setupLandingPageTable } from "@/app/actions/landingpage-actions";
import { useRouter } from "next/navigation";

export function SetupDatabaseCard() {
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();
    const router = useRouter();

    const handleSetup = async () => {
        setIsLoading(true);
        const result = await setupLandingPageTable();
        if (result.error) {
            toast({
                variant: 'destructive',
                title: 'Database Setup Failed',
                description: result.error,
            });
        } else {
            toast({
                title: 'Database Setup Complete!',
                description: "Initial content has been added to the 'landing_page_content' table.",
            });
            // Refresh the page to show the form now that data exists
            router.refresh();
        }
        setIsLoading(false);
    };


    return (
        <Alert>
            <Database className="h-4 w-4" />
            <AlertTitle>Initial Content Missing</AlertTitle>
            <AlertDescription>
                The `landing_page_content` table is empty. 
                Click the button below to insert the default content. 
                (Note: Please ensure you have created the table in your Supabase project first).
            </AlertDescription>
            <Button onClick={handleSetup} disabled={isLoading} className="mt-4">
                {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Database className="mr-2 h-4 w-4" />
                )}
                Insert Initial Content
            </Button>
        </Alert>
    );
}
