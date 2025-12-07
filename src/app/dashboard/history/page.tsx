import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { PageHeader } from "@/components/page-header";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { format } from "date-fns";
import type { InvoiceWithDetails } from '@/lib/types';
import { HistoryActions } from '@/components/dashboard/history-actions';

async function getInvoices(supabase: ReturnType<typeof createServerClient>): Promise<InvoiceWithDetails[]> {
     const { data, error } = await supabase
        .from('invoices')
        .select(`
            *,
            customers (id, name, email, address),
            appointments (
                id, 
                service_type, 
                scheduled_at, 
                status, 
                notes, 
                created_at, 
                customer_id, 
                vehicle_id,
                vehicles (id, make, model, year, license_plate)
            ),
            invoice_items (
              id,
              description,
              quantity,
              price
            )
        `)
        .order('issued_at', { ascending: false });

    if (error) {
        console.error("Error fetching invoices:", error);
        return [];
    }
    return data as InvoiceWithDetails[];
}

const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount);
};


export default async function HistoryPage() {
    const cookieStore = cookies()
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
        return <div className='p-4'>Supabase credentials are not configured.</div>
    }
    
    const supabase = createServerClient(
        supabaseUrl,
        supabaseKey,
        {
          cookies: {
            get(name: string) {
              return cookieStore.get(name)?.value
            },
          },
        }
      )
    
    const invoices = await getInvoices(supabase);

    return (
        <>
            <PageHeader title="Transaction History" description="View all previously generated invoices." />
            <Card>
                <CardHeader>
                    <CardTitle>Archived Invoices</CardTitle>
                     <CardDescription>
                        This is a record of all completed and invoiced transactions.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Invoice #</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Date Issued</TableHead>
                                <TableHead className="text-right">Total Amount</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {invoices.map((invoice) => (
                                <TableRow key={invoice.id}>
                                    <TableCell className="font-mono text-xs">#INV-{invoice.id.substring(0,8).toUpperCase()}</TableCell>
                                    <TableCell className="font-medium">{invoice.customers?.name || 'Unknown'}</TableCell>
                                    <TableCell>{format(new Date(invoice.issued_at), "PPP")}</TableCell>
                                    <TableCell className="text-right font-medium">{formatRupiah(invoice.amount)}</TableCell>
                                    <TableCell className="text-right">
                                       <HistoryActions invoice={invoice} />
                                    </TableCell>
                                </TableRow>
                            ))}
                            {invoices.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                        No invoices have been generated yet.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </>
    );
}
