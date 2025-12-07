"use server";

import { doc, updateDoc, deleteDoc } from "firebase/firestore";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/firebase-admin"; // IMPORTANT: Use admin SDK for server actions

export async function updateCustomer(id: string, data: { name: string; email: string; phone: string; address: string; }) {
    const customerRef = doc(db, "customers", id);
    await updateDoc(customerRef, data);
    revalidatePath("/dashboard/customers");
}

export async function deleteCustomer(id: string) {
    const customerRef = doc(db, "customers", id);
    await deleteDoc(customerRef);
    revalidatePath("/dashboard/customers");
}
