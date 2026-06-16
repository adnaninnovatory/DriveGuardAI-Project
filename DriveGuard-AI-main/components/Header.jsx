import { MaterialIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

const Header = ({ title, subtitle }) => {
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <MaterialIcons name="sensors" size={24} color="#4cd7f6" />

        <View>
          <Text style={styles.headerTitle}>{title}</Text>

          {/* Show only if subtitle exists */}
          {subtitle ? (
            <Text style={styles.headerSub}>{subtitle}</Text>
          ) : null}
        </View>
      </View>
    </View>
  );
};


const styles = StyleSheet.create({
  header: {
    height: 65,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#2a2f3a",
    backgroundColor: "#10131a",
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

  headerSub: {
    fontSize: 11,
    color: "#8c909f",
    marginTop: 2,
  },
});

export default Header;