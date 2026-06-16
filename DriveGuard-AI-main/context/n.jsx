import {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";

import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import {
    collection,
    doc,
    onSnapshot,
    orderBy,
    query,
} from "firebase/firestore";

import { db } from "../firebase/firebaseConfig";
import { getDeviceId } from "../storage/asyncStorage";

import * as Haptics from "expo-haptics";
import { playAlertSound } from "../utils/playAlertSound";

const AlertContext = createContext();

export const useAlert = () => useContext(AlertContext);

export const AlertProvider = ({ children }) => {
  const [currentAlert, setCurrentAlert] = useState(null);

  // ✅ refs
  const lastAlertIdRef = useRef(null);
  const initializedRef = useRef(false);

  // settings
  const [pushEnabled, setPushEnabled] = useState(true);
//   const [soundEnabled, setSoundEnabled] = useState(true);

  // ================= SETTINGS =================
  useEffect(() => {
    let unsubDevice;

    const loadSettings = async () => {
      const deviceId = await getDeviceId();

      if (!deviceId) return;

      const deviceRef = doc(db, "devices", deviceId);

      unsubDevice = onSnapshot(deviceRef, (snap) => {
        if (!snap.exists()) return;

        const data = snap.data();

        setPushEnabled(data.pushEnabled ?? true);
        // setSoundEnabled(data.soundEnabled ?? true);
      });
    };

    loadSettings();

    return () => {
      if (unsubDevice) unsubDevice();
    };
  }, []);

  // ================= ALERTS =================
  useEffect(() => {
    let unsubscribe;

    const listenAlerts = async () => {
      const deviceId = await getDeviceId();

      if (!deviceId) return;

      const q = query(
        collection(db, "devices", deviceId, "alerts"),
        orderBy("timestamp", "desc")
      );

      unsubscribe = onSnapshot(q, async (snapshot) => {
        const fetched = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        if (fetched.length === 0) return;

        const latest = fetched[0];

        // ✅ first snapshot only initialize
        if (!initializedRef.current) {
          initializedRef.current = true;
          lastAlertIdRef.current = latest.id;
          return;
        }

        // ✅ no new alert
        if (latest.id === lastAlertIdRef.current) return;

        // ✅ update latest ref
        lastAlertIdRef.current = latest.id;

        // ================= POPUP =================
        if (pushEnabled) {
          setCurrentAlert(latest);

          setTimeout(() => {
            setCurrentAlert(null);
          }, 5000);
        }

        // ================= SOUND =================
        
          await playAlertSound();

          Haptics.notificationAsync(
            Haptics.NotificationFeedbackType.Warning
          );
        
      });
    };

    listenAlerts();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [pushEnabled]);

  return (
    <AlertContext.Provider value={{}}>
      {children}

      {currentAlert && (
        <View style={styles.overlay}>
          <View style={styles.popupCard}>
            <Text style={styles.popupTitle}>
              {currentAlert.status}
            </Text>

            <Text style={styles.popupMessage}>
              {currentAlert.message}
            </Text>

            <TouchableOpacity
              style={styles.popupBtn}
              onPress={() => setCurrentAlert(null)}
            >
              <Text style={{ color: "#fff" }}>
                Dismiss
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </AlertContext.Provider>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
  },

  popupCard: {
    width: "85%",
    backgroundColor: "#151a23",
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    borderColor: "#ffb4ab",
  },

  popupTitle: {
    color: "#ffb4ab",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 10,
  },

  popupMessage: {
    color: "#c2c6d6",
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
  },

  popupBtn: {
    alignSelf: "flex-end",
    backgroundColor: "#ff4d4d",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
  },
});