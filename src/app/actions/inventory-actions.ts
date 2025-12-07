"use server";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { inventoryReplenishmentSuggestions } from "@/ai/flows/inventory-replenishment-suggestions";
import type { InventoryItem, ServiceAppointment } from "@/lib/types";

export async function getInventorySuggestions() {
    // In a real app, you would fetch this data from your database.
    // For this demo, we'll use dummy data and hardcoded historical data.
    const historicalData = JSON.stringify({
        "part1": {"usage": [10, 12, 8, 15]},
        "part2": {"usage": [5, 6, 4, 7]},
        "part3": {"usage": [20, 18, 22, 15]}
    });

    const appointmentsSnapshot = await getDocs(collection(db, "appointments"));
    const appointments = appointmentsSnapshot.docs.map(doc => ({...doc.data(), id: doc.id})) as ServiceAppointment[];

    const upcomingAppointments = JSON.stringify(
        appointments
        .filter(a => a.status === 'Scheduled')
        .map(a => ({ service: a.serviceType, vehicleId: a.vehicleId, date: a.scheduledAt }))
    );

    const inventorySnapshot = await getDocs(collection(db, "inventory"));
    const inventory = inventorySnapshot.docs.map(doc => ({...doc.data(), id: doc.id})) as InventoryItem[];

    const currentStockLevels = JSON.stringify(
        inventory.reduce((acc, item) => {
            acc[item.sku] = item.quantity;
            return acc;
        }, {} as Record<string, number>)
    );

    const result = await inventoryReplenishmentSuggestions({
        historicalData,
        upcomingAppointments,
        currentStockLevels,
    });
    
    return result;
}
