import { initializeApp, getApps, type FirebaseOptions } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig: FirebaseOptions = {
  apiKey: "AIzaSyD0ryFdrJSbGVcR88m2KVoxXw59C7xT0d4",
  authDomain: "coba-6ea3b.firebaseapp.com",
  projectId: "coba-6ea3b",
  storageBucket: "coba-6ea3b.firebasestorage.app",
  messagingSenderId: "756752942521",
  appId: "1:756752942521:web:2a21c28d67203281982268"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const db = getFirestore(app);

export { app, db };
