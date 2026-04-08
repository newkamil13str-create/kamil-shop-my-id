import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBCS_g0Y3RLxQn-W898-02WQVdmyX7LmKg",
  authDomain: "kamil-shop-c2a4f.firebaseapp.com",
  projectId: "kamil-shop-c2a4f",
  storageBucket: "kamil-shop-c2a4f.firebasestorage.app",
  messagingSenderId: "311185607541",
  appId: "1:311185607541:web:8eb4ec34e35c5b7f90613c"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
