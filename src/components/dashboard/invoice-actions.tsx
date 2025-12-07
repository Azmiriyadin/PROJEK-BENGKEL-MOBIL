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

export function InvoiceActions({ appointment }: { appointment: ServiceAppointmentWithDetails }) {
  const [isOpen, setIsOpen] = useState(false);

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
        <InvoicePreview appointment={appointment} onInvoiceSaved={() => setIsOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
