// id, createdAt and updatedAt are managed by the database.

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  created_at: string; // ISO 8601 timestamp
};

export type Vehicle = {
  id: string;
  make: string;
  model: string;
  year: number;
  vin?: string;
  license_plate: string;
  customer_id: string; // Foreign key to Customer
  created_at: string;
};

export type ServiceAppointment = {
  id: string;
  customer_id: string; // Foreign key to Customer
  vehicle_id: string; // Foreign key to Vehicle
  service_type: string;
  scheduled_at: string; // ISO 8601 timestamp
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled' | 'Invoiced';
  notes?: string;
  created_at: string;
};

export type InventoryItem = {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  price: number;
  supplier: string;
  low_stock_threshold: number;
  created_at: string;
};

export type ServiceType = {
  id: string;
  name: string;
  description?: string;
  price: number;
  created_at: string;
}

export type Invoice = {
  id: string;
  appointment_id: string;
  customer_id: string;
  amount: number;
  issued_at: string;
  created_at: string;
  customers: Pick<Customer, 'id' | 'name'> | null;
  appointments: Pick<ServiceAppointment, 'id' | 'service_type'> | null;
};

export type InvoiceLineItem = {
  id?: string;
  invoice_id?: string; // Foreign key to Invoice
  description: string;
  quantity: number;
  price: number;
};


// This is a helper type for joining data, not a database table
export type ServiceAppointmentWithDetails = ServiceAppointment & {
    customers: Pick<Customer, 'id' | 'name' | 'email' | 'address'> | null;
    vehicles: Pick<Vehicle, 'id' | 'make' | 'model' | 'year' | 'license_plate'> | null;
}

// This is a helper type for the history page to get all nested details
export type InvoiceWithDetails = Invoice & {
    customers: Pick<Customer, 'id' | 'name' | 'email' | 'address'> | null;
    appointments: (ServiceAppointment & {
        vehicles: Pick<Vehicle, 'id' | 'make' | 'model' | 'year' | 'license_plate'> | null;
    }) | null;
    invoice_items: InvoiceLineItem[]; // Will be fetched separately
}

export type LandingPageContent = {
  id: string;
  hero_title: string;
  hero_subtitle: string;
  hero_image_url: string;
  services_title: string;
  services_subtitle: string;
  cta_title: string;
  cta_subtitle: string;
};
