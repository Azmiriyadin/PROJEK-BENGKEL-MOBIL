"use server";

import { doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export async function updateCustomer(id: string, data: { name: string; email: string; phone: string; address: string; }) {
    const customerRef = doc(db, "customers", id);
    await updateDoc(customerRef, data);
}

export async function deleteCustomer(id: string) {
    const customerRef = doc(db, "customers", id);
    await deleteDoc(customerRef);
}
