"use server";

import { doc, updateDoc, deleteDoc } from "firebase/firestore";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/firebase"; // This will be the client instance, but for server actions it's tricky. Let's make the components pure client components for mutations.

// Note: createCustomer is now removed from here and handled client-side in NewCustomerForm.tsx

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
