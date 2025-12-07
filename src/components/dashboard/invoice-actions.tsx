'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { FileText } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { ServiceAppointmentWithDetails } from '@/lib/types';
import { InvoicePreview } from './invoice-preview';
import { ScrollArea } from '../ui/scroll-area';
import { useMounted } from '@/hooks/use-mounted';

export function InvoiceActions({ appointment }: { appointment: ServiceAppointmentWithDetails }) {
  const [isOpen, setIsOpen] = useState(false);
  const isMounted = useMounted();

  if (!isMounted) {
    return (
      <Button variant="outline" size="sm" disabled>
        <FileText className="mr-2 h-4 w-4" />
        Generate Invoice
      </Button>
    );
  }

  // If the service has already been invoiced, don't show the button.
  if (appointment.status === 'Invoiced') {
    return (
       <Button variant="outline" size="sm" disabled>
          Invoiced
       </Button>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <FileText className="mr-2 h-4 w-4" />
          Generate Invoice
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Invoice Preview</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[70vh] p-6 pt-0">
          <InvoicePreview appointment={appointment} onInvoiceSaved={() => setIsOpen(false)} />
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

    