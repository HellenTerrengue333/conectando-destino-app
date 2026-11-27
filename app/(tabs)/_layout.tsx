
import { Tabs } from "expo-router";
import { Ionicons, MaterialIcons, FontAwesome5 } from "@expo/vector-icons";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: "#1e3a8a" },
        headerTintColor: "#fff",
        tabBarStyle: { backgroundColor: "#1e3a8a" },
        tabBarActiveTintColor: "#fff",
        tabBarInactiveTintColor: "#93c5fd",
      }}
    >
      {/* Rotas ocultas */}
      <Tabs.Screen
        name="index"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="explore"
        options={{
          href: null,
        }}
      />

      {/* Abas principais */}
      <Tabs.Screen
        name="antt"
        options={{
          title: "ANTT",
          tabBarIcon: ({ color }) => (
            <MaterialIcons name="verified" size={24} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="calccombustivel"
        options={{
          title: "Combustível",
          tabBarIcon: ({ color }) => (
            <Ionicons name="calculator" size={24} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="cartasfrete"
        options={{
          title: "Cartas Frete",
          tabBarIcon: ({ color }) => (
            <FontAwesome5 name="file-alt" size={22} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="avaliacoes/avaliacoes"
        options={{
          title: "Avaliações",
          tabBarIcon: ({ color }) => (
            <Ionicons name="star" size={24} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
