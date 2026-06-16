import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

// Update driver state
export const updateUserData = async (userId, data) => {
  await updateDoc(doc(db, "users", userId), data);
};

// Listen real-time changes
export const listenUser = (userId, callback) => {
  return onSnapshot(doc(db, "users", userId), (snap) => {
    callback(snap.data());
  });
};

// Set user inactive on logout
export const setUserInactive = async (userId) => {
  try {
    if (!userId) return;

    await updateDoc(doc(db, "users", userId), {
      status: "inactive",
    });

    console.log("✅ User marked inactive");
  } catch (error) {
    console.log("❌ Error setting user inactive:", error);
  }
};
