import type { Customer, Vehicle, ServiceAppointment, InventoryItem } from './types';

export const customers: Customer[] = [
  { id: '1', name: 'John Doe', email: 'john.doe@email.com', phone: '555-0101', address: '123 Maple Street', vehicleIds: ['101', '102'] },
  { id: '2', name: 'Jane Smith', email: 'jane.smith@email.com', phone: '555-0102', address: '456 Oak Avenue', vehicleIds: ['103'] },
  { id: '3', name: 'Peter Jones', email: 'peter.jones@email.com', phone: '555-0103', address: '789 Pine Lane', vehicleIds: [] },
  { id: '4', name: 'Samantha Bee', email: 'samantha.bee@email.com', phone: '555-0104', address: '101 Birch Road', vehicleIds: ['104']},
];

export const vehicles: Vehicle[] = [
  { id: '101', make: 'Toyota', model: 'Camry', year: 2021, vin: '123ABC456DEF', licensePlate: 'MYCAR1', customerId: '1' },
  { id: '102', make: 'Ford', model: 'F-150', year: 2020, vin: '789GHI012JKL', licensePlate: 'TRUCK YEAH', customerId: '1' },
  { id: '103', make: 'Honda', model: 'Civic', year: 2022, vin: '345MNO678PQR', licensePlate: 'ECODRIVE', customerId: '2' },
  { id: '104', make: 'Tesla', model: 'Model 3', year: 2023, vin: 'T3SLA321XYZ', licensePlate: 'WATTUP', customerId: '4' },
];

export const appointments: ServiceAppointment[] = [
  { id: '201', customerId: '1', vehicleId: '101', serviceType: 'Oil Change', scheduledAt: new Date(new Date().setDate(new Date().getDate() + 2)), status: 'Scheduled' },
  { id: '202', customerId: '2', vehicleId: '103', serviceType: 'Brake Inspection', scheduledAt: new Date(new Date().setDate(new Date().getDate() + 3)), status: 'Scheduled' },
  { id: '203', customerId: '1', vehicleId: '102', serviceType: 'Tire Rotation', scheduledAt: new Date(new Date().setDate(new Date().getDate() - 5)), status: 'Completed' },
  { id: '204', customerId: '4', vehicleId: '104', serviceType: 'Battery Check', scheduledAt: new Date(new Date().setDate(new Date().getDate() + 1)), status: 'Scheduled' },
];

export const inventory: InventoryItem[] = [
  { id: '301', name: 'Synthetic Oil 5W-30', sku: 'OIL-SYN-5W30', quantity: 25, price: 8.99, supplier: 'AutoParts Co.', lowStockThreshold: 10 },
  { id: '302', name: 'Oil Filter', sku: 'FILTER-OIL-01', quantity: 8, price: 5.49, supplier: 'Filter Kings', lowStockThreshold: 15 },
  { id: '303', name: 'Brake Pads (Front)', sku: 'BRAKE-PAD-F-04', quantity: 12, price: 45.99, supplier: 'BrakeStop', lowStockThreshold: 5 },
  { id: '304', name: 'Wiper Blades 22"', sku: 'WIPER-22', quantity: 30, price: 12.99, supplier: 'ClearView Inc.', lowStockThreshold: 10 },
  { id: '305', name: 'Cabin Air Filter', sku: 'FILTER-AIR-CABIN', quantity: 4, price: 15.29, supplier: 'Filter Kings', lowStockThreshold: 5 },
];
