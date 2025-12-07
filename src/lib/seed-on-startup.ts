// IMPORTANT: This file should only be used in a development environment.
// It is designed to run on the client-side to seed the database if it's empty.

import { getFirestore, collection, getDocs, writeBatch } from 'firebase/firestore';
import { getApp } from 'firebase/app';

// Flag to ensure the seeding process only runs once per session.
let hasSeeded = false;

export async function seedDatabaseIfEmpty() {
  if (hasSeeded) {
    console.log("Database has already been checked/seeded in this session.");
    return;
  }

  console.log("Checking if database needs seeding...");
  hasSeeded = true; // Set flag immediately to prevent concurrent runs

  try {
    const db = getFirestore(getApp());
    const customersRef = collection(db, 'customers');
    const snapshot = await getDocs(customersRef);

    if (!snapshot.empty) {
      console.log("Database already contains data. Seeding not required.");
      return;
    }

    console.log("Database is empty. Starting to seed...");
    const batch = writeBatch(db);

    // 1. Seed Customers
    const customersData = [
        { id: 'cust_01', name: 'Budi Santoso', email: 'budi.santoso@example.com', phone: '081234567890', address: 'Jl. Merdeka No. 1, Jakarta' },
        { id: 'cust_02', name: 'Siti Aminah', email: 'siti.aminah@example.com', phone: '081234567891', address: 'Jl. Sudirman No. 2, Bandung' },
        { id: 'cust_03', name: 'Joko Susilo', email: 'joko.susilo@example.com', phone: '081234567892', address: 'Jl. Thamrin No. 3, Surabaya' },
        { id: 'cust_04', name: 'Dewi Lestari', email: 'dewi.lestari@example.com', phone: '081234567893', address: 'Jl. Gatot Subroto No. 4, Medan' },
    ];
     customersData.forEach(data => {
        const docRef = doc(db, 'customers', data.id);
        batch.set(docRef, data);
    });
    console.log('Queued 4 customers for seeding.');

    // 2. Seed Vehicles
    const vehiclesData = [
        { id: 'veh_01', customerId: 'cust_01', make: 'Toyota', model: 'Avanza', year: 2022, licensePlate: 'B 1234 ABC' },
        { id: 'veh_02', customerId: 'cust_02', make: 'Honda', model: 'Brio', year: 2021, licensePlate: 'D 5678 XYZ' },
        { id: 'veh_03', customerId: 'cust_03', make: 'Suzuki', model: 'Ertiga', year: 2023, licensePlate: 'L 9012 UVW' },
        { id: 'veh_04', customerId: 'cust_04', make: 'Daihatsu', model: 'Terios', year: 2020, licensePlate: 'BK 3456 JKL' },
    ];
    vehiclesData.forEach(data => {
        const docRef = doc(db, 'vehicles', data.id);
        batch.set(docRef, data);
    });
    console.log('Queued 4 vehicles for seeding.');

    // 3. Seed Appointments
    const appointmentsData = [
        { customerId: 'cust_01', vehicleId: 'veh_01', serviceType: 'Ganti Oli & Filter', scheduledAt: new Date(), status: 'Completed' },
        { customerId: 'cust_02', vehicleId: 'veh_02', serviceType: 'Servis Berkala 10.000 KM', scheduledAt: new Date(new Date().getTime() + 2 * 24 * 60 * 60 * 1000), status: 'Scheduled' },
        { customerId: 'cust_03', vehicleId: 'veh_03', serviceType: 'Pengecekan Rem', scheduledAt: new Date(new Date().getTime() + 3 * 24 * 60 * 60 * 1000), status: 'Scheduled' },
    ];
     appointmentsData.forEach(data => {
        const docRef = doc(collection(db, 'appointments'));
        batch.set(docRef, data);
    });
    console.log('Queued 3 appointments for seeding.');

    // 4. Seed Inventory
    const inventoryData = [
        { name: 'Oli Mesin 1L', sku: 'OIL-001', quantity: 50, price: 120000, supplier: 'Supplier A', lowStockThreshold: 10 },
        { name: 'Filter Oli', sku: 'FIL-001', quantity: 30, price: 45000, supplier: 'Supplier B', lowStockThreshold: 5 },
        { name: 'Kampas Rem Depan', sku: 'BRK-001', quantity: 8, price: 250000, supplier: 'Supplier A', lowStockThreshold: 10 },
        { name: 'Busi Standar', sku: 'SPK-001', quantity: 100, price: 25000, supplier: 'Supplier C', lowStockThreshold: 20 },
    ];
    inventoryData.forEach(data => {
        const docRef = doc(collection(db, 'inventory'));
        batch.set(docRef, data);
    });
    console.log('Queued 4 inventory items for seeding.');

    await batch.commit();
    console.log('Database seeding complete! Your data has been loaded.');

  } catch (error) {
    console.error("Error seeding database: ", error);
  }
}
// Helper function to create a doc ref since it's used multiple times
function doc(db, path, id = undefined) {
    if (id) {
        return require('firebase/firestore').doc(db, path, id);
    }
    return require('firebase/firestore').doc(collection(db, path));
}
