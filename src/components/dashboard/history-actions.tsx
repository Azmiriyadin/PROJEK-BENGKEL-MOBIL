'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Eye } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { InvoiceWithDetails } from '@/lib/types';
import { InvoicePreview } from './invoice-preview';
import { ScrollArea } from '../ui/scroll-area';
import { useMounted } from '@/hooks/use-mounted';

export function HistoryActions({ invoice }: { invoice: InvoiceWithDetails }) {
  const [isOpen, setIsOpen] = useState(false);
  const isMounted = useMounted();

  // The appointment data needed by InvoicePreview is nested inside the invoice object
  const appointmentDetails = invoice.appointments ? {
    ...invoice.appointments,
    customers: invoice.customers,
    vehicles: invoice.appointments.vehicles,
  } : null;

  if (!isMounted) {
    return (
        <Button variant="ghost" size="sm" disabled>
          <Eye className="mr-2 h-4 w-4" />
          View Invoice
        </Button>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <Eye className="mr-2 h-4 w-4" />
          View Invoice
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Invoice Preview (Archive)</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[70vh] p-6 pt-0">
            {appointmentDetails ? (
                 <InvoicePreview appointment={appointmentDetails} onInvoiceSaved={() => setIsOpen(false)} isArchived={true} />
            ) : (
                <div className="text-center text-red-500 py-10">
                    Could not load invoice details. The associated appointment data is missing.
                </div>
            )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
