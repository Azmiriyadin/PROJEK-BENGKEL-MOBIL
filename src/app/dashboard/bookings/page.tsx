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
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import type { ServiceAppointment, Customer, Vehicle } from '@/lib/types';

export default function BookingsPage() {
    const [appointments, setAppointments] = useState<ServiceAppointment[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);

    useEffect(() => {
        const q = query(collection(db, "appointments"));
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const appointmentsData: ServiceAppointment[] = [];
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                appointmentsData.push({ 
                    id: doc.id, 
                    ...data,
                    scheduledAt: data.scheduledAt.toDate()
                } as ServiceAppointment);
            });
            setAppointments(appointmentsData);
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        const q = query(collection(db, "customers"));
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const customersData: Customer[] = [];
            querySnapshot.forEach((doc) => {
                customersData.push({ id: doc.id, ...doc.data() } as Customer);
            });
            setCustomers(customersData);
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        const q = query(collection(db, "vehicles"));
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const vehiclesData: Vehicle[] = [];
            querySnapshot.forEach((doc) => {
                vehiclesData.push({ id: doc.id, ...doc.data() } as Vehicle);
            });
            setVehicles(vehiclesData);
        });
        return () => unsubscribe();
    }, []);

    const getCustomerName = (customerId: string) => customers.find(c => c.id === customerId)?.name || 'Unknown';
    const getVehicleDesc = (vehicleId: string) => {
        const v = vehicles.find(v => v.id === vehicleId);
        return v ? `${v.make} ${v.model}` : 'Unknown Vehicle';
    }

    return (
        <>
            <PageHeader title="Service Bookings" description="Manage all your service appointments.">
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    New Booking
                </Button>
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
                            {appointments.map((appointment) => (
                                <TableRow key={appointment.id}>
                                    <TableCell className="font-medium">{getCustomerName(appointment.customerId)}</TableCell>
                                    <TableCell>{getVehicleDesc(appointment.vehicleId)}</TableCell>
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
