'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Loader2 } from 'lucide-react';
import type { InvoiceWithDetails, InvoiceLineItem } from '@/lib/types';
import { InvoicePreview } from './invoice-preview';
import { useMounted } from '@/hooks/use-mounted';
import { useToast } from '@/hooks/use-toast';
import { createSupabaseBrowserClient } from '@/lib/utils';

export function HistoryActions({ invoice: initialInvoice }: { invoice: Omit<InvoiceWithDetails, 'invoice_items'> }) {
  const [isPreparing, setIsPreparing] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [invoiceWithItems, setInvoiceWithItems] = useState<InvoiceWithDetails | null>(null);
  const isMounted = useMounted();
  const printTriggered = useRef(false);
  const supabase = createSupabaseBrowserClient();
  const { toast } = useToast();

  useEffect(() => {
    if (isPrinting && !printTriggered.current && invoiceWithItems) {
      printTriggered.current = true;
      
      setTimeout(() => {
        window.print();
        
        // Use a timeout as a fallback to reset state, as onafterprint can be unreliable.
        setTimeout(() => {
          setIsPrinting(false);
          printTriggered.current = false;
        }, 1000); 
      }, 500);

       window.onafterprint = () => {
        setIsPrinting(false);
        printTriggered.current = false;
        window.onafterprint = null; // Clean up the event handler
      };
    }
  }, [isPrinting, invoiceWithItems]);
  

  if (!isMounted) {
    return (
      <Button variant="ghost" size="sm" disabled>
        <Download className="mr-2 h-4 w-4" />
        Download PDF
      </Button>
    );
  }

  const appointment = initialInvoice.appointments;

  if (!appointment) {
     return <span className="text-xs text-destructive">Error: App data missing.</span>;
  }
  
  const handleDownloadClick = async () => {
    setIsPreparing(true);
    setInvoiceWithItems(null);
    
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
      setIsPreparing(false);
      return;
    }

    setInvoiceWithItems({
      ...initialInvoice,
      invoice_items: items || []
    });

    setIsPreparing(false);
    setIsPrinting(true);
  }

  return (
    <>
      <Button variant="ghost" size="sm" onClick={handleDownloadClick} disabled={isPreparing}>
        {isPreparing ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Download className="mr-2 h-4 w-4" />
        )}
        Download PDF
      </Button>
      
      {isPrinting && invoiceWithItems && (
         <div className="print-area">
             <div className="print-content">
                <InvoicePreview 
                    appointment={appointment} 
                    onInvoiceSaved={() => {}} // Not needed here
                    isArchived={true}
                    archivedInvoice={invoiceWithItems}
                    isPrinting={isPrinting}
                />
             </div>
        </div>
      )}
    </>
  );
}
