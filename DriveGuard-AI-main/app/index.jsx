import React, { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import { View, ActivityIndicator } from "react-native";
import { getUserId, getDeviceId } from "../storage/asyncStorage";

export default function Index() {
  const [state, setState] = useState({
    loading: true,
    userId: null,
    deviceId: null,
  });

  useEffect(() => {
    const check = async () => {
      try {
        const userId = await getUserId();
        const deviceId = await getDeviceId();

        setState({
          loading: false,
          userId,
          deviceId,
        });
      } catch (e) {
        console.log("Index error:", e);
        setState({ loading: false, userId: null, deviceId: null });
      }
    };

    check();
  }, []);

  if (state.loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0B1020" }}>
        <ActivityIndicator size="large" color="#4cd7f6" />
      </View>
    );
  }

  /**
   * 🔥 ROUTING RULES
   */

  // 1. No user → splash
  if (!state.userId) {
    return <Redirect href="/splash" />;
  }

  // 2. User exists but no device → connect device screen
  if (!state.deviceId) {
    return <Redirect href="/home" />;
  }

  // 3. Everything OK → go to tabs home
  return <Redirect href="/(tabs)/home" />;
}