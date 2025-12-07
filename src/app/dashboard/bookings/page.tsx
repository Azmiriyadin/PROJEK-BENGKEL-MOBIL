"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { useDB } from '@/app/firebase-provider';
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import type { ServiceAppointment, Customer, Vehicle, ServiceAppointmentWithDetails } from '@/lib/types';
import { NewBookingForm } from '@/components/dashboard/new-booking-form';
import { useToast } from '@/hooks/use-toast';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';

export default function BookingsPage() {
    const db = useDB();
    const { toast } = useToast();
    const [appointments, setAppointments] = useState<ServiceAppointmentWithDetails[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [isFormOpen, setIsFormOpen] = useState(false);

    const fetchBookingData = useCallback(() => {
        if (!db) return;

        const unsubCustomers = onSnapshot(collection(db, 'customers'), (snapshot) => {
            const customerList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Customer));
            setCustomers(customerList);
        });

        const unsubVehicles = onSnapshot(collection(db, 'vehicles'), (snapshot) => {
            const vehicleList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle));
            setVehicles(vehicleList);
        });
        
        const appointmentsQuery = query(collection(db, 'appointments'), orderBy('scheduledAt', 'desc'));
        const unsubAppointments = onSnapshot(appointmentsQuery, (snapshot) => {
            const appointmentList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ServiceAppointment));
            
            // We need to wait for customers and vehicles to be populated before we can join them.
            // A better approach for larger datasets would be to fetch them on demand.
            setAppointments(prev => {
                const customerData = customers.length > 0 ? customers : prev.map(p => p.customer).filter(Boolean) as Customer[];
                const vehicleData = vehicles.length > 0 ? vehicles : prev.map(p => p.vehicle).filter(Boolean) as Vehicle[];
                
                 return appointmentList.map(appointment => ({
                    ...appointment,
                    customer: customerData.find(c => c.id === appointment.customerId),
                    vehicle: vehicleData.find(v => v.id === appointment.vehicleId),
                }));
            });
        }, (error) => {
            console.error("Error fetching appointments:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch booking data.' });
        });


        return () => {
            unsubCustomers();
            unsubVehicles();
            unsubAppointments();
        };

    }, [db, toast, customers, vehicles]);

    useEffect(() => {
        const unsubscribe = fetchBookingData();
        return () => unsubscribe && unsubscribe();
    }, [fetchBookingData]);


    return (
        <>
            <PageHeader title="Service Bookings" description="Manage all your service appointments.">
                 <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            New Booking
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>Create New Booking</DialogTitle>
                        </DialogHeader>
                        <NewBookingForm customers={customers} vehicles={vehicles} onFormSubmit={() => { setIsFormOpen(false); }} />
                    </DialogContent>
                </Dialog>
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
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                             {appointments.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center">
                                        No appointments found.
                                    </TableCell>
                                </TableRow>
                            )}
                            {appointments.map((appointment) => (
                                <TableRow key={appointment.id}>
                                    <TableCell className="font-medium">{appointment.customer?.name || 'Unknown'}</TableCell>
                                    <TableCell>{appointment.vehicle ? `${appointment.vehicle.make} ${appointment.vehicle.model}` : 'Unknown'}</TableCell>
                                    <TableCell>{appointment.serviceType}</TableCell>
                                    <TableCell>{format(appointment.scheduledAt.toDate(), "PPP p")}</TableCell>
                                    <TableCell>
                                        <Badge variant={appointment.status === 'Completed' ? 'secondary' : appointment.status === 'Cancelled' ? 'destructive' : 'default'}>
                                            {appointment.status}
                                        </Badge>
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
