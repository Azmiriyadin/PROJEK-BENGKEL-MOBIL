'use client';

import { useState, useRef, useEffect } from 'react';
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

export function HistoryActions({ invoice: initialInvoice }: HistoryActionsProps) {
  const [isPreparing, setIsPreparing] = useState(false);
  const [fullInvoice, setFullInvoice] = useState<InvoiceWithDetails | null>(null);
  const isMounted = useMounted();
  const supabase = createSupabaseBrowserClient();
  const { toast } = useToast();

  const handlePrepareAndDownload = async () => {
    setIsPreparing(true);
    setFullInvoice(null);

    // Fetch invoice items on demand
    const { data: items, error } = await supabase
      .from('invoice_items')
      .select('*')
      .eq('invoice_id', initialInvoice.id);

    if (error) {
      setIsPreparing(false);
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
    
    // Set the full invoice data and let the InvoicePreview component handle the download
    setFullInvoice(completeInvoice);
    // The isPreparing state will be reset from within InvoicePreview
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
      <Button variant="ghost" size="sm" onClick={handlePrepareAndDownload} disabled={isPreparing}>
        {isPreparing ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Download className="mr-2 h-4 w-4" />
        )}
        Download PDF
      </Button>
      
      {/* 
        The InvoicePreview is now rendered conditionally and handles its own download logic.
        It's hidden from the user but rendered in the DOM to be captured by html2canvas.
      */}
      {isPreparing && fullInvoice && (
        <div style={{ position: 'absolute', left: '-9999px', top: '-9999px' }}>
             <InvoicePreview
                appointment={fullInvoice.appointments!}
                onInvoiceSaved={() => {}} // Not used in this context
                isArchived={true}
                archivedInvoice={fullInvoice}
                onDownloadComplete={() => {
                  setIsPreparing(false);
                  setFullInvoice(null);
                }}
             />
        </div>
      )}
    </>
  );
}
