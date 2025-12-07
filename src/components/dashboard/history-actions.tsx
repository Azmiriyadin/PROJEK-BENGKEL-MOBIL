'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Loader2 } from 'lucide-react';
import type { InvoiceWithDetails, InvoiceLineItem } from '@/lib/types';
import { InvoicePreview } from './invoice-preview';
import { useMounted } from '@/hooks/use-mounted';
import { useToast } from '@/hooks/use-toast';
import { createSupabaseBrowserClient } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export function HistoryActions({ invoice: initialInvoice }: { invoice: Omit<InvoiceWithDetails, 'invoice_items'> }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [invoiceWithItems, setInvoiceWithItems] = useState<InvoiceWithDetails | null>(null);
  const isMounted = useMounted();
  const supabase = createSupabaseBrowserClient();
  const { toast } = useToast();
  
  const handleOpenDialog = async () => {
    setIsOpen(true);
    setIsLoading(true);
    
    // Fetch invoice items on demand
    const { data: items, error } = await supabase
      .from('invoice_items')
      .select('*')
      .eq('invoice_id', initialInvoice.id);

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Failed to fetch invoice details',
        description: error.message || `Could not find invoice items for invoice ID ${initialInvoice.id}.`,
      });
      setIsLoading(false);
      setIsOpen(false);
      return;
    }

    setInvoiceWithItems({
      ...initialInvoice,
      invoice_items: items || []
    });
    setIsLoading(false);
  }

  if (!isMounted) {
    return (
      <Button variant="ghost" size="sm" disabled>
        <Download className="mr-2 h-4 w-4" />
        View Invoice
      </Button>
    );
  }

  const appointment = initialInvoice.appointments;

  if (!appointment) {
     return <span className="text-xs text-destructive">Error: App data missing.</span>;
  }

  return (
    <>
      <Button variant="ghost" size="sm" onClick={handleOpenDialog} disabled={isLoading}>
        {isLoading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Download className="mr-2 h-4 w-4" />
        )}
        View Invoice
      </Button>
      
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
         <DialogContent className="max-w-4xl">
            <DialogHeader>
                <DialogTitle>Invoice Preview</DialogTitle>
                <DialogDescription>
                    This is an archived invoice. You can download it as an image.
                </DialogDescription>
            </DialogHeader>
            {isLoading && (
                <div className="flex items-center justify-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            )}
            {!isLoading && invoiceWithItems && (
                 <InvoicePreview 
                    appointment={appointment} 
                    onInvoiceSaved={() => setIsOpen(false)}
                    isArchived={true}
                    archivedInvoice={invoiceWithItems}
                />
            )}
        </DialogContent>
      </Dialog>
    </>
  );
}
