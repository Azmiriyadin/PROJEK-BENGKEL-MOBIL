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
import { Badge } from "@/components/ui/badge";
import { InventorySuggestion } from "@/components/dashboard/inventory-suggestion";
import type { InventoryItem } from '@/lib/types';
import { NewInventoryItemForm } from '@/components/dashboard/new-inventory-item-form';
import { useToast } from '@/hooks/use-toast';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';

export default function InventoryPage() {
    const db = useDB();
    const { toast } = useToast();
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const [isFormOpen, setIsFormOpen] = useState(false);

    const fetchInventory = useCallback(() => {
        if (!db) return;
        const inventoryQuery = query(collection(db, 'inventory'), orderBy('name'));
        const unsubscribe = onSnapshot(inventoryQuery, (snapshot) => {
            const inventoryList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as InventoryItem));
            setInventory(inventoryList);
        }, (error) => {
            console.error("Error fetching inventory:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch inventory.' });
        });
        return unsubscribe;
    }, [db, toast]);

    useEffect(() => {
        const unsubscribe = fetchInventory();
        return () => unsubscribe && unsubscribe();
    }, [fetchInventory]);

    return (
        <>
            <PageHeader title="Inventory" description="Manage your spare parts and supplies.">
                <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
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
                        <NewInventoryItemForm onFormSubmit={() => { setIsFormOpen(false); }} />
                    </DialogContent>
                </Dialog>
            </PageHeader>
            <div className="grid gap-8">
                <InventorySuggestion />
                <Card>
                    <CardHeader>
                        <CardTitle>Stock Levels</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Item Name</TableHead>
                                    <TableHead>SKU</TableHead>
                                    <TableHead>Quantity</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead>Supplier</TableHead>
                                    <TableHead><span className="sr-only">Actions</span></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {inventory.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-24 text-center">
                                            No inventory items found.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {inventory.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell className="font-medium">
                                            {item.name}
                                            {item.quantity < item.lowStockThreshold && (
                                                <Badge variant="destructive" className="ml-2">Low Stock</Badge>
                                            )}
                                        </TableCell>
                                        <TableCell>{item.sku}</TableCell>
                                        <TableCell>{item.quantity}</TableCell>
                                        <TableCell>${item.price.toFixed(2)}</TableCell>
                                        <TableCell>{item.supplier}</TableCell>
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
                                                    <DropdownMenuItem>Adjust Stock</DropdownMenuItem>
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
            </div>
        </>
    );
}
