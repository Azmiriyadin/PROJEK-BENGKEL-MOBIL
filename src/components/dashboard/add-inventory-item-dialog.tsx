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
import { NewInventoryItemForm } from '@/components/dashboard/new-inventory-item-form';
import { useMounted } from '@/hooks/use-mounted';


export function AddInventoryItemDialog() {
    const [isOpen, setIsOpen] = useState(false);
    const isMounted = useMounted();

    if (!isMounted) {
        return (
            <Button disabled>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Item
            </Button>
        );
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Item
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Add New Inventory Item</DialogTitle>
                </DialogHeader>
                <NewInventoryItemForm onFormSubmit={() => { setIsOpen(false); }} />
            </DialogContent>
        </Dialog>
    )
}
