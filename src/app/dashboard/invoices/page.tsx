"use client";
import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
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
import type { ServiceAppointment, Customer, Vehicle } from '@/lib/types';

export default function InvoicesPage() {
    const [completedServices, setCompletedServices] = useState<ServiceAppointment[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);

    useEffect(() => {
        const q = query(collection(db, "appointments"), where("status", "==", "Completed"));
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
            setCompletedServices(appointmentsData);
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
                                    <TableCell className="font-medium">{getCustomerName(appointment.customerId)}</TableCell>
                                    <TableCell>{getVehicleDesc(appointment.vehicleId)}</TableCell>
                                    <TableCell>{appointment.serviceType}</TableCell>
                                    <TableCell>{format(appointment.scheduledAt, "PPP")}</TableCell>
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
