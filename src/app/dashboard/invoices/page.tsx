import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";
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
import { appointments, customers, vehicles } from "@/lib/dummy-data";
import { format } from "date-fns";

export default function InvoicesPage() {
    const completedServices = appointments.filter(a => a.status === 'Completed');

    const getCustomerName = (customerId: string) => customers.find(c => c.id === customerId)?.name || 'Unknown';
    const getVehicleDesc = (vehicleId: string) => {
        const v = vehicles.find(v => v.id === vehicleId);
        return v ? `${v.make} ${v.model}` : 'Unknown Vehicle';
    }

    return (
        <>
            <PageHeader title="Invoices" description="Generate and track invoices for completed services." />
            <Card>
                <CardHeader>
                    <CardTitle>Completed Services Ready for Invoicing</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Customer</TableHead>
                                <TableHead>Vehicle</TableHead>
                                <TableHead>Service</TableHead>
                                <TableHead>Completion Date</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {completedServices.map((appointment) => (
                                <TableRow key={appointment.id}>
                                    <TableCell className="font-medium">{getCustomerName(appointment.customerId)}</TableCell>
                                    <TableCell>{getVehicleDesc(appointment.vehicleId)}</TableCell>
                                    <TableCell>{appointment.serviceType}</TableCell>
                                    <TableCell>{format(appointment.scheduledAt, "PPP")}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="outline" size="sm">
                                            <FileText className="mr-2 h-4 w-4" />
                                            Generate Invoice
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {completedServices.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                                        No services completed recently.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </>
    );
}
