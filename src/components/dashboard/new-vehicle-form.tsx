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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDB } from "@/app/firebase-provider";
import { useToast } from "@/hooks/use-toast";
import type { Customer } from "@/lib/types";
import { addDoc, collection } from "firebase/firestore";

const formSchema = z.object({
  customerId: z.string().min(1, { message: "Customer is required." }),
  make: z.string().min(2, { message: "Make is required." }),
  model: z.string().min(1, { message: "Model is required." }),
  year: z.coerce.number().min(1900, { message: "Invalid year." }).max(new Date().getFullYear() + 1, { message: "Invalid year." }),
  licensePlate: z.string().min(2, { message: "License plate is required." }),
  vin: z.string().optional(),
});

type NewVehicleFormProps = {
  customers: Customer[];
  onFormSubmit: () => void;
};

export function NewVehicleForm({ customers, onFormSubmit }: NewVehicleFormProps) {
  const db = useDB();
  const { toast } = useToast();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      make: "",
      model: "",
      year: new Date().getFullYear(),
      licensePlate: "",
      vin: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!db) return;
    try {
      await addDoc(collection(db, "vehicles"), values);
      toast({
        title: "Success!",
        description: "New vehicle has been added.",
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
          name="customerId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Owner</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select the vehicle owner" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
         <div className="grid grid-cols-2 gap-4">
            <FormField
                control={form.control}
                name="make"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Make</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., Toyota" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="model"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Model</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., Camry" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
        </div>
        <div className="grid grid-cols-2 gap-4">
            <FormField
                control={form.control}
                name="year"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Year</FormLabel>
                    <FormControl>
                    <Input type="number" placeholder="e.g., 2022" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
             <FormField
                control={form.control}
                name="licensePlate"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>License Plate</FormLabel>
                    <FormControl>
                    <Input placeholder="e.g., B 1234 XYZ" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
        </div>

        <FormField
          control={form.control}
          name="vin"
          render={({ field }) => (
            <FormItem>
              <FormLabel>VIN (Optional)</FormLabel>
              <FormControl>
                <Input placeholder="Vehicle Identification Number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full">Add Vehicle</Button>
      </form>
    </Form>
  );
}
