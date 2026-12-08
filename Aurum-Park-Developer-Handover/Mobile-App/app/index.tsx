import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ImageBackground,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import AuthGate from "../components/AuthGate";
import BottomNav from "../components/BottomNav";
import FireflyRail from "../components/FireflyRail";
import ObsidianBackground from "../components/ObsidianBackground";
import { branches } from "../data/mockData";
import { supabase } from "../lib/supabase";

const headingFont = Platform.OS === "ios" ? "Didot" : undefined;
const buildingImage = require("../assets/images/pali-vintage.png");

type Membership = {
  plan_name: string;
  expiry_date: string | null;
  status: string;
};

export default function HomeScreen() {
  const branch = branches[0];

  const [memberName, setMemberName] = useState("member");
  const [membership, setMembership] = useState<Membership | null>(null);
  const [loadingMembership, setLoadingMembership] = useState(true);

  const loadHomeData = async () => {
    setLoadingMembership(true);

    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      setLoadingMembership(false);
      return;
    }

    const userId = authData.user.id;
    const metadataName = authData.user.user_metadata?.full_name;

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", userId)
      .maybeSingle();

    const finalName =
      profile?.full_name || metadataName || authData.user.email || "member";

    setMemberName(finalName);

    const { data: membershipData } = await supabase
      .from("memberships")
      .select("plan_name, expiry_date, status")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    setMembership(membershipData || null);
    setLoadingMembership(false);
  };

  useEffect(() => {
    loadHomeData();
  }, []);

  const membershipTitle = loadingMembership
    ? "Loading membership..."
    : membership
      ? membership.plan_name
      : "No active membership";

  const membershipSubtitle = loadingMembership
    ? "Checking your account status."
    : membership
      ? `${membership.status === "active" ? "Active" : membership.status}${
          membership.expiry_date ? ` until ${membership.expiry_date}` : ""
        }`
      : "Join Aurum Park to unlock Pali Vintage reservations.";

  return (
    <AuthGate>
      <ObsidianBackground>
        <View style={styles.wrapper}>
          <ScrollView
            style={styles.screen}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.kicker}>AURUM PARK</Text>

            <Text style={styles.greeting}>Good evening,</Text>
            <Text style={styles.memberName}>{memberName}</Text>

            <Text style={styles.subtitle}>
              Private-building parking access for Pali Vintage members.
            </Text>

            <View style={styles.membershipCard}>
              <View style={styles.membershipCopy}>
                <Text style={styles.cardLabel}>Membership</Text>
                <Text style={styles.cardTitle}>{membershipTitle}</Text>
                <Text style={styles.cardText}>{membershipSubtitle}</Text>
              </View>

              <Pressable
                style={styles.smallGoldButton}
                onPress={() => router.push("/membership" as any)}
              >
                <Text style={styles.smallGoldButtonText}>
                  {membership ? "Manage" : "Join"}
                </Text>
              </Pressable>
            </View>

            <Pressable
              style={styles.heroCard}
              onPress={() => router.push("/branch" as any)}
            >
              <ImageBackground
                source={buildingImage}
                style={styles.heroImage}
                imageStyle={styles.heroImageRadius}
              >
                <View style={styles.heroShade}>
                  <Text style={styles.heroKicker}>CURRENT RESIDENCE</Text>
                  <Text style={styles.heroTitle}>{branch.name}</Text>
                  <Text style={styles.heroAddress}>{branch.address}</Text>
                </View>
              </ImageBackground>
            </Pressable>

            <View style={styles.card}>
              <Text style={styles.cardLabel}>Access model</Text>
              <Text style={styles.cardTitle}>Full-day private access.</Text>

              <Text style={styles.cardText}>
                Members request full-day parking access. Once approved, an OTP is
                issued for security check-in and check-out.
              </Text>

              <Pressable
                style={styles.goldButton}
                onPress={() => router.push("/reserve" as any)}
              >
                <Text style={styles.goldButtonText}>Request reservation</Text>
              </Pressable>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardLabel}>Near Pali Vintage</Text>
              <Text style={styles.cardTitle}>Bandra’s premium circuit.</Text>

              {branch.landmarks.map((section) => (
                <View key={section.title} style={styles.landmarkBlock}>
                  <Text style={styles.landmarkTitle}>{section.title}</Text>
                  <Text style={styles.cardText}>
                    {section.items.join(" • ")}
                  </Text>
                </View>
              ))}

              <Pressable
                style={styles.darkButton}
                onPress={() => router.push("/map" as any)}
              >
                <Text style={styles.darkButtonText}>Open live map</Text>
              </Pressable>
            </View>

            <View style={{ height: 110 }} />
          </ScrollView>

          <FireflyRail />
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
    paddingTop: 62,
    paddingBottom: 40,
  },
  kicker: {
    color: "#B69267",
    fontSize: 12,
    letterSpacing: 3,
    fontWeight: "700",
    marginBottom: 14,
  },
  greeting: {
    color: "#B7A79B",
    fontSize: 21,
    fontFamily: headingFont,
    fontWeight: "600",
  },
  memberName: {
    color: "#ECE3D8",
    fontSize: 43,
    fontFamily: headingFont,
    fontWeight: "600",
    marginTop: 2,
  },
  subtitle: {
    color: "#B7A79B",
    fontSize: 15,
    lineHeight: 23,
    marginTop: 12,
    marginBottom: 22,
  },
  membershipCard: {
    backgroundColor: "rgba(11,11,12,0.86)",
    borderWidth: 1,
    borderColor: "#201B18",
    borderRadius: 26,
    padding: 18,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  membershipCopy: {
    flex: 1,
  },
  heroCard: {
    borderRadius: 30,
    overflow: "hidden",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#201B18",
  },
  heroImage: {
    height: 280,
    justifyContent: "flex-end",
  },
  heroImageRadius: {
    borderRadius: 30,
  },
  heroShade: {
    padding: 20,
    backgroundColor: "rgba(0,0,0,0.42)",
  },
  heroKicker: {
    color: "#C49D85",
    fontSize: 11,
    letterSpacing: 2.4,
    fontWeight: "800",
    marginBottom: 8,
  },
  heroTitle: {
    color: "#F0E6DA",
    fontSize: 34,
    fontFamily: headingFont,
    fontWeight: "600",
  },
  heroAddress: {
    color: "#D0C2B5",
    marginTop: 6,
    lineHeight: 21,
  },
  card: {
    backgroundColor: "rgba(11,11,12,0.84)",
    borderWidth: 1,
    borderColor: "#201B18",
    borderRadius: 26,
    padding: 18,
    marginBottom: 16,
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
    fontSize: 24,
    fontFamily: headingFont,
    fontWeight: "600",
    marginBottom: 8,
  },
  cardText: {
    color: "#B7A79B",
    lineHeight: 22,
  },
  smallGoldButton: {
    backgroundColor: "#B69267",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  smallGoldButtonText: {
    color: "#080808",
    fontWeight: "800",
  },
  goldButton: {
    backgroundColor: "#B69267",
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 16,
  },
  goldButtonText: {
    color: "#080808",
    fontWeight: "800",
    fontSize: 15,
  },
  darkButton: {
    backgroundColor: "rgba(20,20,21,0.88)",
    borderWidth: 1,
    borderColor: "#2A221D",
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 16,
  },
  darkButtonText: {
    color: "#ECE3D8",
    fontWeight: "700",
    fontSize: 15,
  },
  landmarkBlock: {
    marginTop: 12,
  },
  landmarkTitle: {
    color: "#B69267",
    fontWeight: "800",
    marginBottom: 4,
  },
});