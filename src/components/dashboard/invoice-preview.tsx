'use client';

import { useRef, useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Settings, ImageDown, Trash2, Loader2, Printer, PlusCircle } from 'lucide-react';
import type { ServiceAppointmentWithDetails, InventoryItem as TInventoryItem, InvoiceLineItem, InvoiceWithDetails } from '@/lib/types';
import { format } from 'date-fns';
import html2canvas from 'html2canvas';
import { useToast } from '@/hooks/use-toast';
import { createSupabaseBrowserClient } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { AddInvoiceItemDialog } from './add-invoice-item-dialog';
import { cn } from '@/lib/utils';


type InvoicePreviewProps = {
  appointment: ServiceAppointmentWithDetails;
  onInvoiceSaved: () => void;
  isArchived?: boolean;
  archivedInvoice?: Omit<InvoiceWithDetails, 'invoice_items'> & { invoice_items: InvoiceLineItem[] };
  isPrinting?: boolean; // New prop to control print behavior
};

const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

export function InvoicePreview({ appointment, onInvoiceSaved, isArchived = false, archivedInvoice, isPrinting = false }: InvoicePreviewProps) {
  const invoiceRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const supabase = createSupabaseBrowserClient();
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [lineItems, setLineItems] = useState<InvoiceLineItem[]>(
    isArchived && archivedInvoice ? archivedInvoice.invoice_items || [] : []
  );
  const [inventory, setInventory] = useState<TInventoryItem[]>([]);
  
  const invoiceContentId = `invoice-content-${appointment.id}`;

  // Fetch inventory items on mount for new invoices
  useEffect(() => {
    const fetchInventory = async () => {
      const { data } = await supabase.from('inventory').select('*');
      setInventory(data || []);
    };
    if (!isArchived) {
      fetchInventory();
    }
  }, [supabase, isArchived]);


  const { subtotal, tax, total } = useMemo(() => {
    const subtotal = lineItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const taxRate = 0.11; // PPN 11%
    const tax = subtotal * taxRate;
    const total = subtotal + tax;
    return { subtotal, tax, total };
  }, [lineItems]);

  const handleAddLineItem = (item: Omit<InvoiceLineItem, 'id' | 'invoice_id'>) => {
    const newItem: InvoiceLineItem = {
      ...item,
      id: `${item.description}-${Date.now()}` // simple unique id for client-side key
    };
    setLineItems(prev => [...prev, newItem]);
  }

  const handleRemoveLineItem = (id: string) => {
    setLineItems(prev => prev.filter(item => item.id !== id));
  }


  const handleDownloadAndSave = async () => {
    if (!invoiceRef.current || !appointment.customers || lineItems.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Cannot Save Invoice',
        description: 'Please add at least one item to the invoice before saving.',
      });
      return;
    }
    
    setIsSaving(true);

    try {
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

        if (invoiceError || !invoice) {
            throw new Error(`Could not save the invoice: ${invoiceError?.message}`);
        }

        // 2. Save line items to database
        const itemsToInsert = lineItems.map(item => ({
            invoice_id: invoice.id,
            description: item.description,
            quantity: item.quantity,
            price: item.price
        }));

        const { error: itemsError } = await supabase.from('invoice_items').insert(itemsToInsert);

        if (itemsError) {
            // Attempt to roll back the invoice creation
            await supabase.from('invoices').delete().eq('id', invoice.id);
            throw new Error(`Could not save invoice items: ${itemsError.message}`);
        }

        // 3. Update appointment status to 'Invoiced'
        const { error: appointmentError } = await supabase
        .from('appointments')
        .update({ status: 'Invoiced' })
        .eq('id', appointment.id);

        if (appointmentError) {
            // This is a bit tricky, the invoice is saved but status is not.
            // For now, we'll just log this error. In a real app, you might want a more robust retry/reconciliation mechanism.
            console.error("Failed to update appointment status, but invoice was created:", appointmentError);
        }

        // 4. Generate and download image
        const elementToCapture = document.getElementById(invoiceContentId);
        if (elementToCapture) {
             const canvas = await html2canvas(elementToCapture, { scale: 2 });
            const link = document.createElement('a');
            link.download = `invoice-${appointment.id.substring(0,6)}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        } else {
            throw new Error('Could not find the invoice content to capture.');
        }
        
        toast({
        title: "Invoice Saved & Downloaded!",
        description: "The transaction has been moved to History.",
        });

        onInvoiceSaved(); // Close the dialog
        router.refresh(); // Refresh data on invoices & history page
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'An error occurred',
            description: error.message || 'Failed to save and download the invoice.',
        });
    } finally {
        setIsSaving(false);
    }
  };
  
  const handlePrint = () => {
    const printContent = document.getElementById(invoiceContentId);
    if (printContent) {
        const printWindow = window.open('', '', 'height=800,width=800');
        printWindow?.document.write('<html><head><title>Print Invoice</title>');
        
        let styles = '';
        for (const sheet of Array.from(document.styleSheets)) {
            try {
                if (sheet.cssRules) {
                    styles += Array.from(sheet.cssRules).map(rule => rule.cssText).join('\n');
                }
            } catch (e) {
                console.warn('Could not read CSS rules from cross-origin stylesheet', sheet.href);
            }
        }
        
        printWindow?.document.write(`<style>${styles}</style></head><body>`);
        printWindow?.document.write(printContent.innerHTML);
        printWindow?.document.write('</body></html>');
        printWindow?.document.close();
        printWindow?.focus();
        setTimeout(() => {
            printWindow?.print();
        }, 500);
    }
  }


  return (
    <div className={cn("max-h-[80vh] flex flex-col", isPrinting && "max-h-none")}>
      <div className="no-print p-4 border-b flex justify-end gap-2">
          {!isArchived && (
            <Button onClick={handleDownloadAndSave} disabled={lineItems.length === 0 || isSaving}>
                {isSaving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <ImageDown className="mr-2 h-4 w-4" />
                )}
                {isSaving ? 'Saving...' : 'Save & Download Image'}
            </Button>
          )}
          {isArchived && (
            <Button onClick={handlePrint}>
                <Printer className="mr-2 h-4 w-4" />
                Print / Save PDF
            </Button>
          )}
      </div>

      <div className={cn("overflow-y-auto", isPrinting && "overflow-y-visible")}>
        <div ref={invoiceRef} className="bg-card">
            <div className="p-8" id={invoiceContentId}>
                <InvoiceContent items={lineItems} />
            </div>
        </div>
      </div>
    </div>
  );

  function InvoiceContent({ items }: { items: InvoiceLineItem[]}) {
    return (
      <>
        <header className="flex items-start justify-between mb-8">
            <div className="flex items-center gap-4">
                <div className="bg-primary text-primary-foreground p-3 rounded-lg">
                    <Settings className="h-8 w-8" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold font-headline text-primary">Gaspol Garage</h1>
                    <p className="text-sm text-muted-foreground">123 Auto Street, Car City, 12345</p>
                </div>
            </div>
            <div className="text-right">
                <h2 className="text-3xl font-bold text-muted-foreground tracking-tighter">INVOICE</h2>
                <p className="text-xs text-muted-foreground">#INV-{(isArchived ? archivedInvoice?.id : appointment.id).substring(0, 8).toUpperCase()}</p>
            </div>
        </header>

        <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
                <h3 className="text-sm font-semibold mb-2 text-muted-foreground">Billed To</h3>
                <p className="font-medium text-lg">{appointment.customers?.name}</p>
                <p className="text-muted-foreground">{appointment.customers?.address}</p>
                <p className="text-muted-foreground">{appointment.customers?.email}</p>
            </div>
            <div className="text-right space-y-1">
                 <div>
                    <h3 className="text-sm font-semibold text-muted-foreground">Invoice Date</h3>
                    <p className="font-medium">{format(new Date(isArchived && archivedInvoice ? archivedInvoice.issued_at : new Date()), 'PPP')}</p>
                </div>
                 <div>
                    <h3 className="text-sm font-semibold text-muted-foreground">Service Date</h3>
                    <p className="font-medium">{format(new Date(appointment.scheduled_at), 'PPP')}</p>
                </div>
            </div>
        </div>

        <div className="mb-8">
            <h3 className="text-sm font-semibold mb-2 text-muted-foreground">Vehicle Information</h3>
            <p className="font-medium">
                {appointment.vehicles?.year} {appointment.vehicles?.make} {appointment.vehicles?.model} - {appointment.vehicles?.license_plate}
            </p>
        </div>

        {!isArchived && (
          <div className="no-print my-6">
            <AddInvoiceItemDialog onAddItem={handleAddLineItem} inventory={inventory}>
              <Button variant="outline" size="sm" disabled={isSaving}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Service / Item
              </Button>
            </AddInvoiceItemDialog>
          </div>
        )}

        <div className='overflow-x-auto'>
            <table className="w-full text-sm mb-8">
                <thead className="bg-muted/50">
                    <tr>
                        <th className="p-3 text-left font-semibold rounded-l-lg">Service / Item Description</th>
                        <th className="p-3 w-16 text-center font-semibold">Qty</th>
                        <th className="p-3 w-32 text-right font-semibold">Unit Price</th>
                        <th className="p-3 w-32 text-right font-semibold rounded-r-lg">Total</th>
                        {!isArchived && !isPrinting && <th className="p-3 w-12 text-right font-semibold no-print"></th>}
                    </tr>
                </thead>
                <tbody>
                    {items.length === 0 && (
                    <tr>
                        <td colSpan={isArchived || isPrinting ? 4 : 5} className="p-8 text-center text-muted-foreground">
                        No items added to this invoice.
                        </td>
                    </tr>
                    )}
                    {items.map((item, index) => (
                    <tr key={item.id || index} className="border-b">
                        <td className="p-3">{item.description}</td>
                        <td className="p-3 text-center">{item.quantity}</td>
                        <td className="p-3 text-right">{formatRupiah(item.price)}</td>
                        <td className="p-3 text-right font-medium">{formatRupiah(item.price * item.quantity)}</td>
                        {!isArchived && !isPrinting && (
                        <td className='p-3 text-right no-print'>
                            <Button variant="ghost" size="icon" onClick={() => handleRemoveLineItem(item.id!)} disabled={isSaving}>
                            <Trash2 className='h-4 w-4 text-destructive' />
                            </Button>
                        </td>
                        )}
                    </tr>
                    ))}
                </tbody>
            </table>
        </div>
        
        <div className="flex justify-end mb-8">
            <div className="w-full max-w-sm space-y-2">
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium">{formatRupiah(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-muted-foreground">PPN (11%)</span>
                    <span className="font-medium">{formatRupiah(tax)}</span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between items-center text-lg font-bold text-primary">
                    <span>Total Amount</span>
                    <span>{formatRupiah(total)}</span>
                </div>
            </div>
        </div>

        <footer className="text-center text-xs text-muted-foreground mt-12 pt-4 border-t">
            <p>Thank you for your business! Please make payment within 30 days.</p>
            <p>Gaspol Garage | (123) 456-7890 | contact@gaspolgarage.com</p>
        </footer>
      </>
    )
  }
}
