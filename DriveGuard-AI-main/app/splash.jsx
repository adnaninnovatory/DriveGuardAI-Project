import React, { useContext, useEffect, useRef } from "react";
import {
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  SafeAreaView,
  Animated,
  Dimensions,
  StatusBar,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { UserContext } from "../context/UserContext";
import { createGuestUser } from "../auth/guestAuth";

const { width, height } = Dimensions.get("window");

const DriveGuardSplash = () => {
  const router = useRouter();
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const { setUserId } = useContext(UserContext);
  const handleConnect = async () => {
    const id = await createGuestUser();

    // ✅ store in global context
    setUserId(id);

    // navigate to tabs
    router.replace("/home");
  };
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.nebulaTop} />
      <View style={styles.nebulaBottom} />

      <SafeAreaView style={styles.content}>
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Animated.View
              style={[styles.pulseRing, { transform: [{ scale: pulseAnim }] }]}
            />

            <View style={styles.glassIcon}>
              <MaterialIcons name="sensors" size={48} color="#4cd7f6" />
            </View>
          </View>

          <Text style={styles.title}>DriveGuard AI</Text>
          <Text style={styles.subtitle}>REAL-TIME DRIVER SAFETY</Text>
        </View>

        {/* IMAGE */}
        <View style={styles.visualizerContainer}>
          <View style={styles.imageFrame}>
            <Image
              source={{
                uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuDwV4b1U976OEA2dBmosD8d0OuyTwCahFrJIEc0akaKPJpRlno1RV0avoMUBLn907PUSV2glFQD9QLIn_c_ITv24I9l3VqmW05FvSDgbQgMBjYt21tvPUd0wWgtM24TbIfeLgKNeI_ygRFGB0FhwCQt6YnC2C5kagqo-yKtLGdDqDR32ID9IZK789NnqpQO6oY1CqcdPfuIDnoFUfWOvNYp0enE-kf9pSjxeWSoIJd9Wzw51WVvA1IqU-77s65HYK-UoRrBeNVmxpxS",
              }}
              style={styles.heroImage}
            />
          </View>
        </View>

        {/* BUTTON */}
        <View style={styles.footer}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleConnect}
          >
            <LinearGradient

              colors={["#4d8eff", "#4cd7f6"]}
              style={styles.button}
            >
              <Text style={styles.buttonText}>Continue as Guest</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
};

export default DriveGuardSplash;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B1020",
  },

  content: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
  },

  nebulaTop: {
    position: "absolute",
    top: -100,
    width: width,
    height: width,
    backgroundColor: "rgba(76,215,246,0.1)",
    borderRadius: width,
  },

  nebulaBottom: {
    position: "absolute",
    bottom: -150,
    width: width,
    height: width,
    backgroundColor: "rgba(76,215,246,0.05)",
    borderRadius: width,
  },

  header: {
    alignItems: "center",
    marginTop: 60,
  },

  iconContainer: {
    width: 96,
    height: 96,
    justifyContent: "center",
    alignItems: "center",
  },

  glassIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
  },

  pulseRing: {
    position: "absolute",
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "rgba(76,215,246,0.2)",
  },

  title: {
    fontSize: 28,
    color: "#adc6ff",
    fontWeight: "bold",
    marginTop: 20,
  },

  subtitle: {
    fontSize: 12,
    color: "#4cd7f6",
    marginTop: 8,
  },

  visualizerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  imageFrame: {
    width: width * 0.75,
    height: width * 0.75,
    borderRadius: 30,
    overflow: "hidden",
  },

  heroImage: {
    width: "100%",
    height: "100%",
    opacity: 0.9,
  },

  footer: {
    marginBottom: 50,
  },

  button: {
    width: width * 0.8,
    height: 55,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },

  buttonText: {
    color: "#001a42",
    fontSize: 16,
    fontWeight: "bold",
  },
});
