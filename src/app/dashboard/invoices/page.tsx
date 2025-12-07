"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { useDB } from '@/app/firebase-provider';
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
import { useToast } from '@/hooks/use-toast';
import { collection, onSnapshot, query, where, doc, getDoc } from 'firebase/firestore';
import type { ServiceAppointment, Customer, Vehicle } from '@/lib/types';


export default function InvoicesPage() {
    const db = useDB();
    const { toast } = useToast();
    const [completedServices, setCompletedServices] = useState<any[]>([]);
    
    const fetchCompletedServices = useCallback(async () => {
        if (!db) return;
        const q = query(collection(db, "appointments"), where("status", "==", "Completed"));

        const unsubscribe = onSnapshot(q, async (querySnapshot) => {
            const services: any[] = [];
            for (const appointmentDoc of querySnapshot.docs) {
                const appointmentData = appointmentDoc.data() as ServiceAppointment;
                
                let customerData: Customer | null = null;
                if (appointmentData.customerId) {
                    const customerRef = doc(db, 'customers', appointmentData.customerId);
                    const customerSnap = await getDoc(customerRef);
                    if(customerSnap.exists()){
                        customerData = customerSnap.data() as Customer;
                    }
                }

                let vehicleData: Vehicle | null = null;
                if(appointmentData.vehicleId) {
                    const vehicleRef = doc(db, 'vehicles', appointmentData.vehicleId);
                    const vehicleSnap = await getDoc(vehicleRef);
                     if(vehicleSnap.exists()){
                        vehicleData = vehicleSnap.data() as Vehicle;
                    }
                }

                services.push({
                    id: appointmentDoc.id,
                    ...appointmentData,
                    customers: customerData,
                    vehicles: vehicleData,
                });
            }
            setCompletedServices(services);
        }, (error) => {
            console.error("Error fetching completed services:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch completed services.' });
        });

        return unsubscribe;
    }, [db, toast]);

    useEffect(() => {
        fetchCompletedServices();
    }, [fetchCompletedServices]);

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
                                    <TableCell>{appointment.serviceType}</TableCell>
                                    <TableCell>{format(appointment.scheduledAt.toDate(), "PPP")}</TableCell>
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
