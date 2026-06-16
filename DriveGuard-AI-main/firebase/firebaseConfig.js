import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "-----",
  authDomain: "driverdrowsinesssystem-14654.firebaseapp.com",
  projectId: "driverdrowsinesssystem-14654",
  storageBucket: "driverdrowsinesssystem-14654.firebasestorage.app",
  messagingSenderId: "802278688597",
  appId: "1:802278688597:web:b6fced081f0ccbdcb251dc",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);


