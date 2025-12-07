"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wand2, Loader2, FileSignature } from "lucide-react";
import { getInventorySuggestions } from "@/app/actions/inventory-actions";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";

type Suggestion = {
  [key: string]: number;
} | null;

type PurchaseOrder = {
    orderId: string;
    items: { part: string; quantity: number }[];
} | null;

export function InventorySuggestion() {
  const [isLoading, setIsLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<Suggestion>(null);
  const [purchaseOrder, setPurchaseOrder] = useState<PurchaseOrder>(null);
  const { toast } = useToast();

  const handleGetSuggestions = async () => {
    setIsLoading(true);
    setSuggestion(null);
    setPurchaseOrder(null);
    try {
      const result = await getInventorySuggestions();
      setSuggestion(JSON.parse(result.suggestedReplenishment));
      setPurchaseOrder(JSON.parse(result.purchaseOrder));
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "An error occurred",
        description: "Could not fetch inventory suggestions.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="bg-primary/5 border-primary/20">
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
                <CardTitle className="font-headline text-primary flex items-center gap-2">
                <Wand2 className="h-6 w-6" />
                AI Replenishment Suggestions
                </CardTitle>
                <CardDescription className="mt-1">
                Let AI analyze your inventory and upcoming jobs to suggest what to reorder.
                </CardDescription>
            </div>
            <Button onClick={handleGetSuggestions} disabled={isLoading} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Wand2 className="mr-2 h-4 w-4" />
                )}
                Get Suggestions
            </Button>
        </div>
      </CardHeader>
      {(suggestion || purchaseOrder) && !isLoading && (
        <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
                {suggestion && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Suggested Replenishment</CardTitle>
                            <CardDescription>Items and quantities to re-stock.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-2">
                                {Object.entries(suggestion).map(([part, quantity]) => (
                                    <li key={part} className="flex justify-between items-center text-sm">
                                        <span className="capitalize">{part.replace(/([A-Z])/g, ' $1').trim()}</span>
                                        <span className="font-medium bg-muted px-2 py-1 rounded-md">{quantity} units</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                )}
                {purchaseOrder && (
                     <Card>
                        <CardHeader>
                            <CardTitle>Generated Purchase Order</CardTitle>
                             <CardDescription>A draft PO ready for your approval.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                               <p className="font-mono text-sm text-muted-foreground">ID: {purchaseOrder.orderId}</p>
                               <ul className="space-y-2">
                                {purchaseOrder.items.map((item) => (
                                    <li key={item.part} className="flex justify-between items-center text-sm">
                                        <span className="capitalize">{item.part.replace(/([A-Z])/g, ' $1').trim()}</span>
                                        <span className="font-medium bg-muted px-2 py-1 rounded-md">{item.quantity} units</span>
                                    </li>
                                ))}
                                </ul>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button className="w-full" variant="secondary">
                                <FileSignature className="mr-2 h-4 w-4" />
                                Review & Approve PO
                            </Button>
                        </CardFooter>
                    </Card>
                )}
            </div>
        </CardContent>
      )}
      {isLoading && (
        <CardContent>
             <Alert>
                <Loader2 className="h-4 w-4 animate-spin" />
                <AlertTitle>Analyzing Data...</AlertTitle>
                <AlertDescription>
                    Our AI is processing historical data, upcoming appointments, and current stock levels to generate smart suggestions. Please wait.
                </AlertDescription>
            </Alert>
        </CardContent>
      )}
    </Card>
  );
}
