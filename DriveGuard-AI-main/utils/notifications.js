import { Audio } from "expo-av";
import { Alert } from "react-native";

export const triggerDrowsinessAlert = async (title, body) => {
  //Play a loud, looping alert sound immediately
  try {
    const { sound } = await Audio.Sound.createAsync(
      require("../assets/alarm.mp3"),
    );
    await sound.playAsync();

    //Use a Native Alert (This works in Expo Go without any setup)
    Alert.alert(
      title,
      body,
      [{ text: "I'M AWAKE", onPress: () => sound.stopAsync() }],
      { cancelable: false },
    );
  } catch (error) {
    console.error("Alert system failed", error);
  }
};
