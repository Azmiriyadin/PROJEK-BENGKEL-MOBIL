'use client';
import React from 'react';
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
import type { ServiceAppointmentWithDetails, ServiceType } from '@/lib/types';
import { AddBookingDialog } from '@/components/dashboard/add-booking-dialog';
import { BookingActions } from '@/components/dashboard/booking-actions';
import { useSWR } from 'swr';
import { createSupabaseBrowserClient } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';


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

const fetcher = async (url: string) => {
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase.from(url).select('*');
    return data;
}


export default function BookingsPage() {
    // We fetch initial data on the server, but use SWR on the client to keep it up to date.
    // This gives us the best of both worlds: fast initial load and dynamic updates.
    const { data: customers, isLoading: isLoadingCustomers } = useSWR('customers', fetcher);
    const { data: vehicles, isLoading: isLoadingVehicles } = useSWR('vehicles', fetcher);
    const { data: serviceTypes, isLoading: isLoadingServiceTypes } = useSWR('service_types', fetcher);
    const { data: appointments, isLoading: isLoadingAppointments } = useSWR('appointments', async () => {
         const supabase = createSupabaseBrowserClient();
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
    });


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
    
    const isLoading = isLoadingCustomers || isLoadingVehicles || isLoadingServiceTypes || isLoadingAppointments;

    return (
        <>
            <PageHeader title="Service Bookings" description="Manage all your service appointments.">
                 <AddBookingDialog 
                    customers={customers || []} 
                    vehicles={vehicles || []}
                    serviceTypes={serviceTypes as ServiceType[] || []}
                 />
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
                             {isLoading && (
                                Array.from({ length: 5 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                                    <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                                </TableRow>
                                ))
                             )}
                             {!isLoading && appointments && appointments.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center">
                                        No appointments found.
                                    </TableCell>
                                </TableRow>
                            )}
                            {!isLoading && appointments && appointments.map((appointment) => (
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
