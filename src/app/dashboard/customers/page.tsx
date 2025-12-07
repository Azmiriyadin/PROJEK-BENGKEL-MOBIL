"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { useDB } from '@/app/firebase-provider';
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle, MoreHorizontal } from "lucide-react";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Customer, Vehicle } from '@/lib/types';
import { NewCustomerForm } from '@/components/dashboard/new-customer-form';
import { EditCustomerForm } from '@/components/dashboard/edit-customer-form';
import { useToast } from '@/hooks/use-toast';
import { NewVehicleForm } from '@/components/dashboard/new-vehicle-form';
import { collection, deleteDoc, doc, onSnapshot, orderBy, query } from 'firebase/firestore';


export default function CustomersPage() {
    const db = useDB();
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [isNewCustomerFormOpen, setIsNewCustomerFormOpen] = useState(false);
    const [isNewVehicleFormOpen, setIsNewVehicleFormOpen] = useState(false);
    const [isEditCustomerFormOpen, setIsEditCustomerFormOpen] = useState(false);
    const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const { toast } = useToast();

    const fetchCustomers = useCallback(() => {
        if (!db) return;
        const customersQuery = query(collection(db, 'customers'), orderBy('name'));
        const unsubscribe = onSnapshot(customersQuery, (snapshot) => {
            const customerList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Customer));
            setCustomers(customerList);
        }, (error) => {
            console.error("Error fetching customers:", error);
            toast({ variant: "destructive", title: "Error", description: "Could not fetch customers." });
        });
        return unsubscribe;
    }, [db, toast]);

    useEffect(() => {
        const unsubscribe = fetchCustomers();
        return () => unsubscribe && unsubscribe();
    }, [fetchCustomers]);

    const handleEditClick = (customer: Customer) => {
        setSelectedCustomer(customer);
        setIsEditCustomerFormOpen(true);
    };

    const handleDeleteClick = (customer: Customer) => {
        setSelectedCustomer(customer);
        setIsDeleteAlertOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!selectedCustomer || !db) return;
        try {
            await deleteDoc(doc(db, 'customers', selectedCustomer.id));
            toast({
                title: "Success!",
                description: "Customer has been deleted.",
            });
            setIsDeleteAlertOpen(false);
            setSelectedCustomer(null);
        } catch (error) {
            const fbError = error as { message?: string };
            toast({
                variant: "destructive",
                title: "Uh oh! Something went wrong.",
                description: fbError.message || "There was a problem deleting the customer.",
            });
        }
    };

    return (
        <>
            <PageHeader title="Customers & Vehicles" description="Manage customer profiles and their vehicles.">
                <div className='flex gap-2'>
                    <Dialog open={isNewVehicleFormOpen} onOpenChange={setIsNewVehicleFormOpen}>
                        <DialogTrigger asChild>
                             <Button variant="secondary">
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Add Vehicle
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader>
                                <DialogTitle>Add New Vehicle</DialogTitle>
                            </DialogHeader>
                            <NewVehicleForm customers={customers} onFormSubmit={() => { setIsNewVehicleFormOpen(false); }} />
                        </DialogContent>
                    </Dialog>
                    <Dialog open={isNewCustomerFormOpen} onOpenChange={setIsNewCustomerFormOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Add Customer
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader>
                                <DialogTitle>Add New Customer</DialogTitle>
                            </DialogHeader>
                            <NewCustomerForm onFormSubmit={() => { setIsNewCustomerFormOpen(false); }} />
                        </DialogContent>
                    </Dialog>
                </div>
            </PageHeader>
            <Card>
                <CardHeader>
                    <CardTitle>Customer List</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Phone</TableHead>
                                <TableHead>Address</TableHead>
                                <TableHead><span className="sr-only">Actions</span></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {customers.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center">
                                        No customers found.
                                    </TableCell>
                                </TableRow>
                            )}
                            {customers.map((customer) => (
                                <TableRow key={customer.id}>
                                    <TableCell className="font-medium">{customer.name}</TableCell>
                                    <TableCell>{customer.email}</TableCell>
                                    <TableCell>{customer.phone}</TableCell>
                                    <TableCell>{customer.address}</TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button aria-haspopup="true" size="icon" variant="ghost">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                    <span className="sr-only">Toggle menu</span>
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                <DropdownMenuItem onClick={() => handleEditClick(customer)}>Edit</DropdownMenuItem>
                                                <DropdownMenuItem>View Service History</DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleDeleteClick(customer)} className="text-destructive">Delete</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Edit Customer Dialog */}
            <Dialog open={isEditCustomerFormOpen} onOpenChange={setIsEditCustomerFormOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Edit Customer</DialogTitle>
                    </DialogHeader>
                    {selectedCustomer && (
                        <EditCustomerForm
                            customer={selectedCustomer}
                            onFormSubmit={() => {
                                setIsEditCustomerFormOpen(false);
                                setSelectedCustomer(null);
                            }}
                        />
                    )}
                </DialogContent>
            </Dialog>

            {/* Delete Customer Alert Dialog */}
            <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the customer
                            and all associated data.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteConfirm}>Continue</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <VehiclesTable customers={customers} />
        </>
    );
}

function VehiclesTable({ customers }: { customers: Customer[] }) {
    const db = useDB();
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);

    const fetchVehicles = useCallback(() => {
        if (!db) return;
        const vehiclesQuery = collection(db, 'vehicles');
        const unsubscribe = onSnapshot(vehiclesQuery, (snapshot) => {
            const vehicleList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle));
            setVehicles(vehicleList);
        }, (error) => {
            console.error("Error fetching vehicles:", error);
        });
        return unsubscribe;
    }, [db]);

    useEffect(() => {
        const unsubscribe = fetchVehicles();
        return () => unsubscribe && unsubscribe();
    }, [fetchVehicles]);

    const getCustomerName = (customerId: string) => {
        return customers.find(c => c.id === customerId)?.name || 'Unknown';
    }

    return (
        <Card className="mt-8">
            <CardHeader>
                <CardTitle>Vehicle List</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>License Plate</TableHead>
                            <TableHead>Make & Model</TableHead>
                            <TableHead>Year</TableHead>
                            <TableHead>Owner</TableHead>
                            <TableHead><span className="sr-only">Actions</span></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {vehicles.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                    No vehicles found.
                                </TableCell>
                            </TableRow>
                        )}
                        {vehicles.map((vehicle) => (
                            <TableRow key={vehicle.id}>
                                <TableCell className="font-medium">{vehicle.licensePlate}</TableCell>
                                <TableCell>{vehicle.make} {vehicle.model}</TableCell>
                                <TableCell>{vehicle.year}</TableCell>
                                <TableCell>{getCustomerName(vehicle.customerId)}</TableCell>
                                <TableCell>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button aria-haspopup="true" size="icon" variant="ghost">
                                                <MoreHorizontal className="h-4 w-4" />
                                                <span className="sr-only">Toggle menu</span>
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                            <DropdownMenuItem>Edit</DropdownMenuItem>
                                            <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}
