"use server";

import { doc, updateDoc, deleteDoc } from "firebase/firestore";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/firebase-admin"; // Use admin DB for server actions

// Note: createCustomer is now handled client-side in NewCustomerForm.tsx

export async function updateCustomer(id: string, data: { name: string; email: string; phone: string; address: string; }) {
    if (!db) {
        throw new Error("Firestore admin is not initialized.");
    }
    const customerRef = doc(db, "customers", id);
    await updateDoc(customerRef, data);
    revalidatePath("/dashboard/customers");
}

export async function deleteCustomer(id: string) {
    if (!db) {
        throw new Error("Firestore admin is not initialized.");
    }
    const customerRef = doc(db, "customers", id);
    await deleteDoc(customerRef);
    revalidatePath("/dashboard/customers");
}
