import admin from 'firebase-admin';

// This is a service account. It's safe to be on the server.
const serviceAccount = {
    // This will be populated by the environment variable
    // It's configured this way to avoid committing sensitive keys to git.
};

if (!admin.apps.length) {  
    try {
        admin.initializeApp({
            credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY as string)),
            databaseURL: `https://${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}.firebaseio.com`
        });
    } catch (e) {
        console.error('Firebase admin initialization error', e);
    }
}

const db = admin.firestore();
const auth = admin.auth();

export { db, auth };
