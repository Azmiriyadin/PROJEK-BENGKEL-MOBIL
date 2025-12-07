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
import { NewVehicleForm } from '@/components/dashboard/new-vehicle-form';
import type { Customer } from '@/lib/types';
import { useMounted } from '@/hooks/use-mounted';


export function AddVehicleDialog({ customers }: { customers: Customer[]}) {
    const [isOpen, setIsOpen] = useState(false);
    const isMounted = useMounted();

    if (!isMounted) {
        return (
            <Button variant="secondary" disabled>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Vehicle
            </Button>
        );
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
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
                <NewVehicleForm customers={customers} onFormSubmit={() => { setIsOpen(false); }} />
            </DialogContent>
        </Dialog>
    )
}
