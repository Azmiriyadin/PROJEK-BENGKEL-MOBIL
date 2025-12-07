import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Users, Calendar, Box, Wrench } from "lucide-react";
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { isToday } from 'date-fns';

export default async function DashboardPage() {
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
          },
        }
      )

    const { data: appointments } = await supabase.from('appointments').select('id, scheduled_at, status');
    const { count: totalCustomers } = await supabase.from('customers').select('*', { count: 'exact', head: true });
    const { data: inventory } = await supabase.from('inventory').select('quantity, low_stock_threshold');
    
    const upcomingAppointments = appointments?.filter(a => new Date(a.scheduled_at) > new Date() && a.status === 'Scheduled').length || 0;
    const servicesToday = appointments?.filter(a => isToday(new Date(a.scheduled_at))).length || 0;
    const lowStockItems = inventory?.filter(i => i.quantity < i.low_stock_threshold).length || 0;

  return (
    <>
      <PageHeader title="Dashboard" description="A quick overview of your workshop." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingAppointments}</div>
            <p className="text-xs text-muted-foreground">Services scheduled for the coming days.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <Box className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lowStockItems}</div>
            <p className="text-xs text-muted-foreground">Items that need reordering soon.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCustomers}</div>
            <p className="text-xs text-muted-foreground">Total number of registered customers.</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Services Today</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{servicesToday}</div>
            <p className="text-xs text-muted-foreground">Vehicles being serviced today.</p>
          </CardContent>
        </Card>
      </div>
      <div className="mt-8">
        {/* Placeholder for more complex charts or tables */}
        <Card>
            <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">Activity feed will be shown here.</p>
            </CardContent>
        </Card>
      </div>
    </>
  );
}
