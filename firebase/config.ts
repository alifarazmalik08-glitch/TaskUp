import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyA88iU4PD1U6OHYjMihmpaLD6nOJsnC9EY",
  authDomain: "taskup-2e546.firebaseapp.com",
  databaseURL: "https://taskup-2e546-default-rtdb.firebaseio.com",
  projectId: "taskup-2e546",
  storageBucket: "taskup-2e546.firebasestorage.app",
  messagingSenderId: "655309801984",
  appId: "1:655309801984:web:3b77996cca10cb296066e5"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
