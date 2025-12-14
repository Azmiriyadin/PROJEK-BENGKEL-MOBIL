import { createServerClient, type CookieOptions } from '@supabase/ssr'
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
  CardDescription
} from "@/components/ui/card";
import { format } from "date-fns";
import type { ServiceAppointmentWithDetails } from '@/lib/types';
import { InvoiceActions } from '@/components/dashboard/invoice-actions';


async function getCompletedServices(supabase: ReturnType<typeof createServerClient>) {
     const { data, error } = await supabase
        .from('appointments')
        .select(`
            *,
            customers (id, name, email, address),
            vehicles (id, make, model, year, license_plate)
        `)
        // Fetch services that are 'Completed' but not yet 'Invoiced'
        .eq('status', 'Completed')
        .order('scheduled_at', { ascending: false });

    if (error) {
        console.error("Error fetching completed services:", error);
        return [];
    }
    return data as ServiceAppointmentWithDetails[];
}


export default async function InvoicesPage() {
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
            set(name: string, value: string, options: CookieOptions) {
              cookieStore.set({ name, value, ...options })
            },
            remove(name: string, options: CookieOptions) {
              cookieStore.set({ name, value: '', ...options })
            },
          },
        }
      )
    
    const completedServices = await getCompletedServices(supabase);

    return (
        <>
            <PageHeader title="Invoices" description="Generate and track invoices for completed services." />
            <Card>
                <CardHeader>
                    <CardTitle>Ready for Invoicing</CardTitle>
                    <CardDescription>
                        The following services are marked as "Completed" and are ready to be invoiced.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Customer</TableHead>
                                <TableHead>Vehicle</TableHead>
                                <TableHead>Service</TableHead>
                                <TableHead>Completion Date</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {completedServices.map((appointment) => (
                                <TableRow key={appointment.id}>
                                    <TableCell className="font-medium">{appointment.customers?.name || 'Unknown'}</TableCell>
                                    <TableCell>{appointment.vehicles ? `${appointment.vehicles.make} ${appointment.vehicles.model}` : 'Unknown'}</TableCell>
                                    <TableCell>{appointment.service_type}</TableCell>
                                    <TableCell>{format(new Date(appointment.scheduled_at), "PPP")}</TableCell>
                                    <TableCell className="text-right">
                                       <InvoiceActions appointment={appointment} />
                                    </TableCell>
                                </TableRow>
                            ))}
                            {completedServices.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                        No services are currently awaiting invoicing.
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

    