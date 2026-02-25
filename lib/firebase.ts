// Firebase configuration and initialization
import { initializeApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyALCx9XBhcLsDlZY2BEUHT0MZgTAQmoXz4",
  authDomain: "week-food-2fbea.firebaseapp.com",
  projectId: "week-food-2fbea",
  storageBucket: "week-food-2fbea.firebasestorage.app",
  messagingSenderId: "89138189673",
  appId: "1:89138189673:web:82bb96c0c0d4ae1ef159f8",
  measurementId: "G-RQYGPFXM87",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Enable emulators in development (optional)
if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
  // Uncomment to use local Firebase emulator
  // connectAuthEmulator(auth, 'http://localhost:9099');
  // connectFirestoreEmulator(db, 'localhost', 8080);
  // connectStorageEmulator(storage, 'localhost', 9199);
}

export default app;
