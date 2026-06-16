import {
  collection,
  doc,
  onSnapshot as docSnap,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Header from "../../components/Header";
import { db } from "../../firebase/firebaseConfig";
import { getDeviceId } from "../../storage/asyncStorage";

export default function Home() {
  const [alerts, setAlerts] = useState([]);
  const [device, setDevice] = useState(null);
  const [currentTime, setCurrentTime] = useState(Date.now());
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);
  useEffect(() => {
    const load = async () => {
      const deviceId = await getDeviceId();
      if (!deviceId) return;

      // 🔥 DEVICE STATUS LISTENER
      const deviceRef = doc(db, "devices", deviceId);

      const unsubDevice = docSnap(deviceRef, (snap) => {
        setDevice(snap.data());
      });

      // 🔥 ONLY DROWSY ALERTS
      const q = query(
        collection(db, "devices", deviceId, "alerts"),
        orderBy("timestamp", "desc"),
      );

      const unsubAlerts = onSnapshot(q, (snap) => {
        const data = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));

        setAlerts(data);
      });

      return () => {
        unsubDevice();
        unsubAlerts();
      };
    };

    load();
  }, []);

  // 🔥 ONLY DROWSY COUNT
  const drowsyCount = alerts.length;

  // 🔥 LATEST ALERT
  const latest = alerts[0];

  // 🔥 DEVICE ONLINE CHECK
  const isOnline = () => {
    if (!device?.lastHeartbeat) return false;

    let heartbeatTime;

    // Firestore timestamp
    if (device.lastHeartbeat?.toDate) {
      heartbeatTime = device.lastHeartbeat.toDate().getTime();
    } else {
      heartbeatTime = new Date(device.lastHeartbeat).getTime();
    }

    const diffSeconds = (currentTime - heartbeatTime) / 1000;

    return diffSeconds <= 10;
  };
  const online = isOnline();

  // 🔥 SAFETY SCORE (simple for drowsy only)
  const safetyScore = Math.max(100 - drowsyCount * 10, 0);

  return (
    <SafeAreaView style={styles.container}>
      <Header title={"DriveGuard AI"} subtitle={"Live Monitoring"} />
  <View style={[styles.liveRow,{"marginLeft":20}]}>
          <View
            style={[
              styles.liveDot,
              { backgroundColor: online ? "#22c55e" : "#ff4d4d" },
            ]}
          />

          <Text style={styles.liveText}>{online ? "LIVE" : "OFFLINE"}</Text>
        </View>
      <ScrollView contentContainerStyle={styles.content}>
        
        {/* 🟢 DEVICE STATUS */}
        <View style={styles.cardLarge}>
          <Text style={styles.label}>DEVICE STATUS</Text>

          <Text
            style={[
              styles.stateText,
              { color: online ? "#22c55e" : "#ff4d4d" },
            ]}
          >
            {online ? "ONLINE" : "OFFLINE"}
          </Text>
          <Text style={styles.lastSeen}>
            Last heartbeat:{" "}
            {device?.lastHeartbeat?.toDate
              ? device.lastHeartbeat.toDate().toLocaleTimeString()
              : "N/A"}
          </Text>
          <Text style={styles.sub}>
            {online ? "Camera + Model Active" : "No heartbeat detected"}
          </Text>
        </View>
      
        {/* 🚨 LATEST ALERT */}
        <View style={styles.cardLarge}>
          <Text style={styles.label}>LATEST EVENT</Text>

          <Text style={styles.title}>{latest?.status || "CLEAR"}</Text>

          <Text style={styles.sub}>
            {latest?.message || "System is stable"}
          </Text>
        </View>

        {/* 📈 STATS */}
        <View style={styles.card}>
          <Text style={styles.label}>Drowsy Events</Text>
          <Text style={styles.value}>{drowsyCount}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#10131a",
  },
  liveRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },

  liveDot: {
    width: 10,
    height: 10,
    borderRadius: 10,
    marginRight: 8,
  },

  liveText: {
    color: "#8c909f",
    fontSize: 12,
  },

  lastSeen: {
    color: "#8c909f",
    marginTop: 10,
    fontSize: 12,
  },
  // HEADER (NEW)
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",

    paddingHorizontal: 16,
    paddingVertical: 12,

    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
  },

  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  appName: {
    color: "#adc6ff",
    fontSize: 16,
    fontWeight: "700",
  },

  headerSub: {
    color: "#8c909f",
    fontSize: 10,
    marginTop: 2,
  },

  // CONTENT
  content: {
    padding: 16,
    paddingBottom: 100,
  },

  // CARDS (same as yours)
  cardLarge: {
    backgroundColor: "rgba(255,255,255,0.03)",
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },

  card: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.03)",
    padding: 16,
    borderRadius: 16,
    margin: 5,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },

  row: {
    flexDirection: "row",
  },

  label: {
    color: "#aaa",
    fontSize: 12,
  },

  title: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
    marginVertical: 6,
  },

  value: {
    color: "#4cd7f6",
    fontSize: 18,
    fontWeight: "600",
  },

  percent: {
    fontSize: 40,
    color: "#fff",
    fontWeight: "bold",
    marginTop: 10,
  },

  sub: {
    color: "#4cd7f6",
    fontSize: 12,
  },

  activeBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
  },

  activeText: {
    color: "#22c55e",
    fontWeight: "bold",
  },
  stateText: {
    fontSize: 28,
    fontWeight: "bold",
    marginVertical: 10,
  },

  score: {
    fontSize: 42,
    fontWeight: "bold",
    marginTop: 10,
  },

  dangerCard: {
    borderColor: "rgba(255,77,77,0.4)",
    backgroundColor: "rgba(255,77,77,0.05)",
  },
  stateText: {
    fontSize: 28,
    fontWeight: "bold",
    marginVertical: 10,
  },

  score: {
    fontSize: 42,
    fontWeight: "bold",
    marginTop: 10,
  },
});
