import { MaterialIcons } from "@expo/vector-icons";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Header from "../../components/Header";
import { db } from "../../firebase/firebaseConfig";
import { getDeviceId } from "../../storage/asyncStorage";

const Updates = () => {
  const [alerts, setAlerts] = useState([]);
  const [lastAlertId, setLastAlertId] = useState(null);
  useEffect(() => {
    let unsubscribe;

    const listenAlerts = async () => {
      const deviceId = await getDeviceId();
      if (!deviceId) return;

      const q = query(
        collection(db, "devices", deviceId, "alerts"),
        orderBy("timestamp", "desc"),
      );

      unsubscribe = onSnapshot(q, (snapshot) => {
        const fetched = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        fetched.sort((a, b) => b.timestamp - a.timestamp);

        setAlerts(fetched);
      });
    };

    listenAlerts();

    return () => unsubscribe && unsubscribe();
  }, [lastAlertId]);
  const getAlertIcon = (status) => {
    switch (status) {
      case "DROWSY":
        return "warning";

      case "CRITICAL":
        return "dangerous";

      case "BATTERY_LOW":
        return "battery-alert";

      case "MOBILE_USAGE":
        return "phone-android";

      default:
        return "notifications";
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* HEADER */}
      <Header title={"Alerts"} />

      <ScrollView contentContainerStyle={styles.content}>
        {/* SECTION HEADER */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionText}>Recent Notifications</Text>
        </View>

        {alerts.length === 0 ? (
          <Text
            style={{ color: "#8c909f", textAlign: "center", marginTop: 20 }}
          >
            No alerts found
          </Text>
        ) : (
          alerts.map((item) => {
            const isDanger =
              item.status === "DROWSY" ||
              item.status === "CRITICAL" ||
              item.status === "BATTERY_LOW" ||
              item.status === "MOBILE_USAGE";
            return (
              <View
                key={item.id}
                style={[styles.card, isDanger && styles.dangerCard]}
              >
                {/* ICON */}
                <View
                  style={
                    isDanger ? styles.iconBoxDanger : styles.iconBoxSecondary
                  }
                >
                  <MaterialIcons
                    name={getAlertIcon(item.status)}
                    size={22}
                    color={isDanger ? "#ffb4ab" : "#4cd7f6"}
                  />
                </View>

                {/* CONTENT */}
                <View style={styles.cardContent}>
                  <Text
                    style={[styles.cardTitle, isDanger && { color: "#ffb4ab" }]}
                  >
                    {item.status}
                  </Text>

                  <Text style={styles.cardDesc}>{item.message}</Text>

                  <Text
                    style={{ fontSize: 10, color: "#8c909f", marginTop: 4 }}
                  >
                    {new Date(item.timestamp).toLocaleString()}
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default Updates;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#10131a",
  },

  header: {
    height: 60,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",

    // IMPORTANT FIX
    marginTop: 5,
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#2a2f3a",
  },

  content: {
    padding: 16,

    // IMPORTANT FIX (prevents overlap with status bar + notch)
    paddingTop: 20,
    paddingBottom: 100,
  },

  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#adc6ff",
  },

  // CONTENT
  content: {
    padding: 16,
    paddingBottom: 30,
  },

  // SECTION
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },

  sectionText: {
    fontSize: 11,
    color: "#8c909f",
    letterSpacing: 1,
  },

  markText: {
    fontSize: 11,
    color: "#4cd7f6",
    fontWeight: "600",
  },

  // CARD BASE
  card: {
    flexDirection: "row",
    padding: 14,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    marginBottom: 12,
  },

  cardContent: {
    flex: 1,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#e1e2ec",
    marginBottom: 4,
  },

  cardDesc: {
    fontSize: 13,
    lineHeight: 18,
    color: "#c2c6d6",
  },

  // ICON BOXES
  iconBoxPrimary: {
    width: 42,
    height: 42,
    backgroundColor: "rgba(77,142,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    marginRight: 12,
  },

  iconBoxDanger: {
    width: 42,
    height: 42,
    backgroundColor: "rgba(255,180,171,0.1)",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    marginRight: 12,
  },

  iconBoxSecondary: {
    width: 42,
    height: 42,
    backgroundColor: "rgba(76,215,246,0.1)",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    marginRight: 12,
  },

  iconBoxMuted: {
    width: 42,
    height: 42,
    backgroundColor: "rgba(255,255,255,0.05)",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    marginRight: 12,
  },

  // LEFT BARS
  leftBarPrimary: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: "#4d8eff",
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
  },

  leftBarDanger: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: "#ffb4ab",
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
  },

  primaryCard: {
    borderColor: "rgba(77,142,255,0.3)",
  },

  dangerCard: {
    backgroundColor: "rgba(255,180,171,0.05)",
    borderColor: "rgba(255,180,171,0.3)",
  },
});
