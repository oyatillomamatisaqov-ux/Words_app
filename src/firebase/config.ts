/**
 * ══════════════════════════════════════════════════
 *  Firebase Configuration
 * ══════════════════════════════════════════════════
 * Central Firebase initialization point.
 * All services import `db` from here.
 */

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCwyA1csyekrbln4dR9IfqpT_H595vGF1c",
  authDomain: "words-67646.firebaseapp.com",
  projectId: "words-67646",
  storageBucket: "words-67646.firebasestorage.app",
  messagingSenderId: "3152198847",
  appId: "1:3152198847:web:2d889aab8bb5e7add1da0a",
  measurementId: "G-EFEM7N950D",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export default app;
