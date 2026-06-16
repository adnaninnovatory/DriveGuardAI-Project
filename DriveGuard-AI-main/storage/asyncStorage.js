import AsyncStorage from "@react-native-async-storage/async-storage";

export const saveUserId = async (id) => {
  await AsyncStorage.setItem("userId", id);
};

export const getUserId = async () => {
  return await AsyncStorage.getItem("userId");
};

export const clearUserId = async () => {
  await AsyncStorage.removeItem("userId");
};


export const saveDeviceId = async (id) => {
  await AsyncStorage.setItem("deviceId", id);
};

export const getDeviceId = async () => {
  return await AsyncStorage.getItem("deviceId");
};

export const clearDeviceId = async () => {
  await AsyncStorage.removeItem("deviceId");
};