'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Eye } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { InvoiceWithDetails } from '@/lib/types';
import { InvoicePreview } from './invoice-preview';
import { useMounted } from '@/hooks/use-mounted';

export function HistoryActions({ invoice }: { invoice: InvoiceWithDetails }) {
  const [isOpen, setIsOpen] = useState(false);
  const isMounted = useMounted();

  if (!isMounted) {
    return (
      <Button variant="ghost" size="sm" disabled>
        <Eye className="mr-2 h-4 w-4" />
        View Invoice
      </Button>
    );
  }

  // The appointment data is nested inside the invoice object from our query
  const appointment = invoice.appointments;

  if (!appointment) {
     return <span className="text-xs text-destructive">Error: Appointment data missing.</span>;
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <Eye className="mr-2 h-4 w-4" />
          View Invoice
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Archived Invoice</DialogTitle>
           <DialogDescription>
            This is a read-only view of a past transaction.
          </DialogDescription>
        </DialogHeader>
        <InvoicePreview 
            appointment={appointment} 
            onInvoiceSaved={() => setIsOpen(false)}
            isArchived={true}
            archivedInvoice={invoice}
         />
      </DialogContent>
    </Dialog>
  );
}
