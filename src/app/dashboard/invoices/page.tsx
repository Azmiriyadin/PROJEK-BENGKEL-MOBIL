import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";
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
import type { ServiceAppointmentWithDetails } from '@/lib/types';


async function getCompletedServices(supabase: ReturnType<typeof createServerClient>) {
     const { data, error } = await supabase
        .from('appointments')
        .select(`
            *,
            customers (id, name),
            vehicles (id, make, model)
        `)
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
          },
        }
      )
    
    const completedServices = await getCompletedServices(supabase);

    return (
        <>
            <PageHeader title="Invoices" description="Generate and track invoices for completed services." />
            <Card>
                <CardHeader>
                    <CardTitle>Completed Services Ready for Invoicing</CardTitle>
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
                                        <Button variant="outline" size="sm">
                                            <FileText className="mr-2 h-4 w-4" />
                                            Generate Invoice
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {completedServices.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                                        No services completed recently.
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
