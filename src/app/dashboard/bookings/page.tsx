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
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import type { ServiceAppointmentWithDetails } from '@/lib/types';
import { AddBookingDialog } from '@/components/dashboard/add-booking-dialog';
import { BookingActions } from '@/components/dashboard/booking-actions';


async function getBookingData(supabase: ReturnType<typeof createServerClient>) {
    const { data, error } = await supabase
        .from('appointments')
        .select(`
            *,
            customers (id, name),
            vehicles (id, make, model)
        `)
        .order('scheduled_at', { ascending: false });

    if (error) {
        console.error("Error fetching booking data:", error);
        return [];
    }
    return data as ServiceAppointmentWithDetails[];
}


export default async function BookingsPage() {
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

    const appointments = await getBookingData(supabase);
    const { data: customers } = await supabase.from('customers').select('id, name');
    const { data: vehicles } = await supabase.from('vehicles').select('id, make, model, license_plate, customer_id');

    const getStatusBadge = (status: ServiceAppointmentWithDetails['status']) => {
        switch (status) {
            case 'Completed':
                return 'secondary';
            case 'Cancelled':
                return 'destructive';
            case 'In Progress':
                return 'default';
            case 'Scheduled':
            default:
                return 'outline';
        }
    }

    return (
        <>
            <PageHeader title="Service Bookings" description="Manage all your service appointments.">
                 <AddBookingDialog customers={customers || []} vehicles={vehicles || []}/>
            </PageHeader>
            <Card>
                <CardHeader>
                    <CardTitle>All Appointments</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Customer</TableHead>
                                <TableHead>Vehicle</TableHead>
                                <TableHead>Service</TableHead>
                                <TableHead>Date & Time</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead><span className="sr-only">Actions</span></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                             {appointments.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center">
                                        No appointments found.
                                    </TableCell>
                                </TableRow>
                            )}
                            {appointments.map((appointment) => (
                                <TableRow key={appointment.id}>
                                    <TableCell className="font-medium">{appointment.customers?.name || 'Unknown'}</TableCell>
                                    <TableCell>{appointment.vehicles ? `${appointment.vehicles.make} ${appointment.vehicles.model}` : 'Unknown'}</TableCell>
                                    <TableCell>{appointment.service_type}</TableCell>
                                    <TableCell>{format(new Date(appointment.scheduled_at), "PPP p")}</TableCell>
                                    <TableCell>
                                        <Badge variant={getStatusBadge(appointment.status)}>
                                            {appointment.status}
                                        </Badge>
                                    </TableCell>
                                     <TableCell>
                                       <BookingActions appointment={appointment} />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </>
    );
}
