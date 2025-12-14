import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'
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
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ServiceType } from '@/lib/types';

async function getServiceTypes(supabase: ReturnType<typeof createServerClient>) {
  const { data, error } = await supabase.from('service_types').select('*').order('name');
  if (error) {
    console.error("Error fetching service types:", error);
    return [];
  }
  return data as ServiceType[];
}


export default async function ServicesPage() {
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

    const services = await getServiceTypes(supabase);

    const formatRupiah = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };


    return (
        <>
            <PageHeader title="Service Types" description="Manage the predefined services your workshop offers.">
                <div className='flex gap-2'>
                    {/* Add New Service Dialog can go here */}
                </div>
            </PageHeader>
            <Card>
                <CardHeader>
                    <CardTitle>Service List</CardTitle>
                    <CardDescription>
                        This is the list of services that will appear in the booking form.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Service Name</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead className="text-right">Default Price</TableHead>
                                <TableHead><span className="sr-only">Actions</span></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {services.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center">
                                        No services found.
                                    </TableCell>
                                </TableRow>
                            )}
                            {services.map((service) => (
                                <TableRow key={service.id}>
                                    <TableCell className="font-medium">{service.name}</TableCell>
                                    <TableCell>{service.description}</TableCell>
                                    <TableCell className="text-right">{formatRupiah(service.price)}</TableCell>
                                    <TableCell>
                                       {/* <ServiceTypeActions service={service} /> */}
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

    