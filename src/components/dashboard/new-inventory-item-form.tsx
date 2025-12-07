"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useDB } from "@/app/firebase-provider";
import { useToast } from "@/hooks/use-toast";
import { addDoc, collection } from "firebase/firestore";

const formSchema = z.object({
  name: z.string().min(2, { message: "Item name is required." }),
  sku: z.string().min(2, { message: "SKU is required." }),
  quantity: z.coerce.number().int().min(0, { message: "Quantity can't be negative." }),
  price: z.coerce.number().min(0, { message: "Price can't be negative." }),
  supplier: z.string().min(2, { message: "Supplier is required." }),
  lowStockThreshold: z.coerce.number().int().min(0, { message: "Threshold can't be negative." }),
});

type NewInventoryItemFormProps = {
  onFormSubmit: () => void;
};

export function NewInventoryItemForm({ onFormSubmit }: NewInventoryItemFormProps) {
  const db = useDB();
  const { toast } = useToast();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      sku: "",
      quantity: 0,
      price: 0,
      supplier: "",
      lowStockThreshold: 10,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!db) return;
    try {
      await addDoc(collection(db, "inventory"), values);
      toast({
        title: "Success!",
        description: "New inventory item has been added.",
      });
      form.reset();
      onFormSubmit();
    } catch (error) {
      const fbError = error as { message?: string };
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: fbError.message || "There was a problem with your request.",
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Item Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Spark Plug" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="sku"
          render={({ field }) => (
            <FormItem>
              <FormLabel>SKU</FormLabel>
              <FormControl>
                <Input placeholder="e.g., NGK-BKR6E-11" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="quantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quantity</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Price ($)</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="supplier"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Supplier</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Auto Parts Inc." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
            control={form.control}
            name="lowStockThreshold"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Low Stock Threshold</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        <Button type="submit" className="w-full">Add Item</Button>
      </form>
    </Form>
  );
}
