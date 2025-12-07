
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, Clock } from "lucide-react";
import { cn, createSupabaseBrowserClient } from "@/lib/utils";
import { format, setHours, setMinutes } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import type { Customer, Vehicle } from "@/lib/types";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";


const formSchema = z.object({
  customer_id: z.string().uuid({ message: "Customer is required." }),
  vehicle_id: z.string().uuid({ message: "Vehicle is required." }),
  service_type: z.string().min(1, { message: "Service type is required." }),
  scheduled_at: z.date({ required_error: "A date and time is required." }),
});

type NewBookingFormProps = {
  customers: Pick<Customer, 'id' | 'name'>[];
  vehicles: (Pick<Vehicle, 'id' | 'make' | 'model' | 'license_plate' | 'customer_id'>)[];
  onFormSubmit: () => void;
};

export function NewBookingForm({ customers, vehicles, onFormSubmit }: NewBookingFormProps) {
  const supabase = createSupabaseBrowserClient();
  const router = useRouter();
  const { toast } = useToast();
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      service_type: "",
      scheduled_at: new Date(),
    },
  });

  const customerVehicles = vehicles.filter(v => v.customer_id === selectedCustomerId);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const { error } = await supabase.from("appointments").insert([{
      ...values,
      scheduled_at: values.scheduled_at.toISOString(),
      status: "Scheduled",
    }]);

    if (error) {
       toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: error.message || "There was a problem with your request.",
      });
      return;
    }
    
    toast({
      title: "Success!",
      description: "New booking has been created.",
    });
    form.reset();
    onFormSubmit();
    router.refresh();
  }
  
  const scheduledAt = form.watch('scheduled_at');

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="customer_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Customer</FormLabel>
              <Select onValueChange={(value) => {
                field.onChange(value);
                setSelectedCustomerId(value);
                form.setValue("vehicle_id", ""); // Reset vehicle when customer changes
              }} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a customer" />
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
        <FormField
          control={form.control}
          name="vehicle_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Vehicle</FormLabel>
              <Select onValueChange={field.onChange} value={field.value} disabled={!selectedCustomerId}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a vehicle" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {customerVehicles.map((vehicle) => (
                    <SelectItem key={vehicle.id} value={vehicle.id}>
                      {`${vehicle.make} ${vehicle.model} (${vehicle.license_plate})`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="service_type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Service Type</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Oil Change, Tire Rotation" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="scheduled_at"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Date & Time</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP p")
                      ) : (
                        <span>Pick a date</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) =>
                      date < new Date(new Date().setHours(0,0,0,0))
                    }
                    initialFocus
                  />
                  <div className="p-3 border-t border-border">
                    <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground"/>
                        <p className="text-sm text-muted-foreground">Service Time</p>
                    </div>
                     <div className="grid grid-cols-2 gap-2 mt-2">
                        <Input
                            type="number"
                            placeholder="Hour"
                            value={format(scheduledAt, 'HH')}
                            onChange={(e) => {
                                const newDate = setHours(scheduledAt, parseInt(e.target.value) || 0);
                                form.setValue('scheduled_at', newDate);
                            }}
                            min="0"
                            max="23"
                        />
                        <Input
                            type="number"
                            placeholder="Minute"
                            value={format(scheduledAt, 'mm')}
                            onChange={(e) => {
                                const newDate = setMinutes(scheduledAt, parseInt(e.target.value) || 0);
                                form.setValue('scheduled_at', newDate);
                            }}
                            min="0"
                            max="59"
                        />
                     </div>
                  </div>
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? 'Saving...' : 'Create Booking'}
        </Button>
      </form>
    </Form>
  );
}

