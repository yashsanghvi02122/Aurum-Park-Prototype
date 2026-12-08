import { router } from "expo-router";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import AuthGate from "../components/AuthGate";
import BottomNav from "../components/BottomNav";
import HologramMumbaiMap from "../components/HologramMumbaiMap";
import ObsidianBackground from "../components/ObsidianBackground";
import { branches } from "../data/mockData";

const headingFont = Platform.OS === "ios" ? "Didot" : undefined;

export default function MapScreen() {
  const branch = branches[0];

  return (
    <AuthGate>
      <ObsidianBackground>
        <View style={styles.wrapper}>
          <ScrollView
            style={styles.screen}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.kicker}>LIVE MAP</Text>

            <Text style={styles.title}>Mumbai access grid.</Text>

            <Text style={styles.subtitle}>
              Pali Vintage is the first private residence connected to Aurum Park.
            </Text>

            <View style={styles.mapCard}>
              <HologramMumbaiMap />
            </View>

            <Pressable
              style={styles.branchCard}
              onPress={() => router.push("/branch" as any)}
            >
              <Text style={styles.cardLabel}>CURRENT RESIDENCE</Text>
              <Text style={styles.cardTitle}>{branch.name}</Text>
              <Text style={styles.cardText}>{branch.address}</Text>

              <View style={styles.featureRow}>
                <Text style={styles.featurePill}>Private access</Text>
                <Text style={styles.featurePill}>OTP security</Text>
                <Text style={styles.featurePill}>Full-day</Text>
              </View>
            </Pressable>

            <View style={styles.buttonRow}>
              <Pressable
                style={styles.darkButton}
                onPress={() => router.push("/branch" as any)}
              >
                <Text style={styles.darkButtonText}>View residence</Text>
              </Pressable>

              <Pressable
                style={styles.goldButton}
                onPress={() => router.push("/reserve" as any)}
              >
                <Text style={styles.goldButtonText}>Reserve</Text>
              </Pressable>
            </View>

            <View style={{ height: 120 }} />
          </ScrollView>

          <BottomNav active="map" />
        </View>
      </ObsidianBackground>
    </AuthGate>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  screen: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 62,
    paddingBottom: 40,
  },
  kicker: {
    color: "#B69267",
    fontSize: 12,
    letterSpacing: 3,
    fontWeight: "700",
    marginBottom: 10,
  },
  title: {
    color: "#ECE3D8",
    fontSize: 36,
    fontFamily: headingFont,
    fontWeight: "600",
    marginBottom: 12,
  },
  subtitle: {
    color: "#B7A79B",
    lineHeight: 22,
    marginBottom: 22,
  },
  mapCard: {
    backgroundColor: "rgba(11,11,12,0.84)",
    borderWidth: 1,
    borderColor: "#201B18",
    borderRadius: 30,
    overflow: "hidden",
    marginBottom: 16,
  },
  branchCard: {
    backgroundColor: "rgba(11,11,12,0.84)",
    borderWidth: 1,
    borderColor: "#201B18",
    borderRadius: 26,
    padding: 18,
    marginBottom: 14,
  },
  cardLabel: {
    color: "#8F8176",
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 7,
  },
  cardTitle: {
    color: "#ECE3D8",
    fontSize: 27,
    fontFamily: headingFont,
    fontWeight: "600",
    marginBottom: 8,
  },
  cardText: {
    color: "#B7A79B",
    lineHeight: 22,
  },
  featureRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
  },
  featurePill: {
    color: "#B69267",
    backgroundColor: "rgba(37,29,22,0.72)",
    borderWidth: 1,
    borderColor: "#2A221D",
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 7,
    fontSize: 12,
    fontWeight: "800",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
  },
  darkButton: {
    flex: 1,
    backgroundColor: "rgba(20,20,21,0.9)",
    borderWidth: 1,
    borderColor: "#2A221D",
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: "center",
  },
  darkButtonText: {
    color: "#ECE3D8",
    fontWeight: "800",
    fontSize: 15,
  },
  goldButton: {
    flex: 1,
    backgroundColor: "#B69267",
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: "center",
  },
  goldButtonText: {
    color: "#080808",
    fontWeight: "900",
    fontSize: 15,
  },
});