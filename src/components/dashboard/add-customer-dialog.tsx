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
import { NewCustomerForm } from '@/components/dashboard/new-customer-form';
import { useMounted } from '@/hooks/use-mounted';

export function AddCustomerDialog() {
    const [isOpen, setIsOpen] = useState(false);
    const isMounted = useMounted();

    if (!isMounted) {
        return (
            <Button disabled>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Customer
            </Button>
        );
    }

    return (
         <Dialog open={isOpen} onOpenChange={setIsOpen}>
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
                <NewCustomerForm onFormSubmit={() => { setIsOpen(false); }} />
            </DialogContent>
        </Dialog>
    )
}
