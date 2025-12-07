'use client';

import { useState, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { Button } from '@/components/ui/button';
import { Download, Loader2 } from 'lucide-react';
import type { InvoiceWithDetails, InvoiceLineItem } from '@/lib/types';
import { InvoicePreview } from './invoice-preview';
import { useMounted } from '@/hooks/use-mounted';
import { useToast } from '@/hooks/use-toast';
import { createSupabaseBrowserClient } from '@/lib/utils';

type HistoryActionsProps = {
    invoice: Omit<InvoiceWithDetails, 'invoice_items'>;
};

// A component to handle the portal and printing logic
function PrintPortal({ invoice, onDone }: { invoice: InvoiceWithDetails, onDone: () => void }) {
    const printAreaRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (printAreaRef.current) {
                window.print();
            }
        }, 500); // Wait for content to render

        const handleAfterPrint = () => {
             onDone();
        };

        window.addEventListener('afterprint', handleAfterPrint);

        return () => {
            clearTimeout(timer);
            window.removeEventListener('afterprint', handleAfterPrint);
        }
    }, [invoice, onDone]);

    if (typeof document === 'undefined') return null;

    return ReactDOM.createPortal(
        <div className="print-area">
            <InvoicePreview
                appointment={invoice.appointments!} // We know this exists
                onInvoiceSaved={() => {}}
                isArchived={true}
                archivedInvoice={invoice}
            />
        </div>,
        document.body
    );
}


export function HistoryActions({ invoice: initialInvoice }: HistoryActionsProps) {
  const [isPreparing, setIsPreparing] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [fullInvoice, setFullInvoice] = useState<InvoiceWithDetails | null>(null);
  const isMounted = useMounted();
  const supabase = createSupabaseBrowserClient();
  const { toast } = useToast();

  const handlePrepareAndPrint = async () => {
    setIsPreparing(true);
    setFullInvoice(null);

    // Fetch invoice items on demand
    const { data: items, error } = await supabase
      .from('invoice_items')
      .select('*')
      .eq('invoice_id', initialInvoice.id);

    setIsPreparing(false);

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Failed to fetch invoice details',
        description: error.message || `Could not find invoice items for invoice ID ${initialInvoice.id}.`,
      });
      return;
    }

    const completeInvoice: InvoiceWithDetails = {
      ...initialInvoice,
      invoice_items: items || [],
    };
    
    setFullInvoice(completeInvoice);
    setIsPrinting(true);
  };
  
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

  return (
    <>
      <Button variant="ghost" size="sm" onClick={handlePrepareAndPrint} disabled={isPreparing || isPrinting}>
        {isPreparing ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Download className="mr-2 h-4 w-4" />
        )}
        Download PDF
      </Button>
      
      {isPrinting && fullInvoice && (
        <PrintPortal invoice={fullInvoice} onDone={() => setIsPrinting(false)} />
      )}
    </>
  );
}