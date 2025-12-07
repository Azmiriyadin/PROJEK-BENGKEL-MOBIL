"use client";
import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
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


export default function BookingsPage() {
    const [appointments, setAppointments] = useState<ServiceAppointmentWithDetails[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [isFormOpen, setIsFormOpen] = useState(false);

    useEffect(() => {
        const qCustomers = query(collection(db, "customers"));
        const unsubCustomers = onSnapshot(qCustomers, (querySnapshot) => {
            const customersData: Customer[] = [];
            querySnapshot.forEach((doc) => {
                customersData.push({ id: doc.id, ...doc.data() } as Customer);
            });
            setCustomers(customersData);
        });

        const qVehicles = query(collection(db, "vehicles"));
        const unsubVehicles = onSnapshot(qVehicles, (querySnapshot) => {
            const vehiclesData: Vehicle[] = [];
            querySnapshot.forEach((doc) => {
                vehiclesData.push({ id: doc.id, ...doc.data() } as Vehicle);
            });
            setVehicles(vehiclesData);
        });

        return () => {
            unsubCustomers();
            unsubVehicles();
        };
    }, []);

    useEffect(() => {
        if (customers.length === 0 || vehicles.length === 0) return;

        const qAppointments = query(collection(db, "appointments"));
        const unsubAppointments = onSnapshot(qAppointments, (querySnapshot) => {
            const appointmentsData: ServiceAppointmentWithDetails[] = [];
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                const appointment = {
                    id: doc.id,
                    ...data,
                    scheduledAt: data.scheduledAt.toDate()
                } as ServiceAppointment;

                appointmentsData.push({
                    ...appointment,
                    customer: customers.find(c => c.id === appointment.customerId),
                    vehicle: vehicles.find(v => v.id === appointment.vehicleId)
                });
            });
            setAppointments(appointmentsData.sort((a, b) => b.scheduledAt.getTime() - a.scheduledAt.getTime()));
        });

        return () => unsubAppointments();
    }, [customers, vehicles]);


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
                        <NewBookingForm customers={customers} vehicles={vehicles} onFormSubmit={() => setIsFormOpen(false)} />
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
                                    <TableCell>{format(appointment.scheduledAt, "PPP p")}</TableCell>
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
