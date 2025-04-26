import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getFunctions } from "firebase/functions";

// Using placeholder values for local development without real credentials
const firebaseConfig = {
  apiKey: "placeholder-api-key",
  authDomain: "placeholder-auth-domain.firebaseapp.com",
  projectId: "placeholder-project-id",
  storageBucket: "placeholder-storage-bucket.appspot.com",
  messagingSenderId: "placeholder-messaging-sender-id",
  appId: "placeholder-app-id",
  measurementId: "placeholder-measurement-id", // Optional
};

// Initialize Firebase
let app;
let auth;
let db;
let functions;

try {
  app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
  auth = getAuth(app);
  db = getFirestore(app);
  functions = getFunctions(app);
} catch (error) {
  console.error("Firebase initialization failed with placeholder config:", error);
  // Assign null or dummy objects to prevent errors in components trying to use these
  app = null;
  auth = null; // Or a dummy auth object if needed
  db = null;   // Or a dummy db object
  functions = null; // Or a dummy functions object
}


// TODO: Configure Cloud Functions region if needed
// connectFunctionsEmulator(functions, "localhost", 5001); // Uncomment for local development with emulators

export { app, auth, db, functions };
