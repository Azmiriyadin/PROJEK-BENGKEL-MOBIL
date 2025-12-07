'use client';

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { InventoryItem } from '@/lib/types';
import { ScrollArea } from '../ui/scroll-area';
import { PlusCircle } from 'lucide-react';

type AddInvoiceItemDialogProps = {
  children: React.ReactNode;
  inventory: InventoryItem[];
  onAddItem: (item: { description: string; quantity: number; price: number }) => void;
};

const commonServices = [
  { description: "Jasa Ganti Oli Standar", price: 100000 },
  { description: "Jasa Rotasi Ban", price: 75000 },
  { description: "Jasa Pemeriksaan Rem", price: 100000 },
  { description: "Jasa Balancing Roda", price: 50000 },
  { description: "Jasa Spooring 3D", price: 250000 },
  { description: "Jasa Servis AC Lengkap", price: 450000 },
];

const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

export function AddInvoiceItemDialog({ children, inventory, onAddItem }: AddInvoiceItemDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [customDescription, setCustomDescription] = useState('');
  const [customQuantity, setCustomQuantity] = useState(1);
  const [customPrice, setCustomPrice] = useState(0);

  const handleAddItem = (item: { description: string; quantity: number; price: number }) => {
    onAddItem(item);
    setIsOpen(false);
  };

  const handleAddCustomItem = () => {
    if (customDescription && customQuantity > 0 && customPrice >= 0) {
      handleAddItem({
        description: customDescription,
        quantity: customQuantity,
        price: customPrice,
      });
      setCustomDescription('');
      setCustomQuantity(1);
      setCustomPrice(0);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Item or Service to Invoice</DialogTitle>
        </DialogHeader>
        <Tabs defaultValue="custom">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="custom">Custom</TabsTrigger>
            <TabsTrigger value="services">Services</TabsTrigger>
            <TabsTrigger value="inventory">Inventory</TabsTrigger>
          </TabsList>

          {/* Custom Item Tab */}
          <TabsContent value="custom">
            <div className="space-y-4 p-4">
              <h3 className="font-medium">Add Custom Item or Service</h3>
              <div>
                <Label htmlFor="custom-desc">Description</Label>
                <Input
                  id="custom-desc"
                  value={customDescription}
                  onChange={(e) => setCustomDescription(e.target.value)}
                  placeholder="e.g., Jasa Poles Bodi"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="custom-qty">Quantity</Label>
                  <Input
                    id="custom-qty"
                    type="number"
                    value={customQuantity}
                    onChange={(e) => setCustomQuantity(parseInt(e.target.value, 10))}
                    min="1"
                  />
                </div>
                <div>
                  <Label htmlFor="custom-price">Unit Price (Rp)</Label>
                  <Input
                    id="custom-price"
                    type="number"
                    value={customPrice}
                    onChange={(e) => setCustomPrice(parseFloat(e.target.value))}
                    min="0"
                    step="1000"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
                <Button onClick={handleAddCustomItem}>Add Custom Item</Button>
            </DialogFooter>
          </TabsContent>

          {/* Common Services Tab */}
          <TabsContent value="services">
             <ScrollArea className="h-72">
                <div className="p-1">
                    {commonServices.map((service, index) => (
                    <div key={index} className="flex items-center justify-between p-2 hover:bg-muted rounded-md">
                        <div>
                            <p className="font-medium">{service.description}</p>
                            <p className="text-sm text-muted-foreground">{formatRupiah(service.price)}</p>
                        </div>
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleAddItem({ ...service, quantity: 1 })}
                        >
                            <PlusCircle className="h-4 w-4 mr-2" /> Add
                        </Button>
                    </div>
                    ))}
                </div>
             </ScrollArea>
          </TabsContent>

          {/* Inventory Items Tab */}
          <TabsContent value="inventory">
            <ScrollArea className="h-72">
                 <div className="p-1">
                    {inventory.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-2 hover:bg-muted rounded-md">
                        <div>
                            <p className="font-medium">{item.name}</p>
                            <p className="text-sm text-muted-foreground">{formatRupiah(item.price)}</p>
                        </div>
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleAddItem({ description: item.name, price: item.price, quantity: 1 })}
                        >
                             <PlusCircle className="h-4 w-4 mr-2" /> Add
                        </Button>
                    </div>
                    ))}
                 </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
