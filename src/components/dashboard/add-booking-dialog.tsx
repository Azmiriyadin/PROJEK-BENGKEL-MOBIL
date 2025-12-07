'use client';
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { NewBookingForm } from '@/components/dashboard/new-booking-form';
import type { Customer, Vehicle, ServiceType } from '@/lib/types';
import { useMounted } from '@/hooks/use-mounted';

type AddBookingDialogProps = {
    customers: Pick<Customer, 'id' | 'name'>[];
    vehicles: (Pick<Vehicle, 'id' | 'make' | 'model' | 'license_plate' | 'customer_id'>)[];
    serviceTypes: ServiceType[];
    onBookingCreated: () => void;
}

export function AddBookingDialog({ customers, vehicles, serviceTypes, onBookingCreated }: AddBookingDialogProps) {
    const [isOpen, setIsOpen] = useState(false);
    const isMounted = useMounted();

    const handleFormSubmit = () => {
        setIsOpen(false);
        onBookingCreated();
    }

    if (!isMounted) {
        return (
            <Button disabled>
                <PlusCircle className="mr-2 h-4 w-4" />
                New Booking
            </Button>
        );
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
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
                <NewBookingForm customers={customers} vehicles={vehicles} serviceTypes={serviceTypes} onFormSubmit={handleFormSubmit} />
            </DialogContent>
        </Dialog>
    )
}
