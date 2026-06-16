import {
  collection,
  getDocs,
} from "firebase/firestore";

import { db } from "../firebase/firebaseConfig";

export const getDeviceAlerts = async (deviceId) => {
  try {
    const ref = collection(db, "devices", deviceId, "alerts");
    const snap = await getDocs(ref);

    const alerts = snap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return { success: true, alerts };
  } catch (error) {
    console.log("❌ getDeviceAlerts error:", error);
    return { success: false, alerts: [] };
  }
};