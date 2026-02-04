import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBOMOZT3Kkco67IcSUNWhsWiD8Tx2pJ9y0",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "rankora-55bed.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "rankora-55bed",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "rankora-55bed.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1046928930249",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1046928930249:web:07fee504a819c29a49a418"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export default app;
