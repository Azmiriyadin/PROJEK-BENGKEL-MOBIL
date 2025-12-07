import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { appointments, customers, vehicles } from "@/lib/dummy-data";
import { format } from "date-fns";

export default function BookingsPage() {
    const getCustomerName = (customerId: string) => customers.find(c => c.id === customerId)?.name || 'Unknown';
    const getVehicleDesc = (vehicleId: string) => {
        const v = vehicles.find(v => v.id === vehicleId);
        return v ? `${v.make} ${v.model}` : 'Unknown Vehicle';
    }

    return (
        <>
            <PageHeader title="Service Bookings" description="Manage all your service appointments.">
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    New Booking
                </Button>
            </PageHeader>
            <Card>
                <CardHeader>
                    <CardTitle>All Appointments</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Customer</TableHead>
                                <TableHead>Vehicle</TableHead>
                                <TableHead>Service</TableHead>
                                <TableHead>Date & Time</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {appointments.map((appointment) => (
                                <TableRow key={appointment.id}>
                                    <TableCell className="font-medium">{getCustomerName(appointment.customerId)}</TableCell>
                                    <TableCell>{getVehicleDesc(appointment.vehicleId)}</TableCell>
                                    <TableCell>{appointment.serviceType}</TableCell>
                                    <TableCell>{format(appointment.scheduledAt, "PPP p")}</TableCell>
                                    <TableCell>
                                        <Badge variant={appointment.status === 'Completed' ? 'secondary' : appointment.status === 'Cancelled' ? 'destructive' : 'default'}>
                                            {appointment.status}
                                        </Badge>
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
