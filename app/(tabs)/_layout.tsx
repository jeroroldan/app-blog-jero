import { Tabs } from "expo-router";
import { Home } from "lucide-react-native";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#0f0f0f",
          borderTopWidth: 1,
          borderTopColor: "#1a1a1a",
          height: 60,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: "#f59e0b",
        tabBarInactiveTintColor: "#f5f0e840",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Inicio",
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
