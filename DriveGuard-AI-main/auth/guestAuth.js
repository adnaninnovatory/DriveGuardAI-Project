import * as Crypto from "expo-crypto"; // Replaces uuid
import { db } from "../firebase/firebaseConfig";
import { doc, setDoc } from "firebase/firestore";
import { saveUserId } from "../storage/asyncStorage";

console.log("DEBUG: db value is:", db); // Should NOT be undefined
console.log("DEBUG: doc function is:", typeof doc);

export const createGuestUser = async () => {
  try {
    const guestId = Crypto.randomUUID();
    console.log("Generating ID:", guestId);

    // Syntax: doc(db, "collectionName", "documentId")
    const userRef = doc(db, "users", guestId);

    await setDoc(userRef, {
      type: "guest",
      status: "active",
      createdAt: new Date(),
    });

    await saveUserId(guestId);
    return guestId;

  } catch (error) {
    console.error("Guest Auth Error:", error);
    return null;
  }
};