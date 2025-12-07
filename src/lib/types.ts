export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  vehicleIds: string[];
};

export type Vehicle = {
  id: string;
  make: string;
  model: string;
  year: number;
  vin: string;
  licensePlate: string;
  customerId: string;
};

export type ServiceAppointment = {
  id:string;
  customerId: string;
  vehicleId: string;
  serviceType: string;
  scheduledAt: Date;
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled';
  notes?: string;
};

export type InventoryItem = {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  price: number;
  supplier: string;
  lowStockThreshold: number;
};

export type Invoice = {
  id: string;
  serviceId: string;
  customerId: string;
  amount: number;
  issuedAt: Date;
  paidAt?: Date;
  status: 'Draft' | 'Sent' | 'Paid' | 'Overdue';
};

export type ServiceAppointmentWithDetails = ServiceAppointment & {
    customer: Customer | undefined;
    vehicle: Vehicle | undefined;
}
