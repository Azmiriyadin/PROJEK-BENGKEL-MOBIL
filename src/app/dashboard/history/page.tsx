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
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { format } from "date-fns";
import type { InvoiceWithDetails } from '@/lib/types';
import { HistoryActions } from '@/components/dashboard/history-actions';


async function getInvoiceHistory(supabase: ReturnType<typeof createServerClient>) {
     const { data, error } = await supabase
        .from('invoices')
        .select(`
            *,
            customers (id, name, email, address),
            appointments (
                *,
                vehicles (id, make, model, year, license_plate)
            )
        `)
        .order('issued_at', { ascending: false });

    if (error) {
        console.error("Error fetching invoice history:", error);
        return [];
    }
    
    // Attach invoice items to each invoice
    const invoicesWithItems = await Promise.all(
        data.map(async (invoice) => {
            const { data: items } = await supabase
                .from('invoice_items')
                .select('*')
                .eq('invoice_id', invoice.id);
            return {
                ...invoice,
                invoice_items: items || [],
            };
        })
    );


    return invoicesWithItems as InvoiceWithDetails[];
}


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
    
    const invoiceHistory = await getInvoiceHistory(supabase);

    const formatRupiah = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    return (
        <>
            <PageHeader title="Transaction History" description="View all completed and invoiced transactions." />
            <Card>
                <CardHeader>
                    <CardTitle>Invoice Archive</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Invoice ID</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Service</TableHead>
                                <TableHead>Date Issued</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {invoiceHistory.map((invoice) => (
                                <TableRow key={invoice.id}>
                                    <TableCell className="font-medium">#...{invoice.id.substring(30)}</TableCell>
                                    <TableCell>{invoice.customers?.name || 'N/A'}</TableCell>
                                    <TableCell>{invoice.appointments?.service_type || 'N/A'}</TableCell>
                                    <TableCell>{format(new Date(invoice.issued_at), "PPP")}</TableCell>
                                    <TableCell className="text-right">{formatRupiah(invoice.amount)}</TableCell>
                                    <TableCell className="text-right">
                                        <HistoryActions invoice={invoice} />
                                    </TableCell>
                                </TableRow>
                            ))}
                            {invoiceHistory.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                        No transaction history found.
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
