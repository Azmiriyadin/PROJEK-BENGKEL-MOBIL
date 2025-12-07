'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
import type { InvoiceWithDetails } from '@/lib/types';
import { InvoicePreview } from './invoice-preview';
import { useMounted } from '@/hooks/use-mounted';

export function HistoryActions({ invoice }: { invoice: InvoiceWithDetails }) {
  const [isPrinting, setIsPrinting] = useState(false);
  const isMounted = useMounted();
  const printTriggered = useRef(false);

  useEffect(() => {
    if (isPrinting && !printTriggered.current) {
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
  }, [isPrinting]);
  

  if (!isMounted) {
    return (
      <Button variant="ghost" size="sm" disabled>
        <Download className="mr-2 h-4 w-4" />
        Download PDF
      </Button>
    );
  }

  const appointment = invoice.appointments;

  if (!appointment) {
     return <span className="text-xs text-destructive">Error: Appointment data missing.</span>;
  }
  
  const handlePrintClick = () => {
    setIsPrinting(true);
  }

  return (
    <>
      <Button variant="ghost" size="sm" onClick={handlePrintClick}>
        <Download className="mr-2 h-4 w-4" />
        Download PDF
      </Button>
      
      {isPrinting && (
        // This is a hidden dialog used to render the printable content
         <div className="print-area">
             <div className="print-content">
                <InvoicePreview 
                    appointment={appointment} 
                    onInvoiceSaved={() => {}} // No-op
                    isArchived={true}
                    archivedInvoice={invoice}
                    isPrinting={isPrinting}
                />
             </div>
        </div>
      )}
    </>
  );
}
