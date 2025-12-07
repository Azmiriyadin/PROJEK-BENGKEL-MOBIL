// This script is used to seed the database with initial data.
// Use `npm run db:seed` to execute it.

import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { config } from 'dotenv';
config(); // Load .env file

const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

if (!serviceAccountKey) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_KEY environment variable is not set. Please check your .env file.');
}

initializeApp({
  credential: require('firebase-admin').credential.cert(JSON.parse(serviceAccountKey)),
});

const db = getFirestore();

async function seedDatabase() {
    console.log('Starting to seed database...');

    // Clear existing data
    console.log('Clearing existing collections...');
    const collections = await db.listCollections();
    for (const collection of collections) {
        const snapshot = await collection.get();
        const batch = db.batch();
        snapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
        });
        await batch.commit();
        console.log(`Cleared collection: ${collection.id}`);
    }
    

    // 1. Seed Customers
    const customersData = [
        { id: 'cust_01', name: 'Budi Santoso', email: 'budi.santoso@example.com', phone: '081234567890', address: 'Jl. Merdeka No. 1, Jakarta' },
        { id: 'cust_02', name: 'Siti Aminah', email: 'siti.aminah@example.com', phone: '081234567891', address: 'Jl. Sudirman No. 2, Bandung' },
        { id: 'cust_03', name: 'Joko Susilo', email: 'joko.susilo@example.com', phone: '081234567892', address: 'Jl. Thamrin No. 3, Surabaya' },
        { id: 'cust_04', name: 'Dewi Lestari', email: 'dewi.lestari@example.com', phone: '081234567893', address: 'Jl. Gatot Subroto No. 4, Medan' },
    ];
    const customerPromises = customersData.map(data => db.collection('customers').doc(data.id).set(data));
    await Promise.all(customerPromises);
    console.log('Seeded 4 customers.');

    // 2. Seed Vehicles
    const vehiclesData = [
        { id: 'veh_01', customerId: 'cust_01', make: 'Toyota', model: 'Avanza', year: 2022, licensePlate: 'B 1234 ABC' },
        { id: 'veh_02', customerId: 'cust_02', make: 'Honda', model: 'Brio', year: 2021, licensePlate: 'D 5678 XYZ' },
        { id: 'veh_03', customerId: 'cust_03', make: 'Suzuki', model: 'Ertiga', year: 2023, licensePlate: 'L 9012 UVW' },
        { id: 'veh_04', customerId: 'cust_04', make: 'Daihatsu', model: 'Terios', year: 2020, licensePlate: 'BK 3456 JKL' },
    ];
    const vehiclePromises = vehiclesData.map(data => db.collection('vehicles').doc(data.id).set(data));
    await Promise.all(vehiclePromises);
    console.log('Seeded 4 vehicles.');

    // 3. Seed Appointments
    const appointmentsData = [
        { customerId: 'cust_01', vehicleId: 'veh_01', serviceType: 'Ganti Oli & Filter', scheduledAt: new Date(), status: 'Completed' },
        { customerId: 'cust_02', vehicleId: 'veh_02', serviceType: 'Servis Berkala 10.000 KM', scheduledAt: new Date(new Date().getTime() + 2 * 24 * 60 * 60 * 1000), status: 'Scheduled' },
        { customerId: 'cust_03', vehicleId: 'veh_03', serviceType: 'Pengecekan Rem', scheduledAt: new Date(new Date().getTime() + 3 * 24 * 60 * 60 * 1000), status: 'Scheduled' },
    ];
    const appointmentPromises = appointmentsData.map(data => db.collection('appointments').add(data));
    await Promise.all(appointmentPromises);
    console.log('Seeded 3 appointments.');

    // 4. Seed Inventory
    const inventoryData = [
        { name: 'Oli Mesin 1L', sku: 'OIL-001', quantity: 50, price: 120000, supplier: 'Supplier A', lowStockThreshold: 10 },
        { name: 'Filter Oli', sku: 'FIL-001', quantity: 30, price: 45000, supplier: 'Supplier B', lowStockThreshold: 5 },
        { name: 'Kampas Rem Depan', sku: 'BRK-001', quantity: 8, price: 250000, supplier: 'Supplier A', lowStockThreshold: 10 },
        { name: 'Busi Standar', sku: 'SPK-001', quantity: 100, price: 25000, supplier: 'Supplier C', lowStockThreshold: 20 },
    ];
    const inventoryPromises = inventoryData.map(data => db.collection('inventory').add(data));
    await Promise.all(inventoryPromises);
    console.log('Seeded 4 inventory items.');


    console.log('Database seeding complete!');
}

seedDatabase().catch(error => {
    console.error('Error seeding database:', error);
    process.exit(1);
});
