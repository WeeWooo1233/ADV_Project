// firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyA6WM1oVC_yrMlp8HDJjXykt8vhqIuFRcM",
  authDomain: "booklend-b56b6.firebaseapp.com",
  projectId: "booklend-b56b6",
  storageBucket: "booklend-b56b6.firebasestorage.app",
  messagingSenderId: "355900979324",
  appId: "1:355900979324:web:b1174081a2163d1dc971f9",
  measurementId: "G-97T62TM6SK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Firebase services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
