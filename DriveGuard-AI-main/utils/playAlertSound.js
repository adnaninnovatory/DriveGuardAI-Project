import { Audio } from "expo-av";

export const playAlertSound = async () => {
  try {
    const { sound } = await Audio.Sound.createAsync(
      require("../assets/alarm.mp3")
    );

    await sound.playAsync();
  } catch (error) {
    console.log("Sound error:", error);
  }
};