'use client';
import { initializeApp, getApps, getApp, FirebaseOptions } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig: FirebaseOptions = {
  apiKey: "AIzaSyD0ryFdrJSbGVcR88m2KVoxXw59C7xT0d4",
  authDomain: "coba-6ea3b.firebaseapp.com",
  projectId: "coba-6ea3b",
  storageBucket: "coba-6ea3b.appspot.com",
  messagingSenderId: "756752942521",
  appId: "1:756752942521:web:2a21c28d67203281982268"
};


const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

export { app, db, auth, storage };
