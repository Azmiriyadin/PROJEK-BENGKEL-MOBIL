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
import type { Customer, Vehicle } from '@/lib/types';

type AddBookingDialogProps = {
    customers: Pick<Customer, 'id' | 'name'>[];
    vehicles: (Pick<Vehicle, 'id' | 'make' | 'model' | 'license_plate' | 'customer_id'>)[];
}

export function AddBookingDialog({ customers, vehicles }: AddBookingDialogProps) {
    const [isOpen, setIsOpen] = useState(false);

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
                <NewBookingForm customers={customers} vehicles={vehicles} onFormSubmit={() => { setIsOpen(false); }} />
            </DialogContent>
        </Dialog>
    )
}
