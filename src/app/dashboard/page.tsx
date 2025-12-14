import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Users, DollarSign, Wrench, Archive, Activity, Calendar } from "lucide-react";
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { isToday, startOfMonth, subDays } from 'date-fns';
import { RecentBookings } from "@/components/dashboard/recent-bookings";
import { OverviewChart } from "@/components/dashboard/overview-chart";
import type { ServiceAppointmentWithDetails } from "@/lib/types";

// Helper function to get the start of the current month
const getStartOfCurrentMonth = () => startOfMonth(new Date());
// Helper function to get the date 7 days ago
const getStartOfLast7Days = () => subDays(new Date(), 7);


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
            set(name: string, value: string, options: CookieOptions) {
              cookieStore.set({ name, value, ...options })
            },
            remove(name: string, options: CookieOptions) {
              cookieStore.set({ name, value: '', ...options })
            },
          },
        }
      )

    const startOfMonth = getStartOfCurrentMonth().toISOString();
    const startOfLast7Days = getStartOfLast7Days().toISOString();
    
    // --- Data Fetching for Statistics ---
    
    // 1. Total Revenue (This Month)
    const { data: invoicesThisMonth, error: invoiceError } = await supabase
      .from('invoices')
      .select('amount')
      .gte('issued_at', startOfMonth);
    const totalRevenue = invoicesThisMonth?.reduce((sum, inv) => sum + inv.amount, 0) || 0;

    // 2. Services Completed (This Month)
    const { count: servicesCompleted } = await supabase
        .from('appointments')
        .select('*', { count: 'exact', head: true })
        .in('status', ['Completed', 'Invoiced'])
        .gte('scheduled_at', startOfMonth);
    
    // 3. New Customers (This Month)
    const { count: newCustomers } = await supabase
        .from('customers')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', startOfMonth);

    // 4. Low Stock Items
    const { data: inventory, error: inventoryError } = await supabase.from('inventory').select('quantity, low_stock_threshold');
    const lowStockItems = inventory?.filter(i => i.quantity < i.low_stock_threshold).length || 0;

    // 5. Recent Bookings
    const { data: recentBookingsData, error: bookingsError } = await supabase
      .from('appointments')
      .select(`*, customers (name), vehicles (make, model)`)
      .order('created_at', { ascending: false })
      .limit(5);

    const recentBookings = (recentBookingsData as ServiceAppointmentWithDetails[]) || [];

    // 6. Revenue for Chart (Last 7 Days)
    const { data: recentInvoices, error: recentInvoicesError } = await supabase
      .from('invoices')
      .select('issued_at, amount')
      .gte('issued_at', startOfLast7Days);

  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <>
      <PageHeader title="Dashboard" description="A quick overview of your workshop's performance." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue (This Month)</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatRupiah(totalRevenue)}</div>
            <p className="text-xs text-muted-foreground">From {invoicesThisMonth?.length || 0} invoices</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Services Completed (This Month)</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{servicesCompleted || 0}</div>
            <p className="text-xs text-muted-foreground">Services marked as completed or invoiced</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Customers (This Month)</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{newCustomers || 0}</div>
             <p className="text-xs text-muted-foreground">New client profiles created</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <Archive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lowStockItems}</div>
            <p className="text-xs text-muted-foreground">Items that need reordering soon.</p>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 mt-8">
        <Card className="lg:col-span-4">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Weekly Revenue Overview
                </CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
                <OverviewChart data={recentInvoices || []} />
            </CardContent>
        </Card>
        <Card className="lg:col-span-3">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Recent Bookings
                </CardTitle>
                 <CardDescription>
                    The 5 most recently created appointments.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <RecentBookings bookings={recentBookings} />
            </CardContent>
        </Card>
      </div>
    </>
  );
}

    