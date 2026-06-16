import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

export const getDeviceSettings = async (deviceId) => {
  try {
    const ref = doc(db, "devices", deviceId);
    const snap = await getDoc(ref);

    if (!snap.exists()) {
      return {
        success: false,
        settings: null,
      };
    }

    const data = snap.data();

    return {
      success: true,
      settings: {
        pushEnabled: data.pushEnabled ?? false,
        soundEnabled: data.soundEnabled ?? false,
      },
    };
  } catch (error) {
    console.log("settings error:", error);

    return {
      success: false,
      settings: null,
    };
  }
};