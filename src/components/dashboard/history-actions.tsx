'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Loader2 } from 'lucide-react';
import type { InvoiceWithDetails, InvoiceLineItem } from '@/lib/types';
import { InvoicePreview } from './invoice-preview';
import { useMounted } from '@/hooks/use-mounted';
import { useToast } from '@/hooks/use-toast';
import { createSupabaseBrowserClient } from '@/lib/utils';

export function HistoryActions({ invoice: initialInvoice }: { invoice: InvoiceWithDetails }) {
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
      // Give the content a moment to render before printing
      setTimeout(() => {
        window.print();
        // The onafterprint event is not consistently reliable,
        // so we'll use a timeout as a fallback to close the dialog.
        setTimeout(() => {
          setIsPrinting(false);
          printTriggered.current = false;
        }, 1000); // 1 second delay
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
    
    // Fetch invoice items on demand
    const { data: items, error } = await supabase
      .from('invoice_items')
      .select('*')
      .eq('invoice_id', initialInvoice.id);

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Failed to fetch invoice details',
        description: error.message,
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
                    onInvoiceSaved={() => {}}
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
