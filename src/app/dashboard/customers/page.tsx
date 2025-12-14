import { cookies } from 'next/headers'
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { PageHeader } from "@/components/page-header";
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
import type { Customer, Vehicle } from '@/lib/types';
import { CustomerActions } from '@/components/dashboard/customer-actions';
import { AddCustomerDialog } from '@/components/dashboard/add-customer-dialog';
import { AddVehicleDialog } from '@/components/dashboard/add-vehicle-dialog';

async function getCustomers(supabase: ReturnType<typeof createServerClient>) {
  const { data, error } = await supabase.from('customers').select('*').order('created_at', { ascending: false });
  if (error) {
    console.error("Error fetching customers:", error);
    return [];
  }
  return data as Customer[];
}

async function getVehicles(supabase: ReturnType<typeof createServerClient>) {
    const { data, error } = await supabase.from('vehicles').select('*');
    if (error) {
        console.error("Error fetching vehicles:", error);
        return [];
    }
    return data as Vehicle[];
}

export default async function CustomersPage() {
    const cookieStore = cookies()
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
        return <div className='p-4'>Supabase credentials are not configured.</div>
    }

    const supabase = createServerClient(
        supabaseUrl,
        supabaseKey,
        {
          cookies: {
            get(name: string) {
              return cookieStore.get(name)?.value
            },
            set(name: string, value: string, options: CookieOptions) {
              cookieStore.set({ name, value, ...options })
            },
            remove(name: string, options: CookieOptions) {
              cookieStore.set({ name, value: '', ...options })
            },
          },
        }
    )

    const customers = await getCustomers(supabase);
    const vehicles = await getVehicles(supabase);

    const getCustomerName = (customerId: string) => {
        return customers.find(c => c.id === customerId)?.name || 'Unknown';
    }

    return (
        <>
            <PageHeader title="Customers & Vehicles" description="Manage customer profiles and their vehicles." />

            <div className="mb-8 flex gap-2">
                <AddCustomerDialog />
                <AddVehicleDialog customers={customers} />
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Customer List</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Phone</TableHead>
                                <TableHead>Address</TableHead>
                                <TableHead><span className="sr-only">Actions</span></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {customers.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center">
                                        No customers found. Click "Add Customer" to start.
                                    </TableCell>
                                </TableRow>
                            )}
                            {customers.map((customer) => (
                                <TableRow key={customer.id}>
                                    <TableCell className="font-medium">{customer.name}</TableCell>
                                    <TableCell>{customer.email}</TableCell>
                                    <TableCell>{customer.phone}</TableCell>
                                    <TableCell>{customer.address}</TableCell>
                                    <TableCell>
                                       <CustomerActions customer={customer} />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>


            <Card className="mt-8">
                <CardHeader>
                    <CardTitle>Vehicle List</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>License Plate</TableHead>
                                <TableHead>Make & Model</TableHead>
                                <TableHead>Year</TableHead>
                                <TableHead>Owner</TableHead>
                                <TableHead><span className="sr-only">Actions</span></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {vehicles.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center">
                                        No vehicles found. Click "Add Vehicle" to start.
                                    </TableCell>
                                </TableRow>
                            )}
                            {vehicles.map((vehicle) => (
                                <TableRow key={vehicle.id}>
                                    <TableCell className="font-medium">{vehicle.license_plate}</TableCell>
                                    <TableCell>{vehicle.make} {vehicle.model}</TableCell>
                                    <TableCell>{vehicle.year}</TableCell>
                                    <TableCell>{getCustomerName(vehicle.customer_id)}</TableCell>
                                    <TableCell>
                                        {/* Actions for vehicles can be added here */}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </>
    );
}

    