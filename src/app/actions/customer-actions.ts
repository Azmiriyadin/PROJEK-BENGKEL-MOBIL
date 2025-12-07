"use server";

import { doc, updateDoc, deleteDoc, collection, addDoc } from "firebase/firestore";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/firebase"; // Use client DB

export async function createCustomer(data: { name: string; email: string; phone: string; address: string; }) {
    await addDoc(collection(db, "customers"), data);
    revalidatePath("/dashboard/customers");
}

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
