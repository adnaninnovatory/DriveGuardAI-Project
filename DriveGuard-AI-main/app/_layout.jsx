import React from "react";
import { Stack } from "expo-router";
import { UserProvider } from "../context/UserContext";
import { AlertProvider } from "../context/AlertContext";
import Toast from "react-native-toast-message";
const Layout = () => {
  return (
    <AlertProvider>
    <UserProvider>
      <Stack screenOptions={{ headerShown: false }} />
      <Toast />
    </UserProvider>
    </AlertProvider>
  );
};

export default Layout;
