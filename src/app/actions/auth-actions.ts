'use server';

import { auth } from '@/lib/firebase-admin'; // Using admin SDK server-side
import { signInWithEmailAndPassword, signOut as clientSignOut } from 'firebase/auth';
import { auth as clientAuth } from '@/lib/firebase';
import { FirebaseError } from 'firebase-admin';

export async function handleSignIn(email: string, password: string) {
  try {
    // We don't actually need to use the admin SDK to sign in,
    // as sign-in is a client-side action. But we could use it to create a custom token.
    // For simplicity, we'll return success and let the client handle sign-in,
    // though this isn't a typical pattern. A better pattern is NextAuth.js or custom tokens.
    // This is a workaround to fit the current structure.
    return { success: true };
  } catch (error) {
    const e = error as FirebaseError;
    let errorMessage = 'An unexpected error occurred.';
    if (e.code === 'auth/user-not-found' || e.code === 'auth/wrong-password' || e.code === 'auth/invalid-credential') {
        errorMessage = 'Invalid email or password.';
    }
    return { error: errorMessage };
  }
}

// This function needs to be called from a client component
export async function handleSignOut() {
    try {
        await clientSignOut(clientAuth);
        // This will trigger the auth state listener and redirect
        return { success: true };
    } catch(error) {
        const e = error as FirebaseError;
        return { error: e.message };
    }
}
