import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { loginDevice } from "../services/authService";
// import { getAllDevices } from "../services/deviceService";
import { getDeviceId, getUserId } from "../storage/asyncStorage";

const { width } = Dimensions.get("window");
import Toast from "react-native-toast-message";
const ConnectDevice = () => {
  const pulse = useRef(new Animated.Value(1)).current;
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [deviceId, setDeviceId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    const userId = await getUserId();
    const res = await loginDevice(deviceId, password, userId);

    if (res.success) {
      setLoading(false);
      console.log("🔥 Device linked to user:", res.device);
      Toast.show({
        type: "success",
        text1: "Login Successful",
        text2: "Welcome back 👋",
      });
      router.replace("/(tabs)/home");
    } else {
      setLoading(false);
      console.log("❌ LOGIN FAILED:", res.message);
      Toast.show({
        type: "error",
        text1: "Login Failed",
        text2: res.message,
      });
    }
  };

  useEffect(() => {
    const checkDevice = async () => {
      const id = await getDeviceId();

      if (id) {
        console.log("🔥 Device already connected:", id);
        router.replace("/(tabs)/home");
      }
    };

    checkDevice();
  }, []);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.2,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);


  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <StatusBar barStyle="light-content" backgroundColor="#10131a" />
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* HEADER */}
          <View style={styles.header}>
            <MaterialIcons name="sensors" size={26} color="#adc6ff" />
            <Text style={styles.headerText}>DriveGuard AI</Text>
          </View>

          {/* AI VISUALIZER */}
          <View style={styles.visualSection}>
            <Animated.View
              style={[styles.pulse, { transform: [{ scale: pulse }] }]}
            />
            <View style={styles.centerIcon}>
              <MaterialIcons name="blur-on" size={44} color="#4cd7f6" />
            </View>
          </View>

          <Text style={styles.title}>Connect Device</Text>
          <Text style={styles.subtitle}>
            Pair your AI sensor hardware to start monitoring
          </Text>

          {/* DEVICE CARD */}
          <View style={styles.card}>
            <Image
              source={{
                uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuAao8xYCaJbLoKtBK-nH-j0AKQhPKA9LJXAVIR0UQKe1KEWwJUqU27T7EXpMlt4oCf1tnf7Gmcgq4ATvH7hAg0c7kIDrn12Xt0zVKtNOECSWIjC01StnjOce3iUz-RWA46ftmXnrkSMa1OCYLgW71R7VZXP4anyWfOVCR6Omn7gbQJC9l4ZweGfxmfboPqjN3MWw2ULbsW_TzKfXJ1lJyiuavxz1WL1v_EK4IYA2Yi7gCgN867UywLfg5K9cZKihglfjLmVTsvbR0wJ",
              }}
              style={styles.image}
            />

            <View style={styles.statusBadge}>
              <View style={styles.dot} />
              <Text style={styles.statusText}>ACTIVE SCAN</Text>
            </View>
          </View>

          {/* INPUTS */}
          <View style={styles.form}>
            <Text style={styles.label}>DEVICE IDENTIFIER</Text>
            <TextInput
              placeholder="XXXXXXXXXXXX"
              placeholderTextColor="#6b7280"
              style={styles.input}
              value={deviceId}
              onChangeText={setDeviceId}
            />

            <Text style={styles.label}>ACCESS KEY</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                placeholder="••••••••"
                placeholderTextColor="#6b7280"
                value={password}
                secureTextEntry={!showPassword}
                onChangeText={setPassword}
                style={styles.passwordInput}
              />

              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
              >
                <MaterialIcons
                  name={showPassword ? "visibility" : "visibility-off"}
                  size={22}
                  color="#8c909f"
                />
              </TouchableOpacity>
            </View>

            {/* BUTTON */}
            <TouchableOpacity
              style={styles.button}
              activeOpacity={0.8}
              onPress={handleLogin}
              disabled={loading}
            >
              <LinearGradient
                colors={["#4d8eff", "#4cd7f6"]}
                style={styles.gradient}
              >
                <MaterialIcons name="link" size={20} color="#001a42" />
                <Text style={styles.buttonText}>
                  {loading ? "Loading......" : "Connect Device"}
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* <Text style={styles.restart}>RESTART INITIALIZATION</Text> */}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ConnectDevice;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#10131a",
  },

  scroll: {
    padding: 20,
    paddingBottom: 60,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  headerText: {
    color: "#adc6ff",
    fontSize: 18,
    fontWeight: "700",
  },

  visualSection: {
    marginTop: 30,
    height: 160,
    justifyContent: "center",
    alignItems: "center",
  },

  pulse: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(76,215,246,0.2)",
  },

  centerIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#1d2027",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#4cd7f6",
  },

  title: {
    color: "#e1e2ec",
    fontSize: 26,
    fontWeight: "700",
    textAlign: "center",
  },

  subtitle: {
    color: "#8c909f",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 20,
  },

  card: {
    height: 220,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#1d2027",
    marginBottom: 20,
  },

  image: {
    width: "100%",
    height: "100%",
    opacity: 0.7,
  },

  statusBadge: {
    position: "absolute",
    top: 15,
    left: 15,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#4cd7f6",
    marginRight: 6,
  },

  statusText: {
    color: "#e1e2ec",
    fontSize: 10,
  },

  form: {
    gap: 15,
  },

  label: {
    color: "#8c909f",
    fontSize: 11,
    letterSpacing: 1,
  },

  input: {
    backgroundColor: "#1d2027",
    borderBottomWidth: 1,
    borderBottomColor: "#32353c",
    padding: 12,
    color: "#fff",
  },

  button: {
    marginTop: 10,
  },

  gradient: {
    flexDirection: "row",
    gap: 10,
    height: 50,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  buttonText: {
    color: "#001a42",
    fontWeight: "700",
  },

  statusBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1d2027",
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
  },

  statusMain: {
    color: "#4cd7f6",
    fontSize: 12,
  },

  statusSub: {
    color: "#8c909f",
    fontSize: 10,
  },

  help: {
    color: "#8c909f",
    fontSize: 12,
    textAlign: "center",
    marginTop: 20,
  },

  restart: {
    color: "#4cd7f6",
    textAlign: "center",
    marginTop: 10,
    fontSize: 11,
    letterSpacing: 2,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1d2027",
    borderBottomWidth: 1,
    borderBottomColor: "#32353c",
    paddingRight: 10,
  },

  passwordInput: {
    flex: 1,
    padding: 12,
    color: "#fff",
  },

  eyeButton: {
    padding: 6,
  },
});
