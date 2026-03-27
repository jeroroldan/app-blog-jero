import { Stack } from "expo-router";
import { View } from "react-native";
import { StatusBar } from "expo-status-bar";
import "../global.css";

// Polyfill Buffer for gray-matter
import { Buffer } from "buffer";
global.Buffer = Buffer;

export default function Layout() {
  return (
    <View style={{ flex: 1, backgroundColor: "#0f0f0f" }}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#0f0f0f" },
          animation: "slide_from_right",
        }}
      />
    </View>
  );
}
