import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { appointments, inventory, customers } from "@/lib/dummy-data";
import { Users, Calendar, Box, Wrench } from "lucide-react";

export default function DashboardPage() {
    const upcomingAppointments = appointments.filter(a => a.status === 'Scheduled').length;
    const lowStockItems = inventory.filter(i => i.quantity < i.lowStockThreshold).length;
    const totalCustomers = customers.length;
    const servicesToday = appointments.filter(a => a.scheduledAt.toDateString() === new Date().toDateString()).length;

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
