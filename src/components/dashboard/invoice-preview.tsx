'use client';

import { useRef, useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Settings, ImageDown, PlusCircle, Trash2, Loader2, Printer } from 'lucide-react';
import type { ServiceAppointmentWithDetails, InventoryItem as TInventoryItem } from '@/lib/types';
import { format } from 'date-fns';
import html2canvas from 'html2canvas';
import { useToast } from '@/hooks/use-toast';
import { createSupabaseBrowserClient } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { AddInvoiceItemDialog } from './add-invoice-item-dialog';
import { ScrollArea } from '../ui/scroll-area';

type InvoiceLineItem = {
  id: string; // Can be inventory item id or a generated one for custom items
  description: string;
  quantity: number;
  price: number;
}

type InvoicePreviewProps = {
  appointment: ServiceAppointmentWithDetails;
  onInvoiceSaved: () => void;
  isArchived?: boolean;
};

const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

export function InvoicePreview({ appointment, onInvoiceSaved, isArchived = false }: InvoicePreviewProps) {
  const invoiceRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const supabase = createSupabaseBrowserClient();
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [lineItems, setLineItems] = useState<InvoiceLineItem[]>([]);
  const [inventory, setInventory] = useState<TInventoryItem[]>([]);
  
  useEffect(() => {
    const fetchInventory = async () => {
      const { data } = await supabase.from('inventory').select('*');
      setInventory(data || []);
    };
    fetchInventory();
  }, [supabase]);


  const { subtotal, tax, total } = useMemo(() => {
    const subtotal = lineItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const taxRate = 0.11; // PPN 11%
    const tax = subtotal * taxRate;
    const total = subtotal + tax;
    return { subtotal, tax, total };
  }, [lineItems]);

  const handleAddLineItem = (item: Omit<InvoiceLineItem, 'id'>) => {
    const newItem: InvoiceLineItem = {
      ...item,
      id: `${item.description}-${Date.now()}` // simple unique id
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
            throw new Error(`Could not save the invoice: ${invoiceError.message}`);
        }

        const { error: appointmentError } = await supabase
        .from('appointments')
        .update({ status: 'Invoiced' })
        .eq('id', appointment.id);

        if (appointmentError) {
            throw new Error(`Could not update appointment status: ${appointmentError.message}`);
        }

        const elementToCapture = invoiceRef.current;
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

        onInvoiceSaved();
        router.refresh();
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


  return (
    <>
      <div className="no-print mb-4 flex justify-end gap-2">
          {!isArchived && (
            <>
            <AddInvoiceItemDialog onAddItem={handleAddLineItem} inventory={inventory}>
              <Button variant="outline" size="sm" disabled={isSaving}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Service / Item
              </Button>
            </AddInvoiceItemDialog>
            <Button size="sm" onClick={handleDownloadAndSave} disabled={lineItems.length === 0 || isSaving}>
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ImageDown className="mr-2 h-4 w-4" />}
                {isSaving ? 'Saving...' : 'Save & Download'}
            </Button>
            </>
          )}
          {isArchived && (
            <Button size="sm" onClick={() => window.print()}>
                <Printer className="mr-2 h-4 w-4" />
                Print / Save PDF
            </Button>
          )}
      </div>

      {/* This ScrollArea is for VIEWING the invoice in the dialog */}
      <ScrollArea className="h-full">
         <InvoiceContent 
            ref={invoiceRef}
            appointment={appointment}
            lineItems={lineItems}
            onRemoveLineItem={handleRemoveLineItem}
            subtotal={subtotal}
            tax={tax}
            total={total}
            isArchived={isArchived}
            isSaving={isSaving}
         />
      </ScrollArea>
      
       {/* This div is HIDDEN but used for printing */}
      <div className="print-area">
        <InvoiceContent 
            appointment={appointment}
            lineItems={lineItems}
            onRemoveLineItem={handleRemoveLineItem}
            subtotal={subtotal}
            tax={tax}
            total={total}
            isArchived={true}
            isSaving={true}
        />
      </div>
    </>
  );
}

type InvoiceContentProps = {
    appointment: ServiceAppointmentWithDetails;
    lineItems: InvoiceLineItem[];
    onRemoveLineItem: (id: string) => void;
    subtotal: number;
    tax: number;
    total: number;
    isArchived: boolean;
    isSaving: boolean;
}

const InvoiceContent = React.forwardRef<HTMLDivElement, InvoiceContentProps>(
    ({ appointment, lineItems, onRemoveLineItem, subtotal, tax, total, isArchived, isSaving }, ref) => {
    return (
        <div ref={ref} className='bg-card p-6'>
            <header className="flex items-start justify-between mb-8">
                <div className="flex items-center gap-3">
                    <div className="bg-primary text-primary-foreground p-3 rounded-lg">
                        <Settings className="h-8 w-8" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold font-headline text-primary">Gaspol Garage</h1>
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
                    <h3 className="font-semibold mb-2 text-sm">Billed To:</h3>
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
                <h3 className="font-semibold mb-2 text-sm">Vehicle Information:</h3>
                <p className="text-muted-foreground">
                    {appointment.vehicles?.year} {appointment.vehicles?.make} {appointment.vehicles?.model} - {appointment.vehicles?.license_plate}
                </p>
            </div>

            <table className="w-full text-sm mb-8">
                <thead className="bg-muted/50">
                    <tr>
                        <th className="p-3 text-left font-semibold">Service / Item Description</th>
                        <th className="p-3 text-center font-semibold w-16">Qty</th>
                        <th className="p-3 text-right font-semibold w-32">Unit Price</th>
                        <th className="p-3 text-right font-semibold w-32">Total</th>
                        {!isArchived && <th className="p-3 text-right font-semibold w-12 no-print"></th>}
                    </tr>
                </thead>
                <tbody>
                    {lineItems.length === 0 && (
                    <tr>
                        <td colSpan={isArchived ? 4 : 5} className="p-8 text-center text-muted-foreground">
                        No items added to this invoice yet.
                        </td>
                    </tr>
                    )}
                    {lineItems.map((item) => (
                    <tr key={item.id} className="border-b">
                        <td className="p-3">{item.description}</td>
                        <td className="p-3 text-center">{item.quantity}</td>
                        <td className="p-3 text-right">{formatRupiah(item.price)}</td>
                        <td className="p-3 text-right font-medium">{formatRupiah(item.price * item.quantity)}</td>
                        {!isArchived && (
                        <td className='p-3 text-right no-print'>
                            <Button variant="ghost" size="icon" onClick={() => onRemoveLineItem(item.id)} disabled={isSaving}>
                            <Trash2 className='h-4 w-4 text-destructive' />
                            </Button>
                        </td>
                        )}
                    </tr>
                    ))}
                </tbody>
            </table>
            
            <div className="flex justify-end mb-8">
                <div className="w-full max-w-xs space-y-2">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Subtotal:</span>
                        <span className="font-medium">{formatRupiah(subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">PPN (11%):</span>
                        <span className="font-medium">{formatRupiah(tax)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-xl font-bold text-primary">
                        <span>Total Amount Due:</span>
                        <span>{formatRupiah(total)}</span>
                    </div>
                </div>
            </div>

            <footer className="text-center text-xs text-muted-foreground mt-8">
                <p>Thank you for your business! Please make payment within 30 days.</p>
                <p>Gaspol Garage | (123) 456-7890 | contact@gaspolgarage.com</p>
            </footer>
        </div>
    );
});

InvoiceContent.displayName = "InvoiceContent";
