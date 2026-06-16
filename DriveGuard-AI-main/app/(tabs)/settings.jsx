import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Header from "../../components/Header";
import { db } from "../../firebase/firebaseConfig";
import { logoutDevice } from "../../services/authService";
import { setUserInactive } from "../../services/userService";
import { clearDeviceId, clearUserId, getDeviceId } from "../../storage/asyncStorage";

const Settings = () => {
  const [pushEnabled, setPushEnabled] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [deviceId, setDeviceId] = useState(null);
  const router = useRouter()
  
  const handleLogout = async () => {
    try {
      console.log("🔥 LOGOUT CLICKED");
      const id = await getDeviceId();

      if (!id) {
        console.log("❌ No device ID found");
        await clearDeviceId();
        await clearUserId();
        router.replace("/splash");
        return;
      }


      // ✅ STEP 1: get device info to extract userId
      const deviceRef = doc(db, "devices", id);
      const deviceSnap = await getDoc(deviceRef);

      if (deviceSnap.exists()) {
        const deviceData = deviceSnap.data();

        const userId = deviceData.userId;

        // ✅ STEP 2: set user inactive
        if (userId) {
          await setUserInactive(userId);
        }
      }

      const res = await logoutDevice(id);

      if (res.success) {
        console.log("🔥 Device Unlinked from user:", res);

        await clearDeviceId();
        await clearUserId();

        router.replace("/splash");
      } else {
        console.log("❌ LOGOUT FAILED:", res.message);
      }
    } catch (error) {
    console.log("❌ Logout error:", error);

    // fallback cleanup (important)
    await clearDeviceId();
    await clearUserId();
    router.replace("/index");
    }
  };
 // 1. GET DEVICE SETTINGS FROM FIRESTORE
  useEffect(() => {
    const loadSettings = async () => {
      const id = await getDeviceId();
      if (!id) return;

      setDeviceId(id);

      const ref = doc(db, "devices", id);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        const data = snap.data();

        setPushEnabled(data.pushEnabled ?? false);
        setSoundEnabled(data.soundEnabled ?? false);
      }
    };

    loadSettings();
  }, []);

  // 2. UPDATE FIRESTORE ON CHANGE
  const updateSettings = async (key, value) => {
    if (!deviceId) return;

    const ref = doc(db, "devices", deviceId);

    await updateDoc(ref, {
      [key]: value,
    });
  };
  
  const handlePushToggle = async (value) => {
    setPushEnabled(value);
    await updateSettings("pushEnabled", value);
  };
  
  const handleSoundToggle = async (value) => {
    setSoundEnabled(value);
    await updateSettings("soundEnabled", value);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* HEADER */}
      <Header title={"Settings"} />

      <ScrollView contentContainerStyle={styles.content}>
        {/* TITLE */}
        <View style={styles.titleBox}>
          <Text style={styles.title}>Settings</Text>
          
          <Text style={styles.subtitle}>
            Configure your AI safety parameters and device preferences.
          </Text>
        </View>

        {/* NOTIFICATIONS */}
        <Text style={styles.sectionLabel}>NOTIFICATION SETTINGS</Text>

        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.leftRow}>
              <View style={styles.iconCirclePrimary}>
                <MaterialIcons
                  name="notifications-active"
                  size={20}
                  color="#4d8eff"
                />
              </View>

              <View>
                <Text style={styles.itemTitle}>Push Alerts</Text>
                <Text style={styles.itemSub}>
                  Critical real-time driving feedback
                </Text>
              </View>
            </View>

            <Switch
              value={pushEnabled}
              onValueChange={handlePushToggle}
              thumbColor="#fff"
              trackColor={{ false: "#32353c", true: "#03b5d3" }}
            />
          </View>

          <View style={styles.row}>
            <View style={styles.leftRow}>
              <View style={styles.iconCirclePrimary}>
                <MaterialIcons name="volume-up" size={20} color="#4d8eff" />
              </View>

              <View>
                <Text style={styles.itemTitle}>Critical Sounds</Text>
                <Text style={styles.itemSub}>
                  High-priority audio safety warnings
                </Text>
              </View>
            </View>

            <Switch
              value={soundEnabled}
              onValueChange={handleSoundToggle}
              thumbColor="#fff"
              trackColor={{ false: "#32353c", true: "#03b5d3" }}
            />
          </View>
        </View>

        {/* LOGOUT */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <MaterialIcons name="logout" size={20} color="#ffb4ab" />
          <Text style={styles.logoutText}>Logout Device</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
};

export default Settings;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#10131a",
  },

  header: {
    height: 70,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#1d2027",
  },

  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  headerTitle: {
    color: "#adc6ff",
    fontSize: 18,
    fontWeight: "700",
  },

  content: {
    padding: 20,
    paddingBottom: 120,
  },

  titleBox: {
    marginBottom: 20,
  },

  title: {
    fontSize: 28,
    color: "#e1e2ec",
    fontWeight: "700",
  },

  subtitle: {
    color: "#8c909f",
    marginTop: 6,
    fontSize: 14,
  },

  sectionLabel: {
    color: "#4cd7f6",
    fontSize: 11,
    letterSpacing: 2,
    marginTop: 20,
    marginBottom: 10,
    fontWeight: "600",
  },

  card: {
    backgroundColor: "rgba(255,255,255,0.03)",
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
    alignItems: "center",
  },

  rowBtn: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
    alignItems: "center",
  },

  leftRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },

  iconCirclePrimary: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(77,142,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },

  iconCircleSecondary: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(76,215,246,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },

  itemTitle: {
    color: "#e1e2ec",
    fontSize: 16,
    fontWeight: "600",
  },

  itemSub: {
    color: "#8c909f",
    fontSize: 12,
    marginTop: 2,
  },

  linkText: {
    color: "#e1e2ec",
    fontSize: 14,
  },

  logoutBtn: {
    marginTop: 25,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,180,171,0.3)",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(255,180,171,0.05)",
  },

  logoutText: {
    color: "#ffb4ab",
    fontWeight: "600",
  },

  footerText: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 10,
    color: "#424754",
    letterSpacing: 1,
  },
});
