import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Platform,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { supabase } from "../lib/supabase";
import ObsidianBackground from "./ObsidianBackground";

const headingFont = Platform.OS === "ios" ? "Didot" : undefined;

export default function AuthGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();

      if (!data.session) {
        router.replace("/auth" as any);
        return;
      }

      setChecking(false);
    };

    checkSession();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!session) {
          router.replace("/auth" as any);
        } else {
          setChecking(false);
        }
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  if (checking) {
    return (
      <ObsidianBackground>
        <View style={styles.loadingScreen}>
          <ActivityIndicator color="#B69267" />
          <Text style={styles.loadingText}>Opening Aurum Park...</Text>
        </View>
      </ObsidianBackground>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
  },
  loadingText: {
    color: "#ECE3D8",
    fontSize: 22,
    fontFamily: headingFont,
    fontWeight: "600",
    marginTop: 18,
  },
});