'use client';

import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Wrench, ImageDown } from 'lucide-react';
import type { ServiceAppointmentWithDetails } from '@/lib/types';
import { format } from 'date-fns';
import html2canvas from 'html2canvas';
import { useToast } from '@/hooks/use-toast';
import { createSupabaseBrowserClient } from '@/lib/utils';
import { useRouter } from 'next/navigation';

type InvoicePreviewProps = {
  appointment: ServiceAppointmentWithDetails;
  onInvoiceSaved: () => void;
  isArchived?: boolean; // New prop to indicate if it's a historical view
};

export function InvoicePreview({ appointment, onInvoiceSaved, isArchived = false }: InvoicePreviewProps) {
  const invoiceRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const supabase = createSupabaseBrowserClient();
  const router = useRouter();


  // Dummy data for invoice items
  const invoiceItems = [
    { description: 'Standard Oil Change (Parts & Labor)', quantity: 1, price: 75.00 },
    { description: 'Tire Rotation', quantity: 1, price: 25.00 },
    { description: 'Air Filter Replacement', quantity: 1, price: 45.50 },
  ];
  const subtotal = invoiceItems.reduce((acc, item) => acc + item.price, 0);
  const taxRate = 0.08; // 8%
  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  const handleDownloadAndSave = async () => {
    if (!invoiceRef.current || !appointment.customers) return;

    // 1. Save invoice to database
    const { data: invoice, error: invoiceError } = await supabase
      .from('invoices')
      .insert({
        appointment_id: appointment.id,
        customer_id: appointment.customer_id,
        amount: total,
        issued_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (invoiceError) {
      toast({
        variant: 'destructive',
        title: 'Database Error',
        description: `Could not save the invoice: ${invoiceError.message}`,
      });
      return;
    }

    // 2. Update appointment status
    const { error: appointmentError } = await supabase
      .from('appointments')
      .update({ status: 'Invoiced' })
      .eq('id', appointment.id);

    if (appointmentError) {
      // We should ideally handle rollback here, but for now, just notify.
      toast({
        variant: 'destructive',
        title: 'Database Error',
        description: `Could not update appointment status: ${appointmentError.message}`,
      });
      return;
    }

    // 3. Generate and download image
    html2canvas(invoiceRef.current, { scale: 2 }).then((canvas) => {
      const link = document.createElement('a');
      link.download = `invoice-${appointment.id.substring(0,6)}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    });
    
    toast({
      title: "Invoice Saved & Downloaded!",
      description: "The transaction has been moved to History.",
    });

    onInvoiceSaved(); // Close the dialog
    router.refresh(); // Refresh data on invoices & history page
  };


  return (
    <>
      <div className="no-print mb-4 flex justify-end gap-2">
          {/* Only show the save button if it's not an archived invoice */}
          {!isArchived && (
            <Button onClick={handleDownloadAndSave}>
                <ImageDown className="mr-2 h-4 w-4" />
                Save & Download Image
            </Button>
          )}
           {isArchived && (
            <Button onClick={() => window.print()}>
                Print / Save PDF
            </Button>
          )}
      </div>

      <div ref={invoiceRef} className="bg-card print-area" id="invoice-content-scroll">
         <div className="print-content">
            <InvoiceContent />
         </div>
      </div>
    </>
  );

  function InvoiceContent() {
    return (
      <>
        <header className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
                <div className="bg-primary text-primary-foreground p-3 rounded-lg">
                    <Wrench className="h-8 w-8" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold font-headline text-primary">AutoAssist Pro</h1>
                    <p className="text-muted-foreground">123 Auto Street, Car City, 12345</p>
                </div>
            </div>
            <div className="text-right">
                <h2 className="text-4xl font-bold text-muted-foreground tracking-tighter">INVOICE</h2>
                <p className="text-sm">#INV-{appointment.id.substring(0, 8)}</p>
            </div>
        </header>

        <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
                <h3 className="font-semibold mb-2">Billed To:</h3>
                <p className="font-medium text-lg">{appointment.customers?.name}</p>
                <p className="text-muted-foreground">{appointment.customers?.address}</p>
                <p className="text-muted-foreground">{appointment.customers?.email}</p>
            </div>
            <div className="text-right">
                <h3 className="font-semibold mb-1">Invoice Date: <span className="font-normal">{format(new Date(), 'PPP')}</span></h3>
                <h3 className="font-semibold">Service Date: <span className="font-normal">{format(new Date(appointment.scheduled_at), 'PPP')}</span></h3>
            </div>
        </div>

        <div className="mb-8">
            <h3 className="font-semibold mb-2">Vehicle Information:</h3>
            <p className="text-muted-foreground">
                {appointment.vehicles?.year} {appointment.vehicles?.make} {appointment.vehicles?.model} - {appointment.vehicles?.license_plate}
            </p>
        </div>


        <table className="w-full text-sm mb-8">
            <thead className="bg-muted/50">
                <tr>
                    <th className="p-3 text-left font-semibold">Service / Item Description</th>
                    <th className="p-3 text-center font-semibold">Qty</th>
                    <th className="p-3 text-right font-semibold">Amount</th>
                </tr>
            </thead>
            <tbody>
                {invoiceItems.map((item, index) => (
                <tr key={index} className="border-b">
                    <td className="p-3">{item.description}</td>
                    <td className="p-3 text-center">{item.quantity}</td>
                    <td className="p-3 text-right">${item.price.toFixed(2)}</td>
                </tr>
                ))}
            </tbody>
        </table>
        
        <div className="flex justify-end mb-8">
            <div className="w-full max-w-xs space-y-2">
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal:</span>
                    <span className="font-medium">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Tax ({ (taxRate * 100).toFixed(0) }%):</span>
                    <span className="font-medium">${tax.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-xl font-bold text-primary">
                    <span>Total Amount Due:</span>
                    <span>${total.toFixed(2)}</span>
                </div>
            </div>
        </div>

        <footer className="text-center text-xs text-muted-foreground mt-8">
            <p>Thank you for your business! Please make payment within 30 days.</p>
            <p>AutoAssist Pro | (123) 456-7890 | contact@autoassistpro.com</p>
        </footer>
      </>
    )
  }
}
