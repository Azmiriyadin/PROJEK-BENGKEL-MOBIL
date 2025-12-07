'use client';

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Database, Loader2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { setupLandingPageTable } from "@/app/actions/landingpage-actions";

export function SetupDatabaseCard() {
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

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
                description: "The 'landing_page_content' table has been created successfully.",
            });
            // No need to call router.refresh() as revalidatePath is used in server action.
        }
        setIsLoading(false);
    };


    return (
        <Alert>
            <Database className="h-4 w-4" />
            <AlertTitle>Database Table Missing</AlertTitle>
            <AlertDescription>
                The required `landing_page_content` table was not found in your database. 
                Click the button below to create it automatically.
            </AlertDescription>
            <Button onClick={handleSetup} disabled={isLoading} className="mt-4">
                {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Database className="mr-2 h-4 w-4" />
                )}
                Setup Database Table
            </Button>
        </Alert>
    );
}
