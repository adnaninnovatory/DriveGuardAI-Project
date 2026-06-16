import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { sha256 } from "../utils/hash";
import { saveDeviceId } from "../storage/asyncStorage";

export const loginDevice = async (deviceId, password, userId) => {
  try {
    const ref = doc(db, "devices", deviceId);
    const snap = await getDoc(ref);

    if (!snap.exists()) {
      return { success: false, message: "Device not found" };
    }

    const data = snap.data();

    // hash input password
    const hashedInput = await sha256(password);

    // check password
    if (hashedInput !== data.password_hash) {
      return { success: false, message: "Invalid password" };
    }

    // ✅ UPDATE DEVICE SESSION (only after success)
    await updateDoc(ref, {
      userId: userId,
      isActive: true,
      lastLogin: new Date(),
    });
    await saveDeviceId(deviceId);
    
    return {
      success: true,
      device: {
        id: snap.id,
        ...data,
        userId,
      },
    };
  } catch (error) {
    console.log("loginDevice error:", error);
    
    return { success: false, message: "Error occurred" };
  }
};

export const logoutDevice = async (deviceId) => {
  try {
    const ref = doc(db, "devices", deviceId);

    await updateDoc(ref, {
      userId: null,
      isActive: false,
      lastLogout: new Date(),
    });

    return {
      success: true,
      message: "Logged out successfully",
    };
  } catch (error) {
    console.log("logoutDevice error:", error);
    
    return {
      success: false,
      message: "Logout failed",
    };
  }
};
