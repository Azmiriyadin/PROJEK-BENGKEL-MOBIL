import admin from 'firebase-admin';

// This is a service account. It's safe to be on the server.
const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

if (!admin.apps.length) {  
    try {
        if (serviceAccountKey) {
            admin.initializeApp({
                credential: admin.credential.cert(JSON.parse(serviceAccountKey)),
                databaseURL: `https://${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}.firebaseio.com`
            });
        }
    } catch (e) {
        console.error('Firebase admin initialization error', e);
    }
}

const db = admin.apps.length ? admin.firestore() : undefined;
const auth = admin.apps.length ? admin.auth() : undefined;

export { db, auth };
