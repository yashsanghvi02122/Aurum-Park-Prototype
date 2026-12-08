import { router } from "expo-router";
import {
  ImageBackground,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import AuthGate from "../components/AuthGate";
import BottomNav from "../components/BottomNav";
import ObsidianBackground from "../components/ObsidianBackground";
import { branches } from "../data/mockData";

const headingFont = Platform.OS === "ios" ? "Didot" : undefined;
const buildingImage = require("../assets/images/pali-vintage.png");

export default function BranchScreen() {
  const branch = branches[0];

  const openMaps = async () => {
    await Linking.openURL(branch.googleMapsUrl);
  };

  return (
    <AuthGate>
      <ObsidianBackground>
        <View style={styles.wrapper}>
          <ScrollView
            style={styles.screen}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <Pressable
              style={styles.homeButton}
              onPress={() => router.replace("/" as any)}
            >
              <Text style={styles.homeButtonText}>Back to Home</Text>
            </Pressable>

            <ImageBackground
              source={buildingImage}
              style={styles.hero}
              imageStyle={styles.heroImage}
            >
              <View style={styles.heroShade}>
                <Text style={styles.heroKicker}>PRIVATE RESIDENCE</Text>
                <Text style={styles.heroTitle}>{branch.name}</Text>
                <Text style={styles.heroAddress}>{branch.address}</Text>
              </View>
            </ImageBackground>

            <View style={styles.statementCard}>
              <Text style={styles.statementText}>
                Reserved full-day access, handled quietly through your active
                Aurum membership.
              </Text>
            </View>

            <Text style={styles.sectionTitle}>Landmarks</Text>

            {branch.landmarks.map((section) => (
              <View key={section.title} style={styles.card}>
                <Text style={styles.cardTitle}>{section.title}</Text>

                {section.items.map((item) => (
                  <Text key={item} style={styles.bulletText}>
                    • {item}
                  </Text>
                ))}
              </View>
            ))}

            <Text style={styles.sectionTitle}>Branch features</Text>

            <View style={styles.card}>
              {branch.features.map((feature) => (
                <Text key={feature} style={styles.bulletText}>
                  • {feature}
                </Text>
              ))}
            </View>

            <Text style={styles.sectionTitle}>Security flow</Text>

            <View style={styles.card}>
              <Text style={styles.bulletText}>
                • Once your reservation is approved, the app generates an OTP.
              </Text>

              <Text style={styles.bulletText}>
                • The same OTP is visible to the building security guard.
              </Text>

              <Text style={styles.bulletText}>
                • Entry and exit are both verified using that OTP.
              </Text>
            </View>

            <Pressable style={styles.darkButton} onPress={openMaps}>
              <Text style={styles.darkButtonText}>Open in Google Maps</Text>
            </Pressable>

            <Pressable
              style={styles.goldButton}
              onPress={() => router.push("/reserve" as any)}
            >
              <Text style={styles.goldButtonText}>Make reservation</Text>
            </Pressable>

            <View style={{ height: 130 }} />
          </ScrollView>

          <BottomNav active="home" />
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
    paddingTop: 58,
    paddingBottom: 40,
  },
  homeButton: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(20,20,21,0.9)",
    borderWidth: 1,
    borderColor: "#2A221D",
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: 16,
  },
  homeButtonText: {
    color: "#ECE3D8",
    fontWeight: "800",
  },
  hero: {
    height: 430,
    justifyContent: "flex-end",
    borderRadius: 30,
    overflow: "hidden",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#201B18",
  },
  heroImage: {
    borderRadius: 30,
  },
  heroShade: {
    padding: 24,
    backgroundColor: "rgba(0,0,0,0.42)",
  },
  heroKicker: {
    color: "#C49D85",
    fontSize: 11,
    letterSpacing: 4,
    fontWeight: "900",
    marginBottom: 12,
  },
  heroTitle: {
    color: "#F0E6DA",
    fontSize: 42,
    fontFamily: headingFont,
    fontWeight: "600",
  },
  heroAddress: {
    color: "#D0C2B5",
    marginTop: 8,
    fontSize: 17,
    lineHeight: 24,
  },
  statementCard: {
    backgroundColor: "rgba(11,11,12,0.84)",
    borderWidth: 1,
    borderColor: "#201B18",
    borderRadius: 26,
    padding: 22,
    marginBottom: 26,
  },
  statementText: {
    color: "#ECE3D8",
    fontSize: 26,
    lineHeight: 39,
    fontFamily: headingFont,
    fontWeight: "600",
  },
  sectionTitle: {
    color: "#ECE3D8",
    fontSize: 34,
    fontFamily: headingFont,
    fontWeight: "600",
    marginBottom: 14,
    marginTop: 10,
  },
  card: {
    backgroundColor: "rgba(11,11,12,0.84)",
    borderWidth: 1,
    borderColor: "#201B18",
    borderRadius: 26,
    padding: 22,
    marginBottom: 24,
  },
  cardTitle: {
    color: "#ECE3D8",
    fontSize: 25,
    fontFamily: headingFont,
    fontWeight: "600",
    marginBottom: 16,
  },
  bulletText: {
    color: "#B7A79B",
    fontSize: 17,
    lineHeight: 30,
    marginBottom: 8,
    fontWeight: "600",
  },
  darkButton: {
    backgroundColor: "rgba(20,20,21,0.9)",
    borderWidth: 1,
    borderColor: "#2A221D",
    borderRadius: 20,
    paddingVertical: 17,
    alignItems: "center",
    marginBottom: 14,
  },
  darkButtonText: {
    color: "#ECE3D8",
    fontWeight: "800",
    fontSize: 16,
  },
  goldButton: {
    backgroundColor: "#B69267",
    borderRadius: 20,
    paddingVertical: 17,
    alignItems: "center",
  },
  goldButtonText: {
    color: "#080808",
    fontWeight: "900",
    fontSize: 16,
  },
});