import { router } from "expo-router";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

type TabName = "home" | "map" | "reservations" | "membership" | "account";

type BottomNavProps = {
  active: TabName;
};

const tabs: { key: TabName; label: string; route: string }[] = [
  { key: "home", label: "Home", route: "/" },
  { key: "map", label: "Map", route: "/map" },
  { key: "reservations", label: "Reservations", route: "/reservations" },
  { key: "membership", label: "Join", route: "/membership" },
  { key: "account", label: "Account", route: "/account" },
];

export default function BottomNav({ active }: BottomNavProps) {
  return (
    <View style={styles.nav}>
      {tabs.map((tab) => {
        const isActive = active === tab.key;

        return (
          <Pressable
            key={tab.key}
            style={[styles.tab, isActive && styles.activeTab]}
            onPress={() => router.push(tab.route as any)}
          >
            <Text style={[styles.label, isActive && styles.activeLabel]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 18,
    height: 70,
    backgroundColor: "rgba(10,10,11,0.96)",
    borderRadius: 30,
    borderWidth: 1,
    borderColor: "#2A211B",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 10,
  },
  tab: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  activeTab: {
    backgroundColor: "#B68A56",
  },
  label: {
    color: "#8A7C71",
    fontSize: 11,
    fontWeight: "700",
    fontFamily: Platform.OS === "ios" ? "Didot" : undefined,
    letterSpacing: 0.6,
  },
  activeLabel: {
    color: "#0A0A0B",
  },
});