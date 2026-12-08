import { router } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Keyboard,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableWithoutFeedback,
    View,
} from "react-native";
import ObsidianBackground from "../components/ObsidianBackground";
import { supabase } from "../lib/supabase";

const headingFont = Platform.OS === "ios" ? "Didot" : undefined;

type AuthMode = "choice" | "login" | "signup";

export default function AuthScreen() {
  const [mode, setMode] = useState<AuthMode>("choice");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const cleanEmail = email.trim().toLowerCase();

  const clearForm = () => {
    setFullName("");
    setPhone("");
    setEmail("");
    setPassword("");
    setShowPassword(false);
  };

  const submit = async () => {
    if (!cleanEmail || !password.trim()) {
      Alert.alert("Missing details", "Enter your email and password.");
      return;
    }

    if (mode === "signup" && !fullName.trim()) {
      Alert.alert("Missing name", "Enter your full name.");
      return;
    }

    setLoading(true);

    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              phone: phone.trim(),
            },
          },
        });

        if (error) throw error;

        await supabase.auth.signOut();

        Alert.alert(
          "Account created",
          "Your Aurum Park account has been created. Please log in to continue."
        );

        clearForm();
        setMode("login");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (error) throw error;

        clearForm();
        router.replace("/");
      }
    } catch (error: any) {
      Alert.alert(
        "Authentication error",
        error.message || "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ObsidianBackground>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <ScrollView
          style={styles.screen}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <Text style={styles.kicker}>AURUM PARK</Text>

            {mode === "choice" && (
              <>
                <Text style={styles.title}>Private access, reserved.</Text>

                <Text style={styles.subtitle}>
                  Enter the Aurum Park experience for Pali Vintage members.
                </Text>

                <Pressable
                  style={styles.primaryButton}
                  onPress={() => {
                    clearForm();
                    setMode("signup");
                  }}
                >
                  <Text style={styles.primaryButtonText}>Create account</Text>
                </Pressable>

                <Pressable
                  style={styles.secondaryButton}
                  onPress={() => {
                    clearForm();
                    setMode("login");
                  }}
                >
                  <Text style={styles.secondaryButtonText}>Log in</Text>
                </Pressable>
              </>
            )}

            {mode !== "choice" && (
              <>
                <Pressable
                  style={styles.backButton}
                  onPress={() => {
                    clearForm();
                    setMode("choice");
                  }}
                >
                  <Text style={styles.backText}>Back</Text>
                </Pressable>

                <Text style={styles.title}>
                  {mode === "signup" ? "Create account." : "Welcome back."}
                </Text>

                <Text style={styles.subtitle}>
                  {mode === "signup"
                    ? "Create your member profile. After this, you will log in."
                    : "Log in to manage membership, reservations, and access."}
                </Text>

                {mode === "signup" && (
                  <>
                    <TextInput
                      style={styles.input}
                      placeholder="Full name"
                      placeholderTextColor="#7E7167"
                      value={fullName}
                      onChangeText={setFullName}
                      autoCapitalize="words"
                      autoCorrect={false}
                      textContentType="name"
                      autoComplete="name"
                    />

                    <TextInput
                      style={styles.input}
                      placeholder="Phone number"
                      placeholderTextColor="#7E7167"
                      value={phone}
                      onChangeText={setPhone}
                      keyboardType="phone-pad"
                      textContentType="telephoneNumber"
                      autoComplete="tel"
                    />
                  </>
                )}

                <TextInput
                  style={styles.input}
                  placeholder="Email address"
                  placeholderTextColor="#7E7167"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  textContentType="emailAddress"
                  autoComplete="email"
                  inputMode="email"
                />

                <View style={styles.passwordRow}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Password"
                    placeholderTextColor="#7E7167"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    textContentType={
                      mode === "signup" ? "newPassword" : "password"
                    }
                    autoComplete={
                      mode === "signup" ? "new-password" : "password"
                    }
                  />

                  <Pressable
                    style={styles.showButton}
                    onPress={() => setShowPassword(!showPassword)}
                  >
                    <Text style={styles.showButtonText}>
                      {showPassword ? "Hide" : "Show"}
                    </Text>
                  </Pressable>
                </View>

                <Pressable
                  style={styles.primaryButton}
                  onPress={submit}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#080808" />
                  ) : (
                    <Text style={styles.primaryButtonText}>
                      {mode === "signup" ? "Create account" : "Log in"}
                    </Text>
                  )}
                </Pressable>

                <Pressable
                  style={styles.switchButton}
                  onPress={() => {
                    clearForm();
                    setMode(mode === "signup" ? "login" : "signup");
                  }}
                >
                  <Text style={styles.switchText}>
                    {mode === "signup"
                      ? "Already have an account? Log in"
                      : "Need an account? Create one"}
                  </Text>
                </Pressable>
              </>
            )}
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </ObsidianBackground>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
    paddingVertical: 54,
  },
  card: {
    backgroundColor: "rgba(11,11,12,0.88)",
    borderWidth: 1,
    borderColor: "#211B18",
    borderRadius: 30,
    padding: 22,
  },
  kicker: {
    color: "#B69267",
    fontSize: 12,
    letterSpacing: 3,
    fontWeight: "700",
    marginBottom: 12,
  },
  backButton: {
    alignSelf: "flex-start",
    marginBottom: 14,
  },
  backText: {
    color: "#B69267",
    fontWeight: "800",
  },
  title: {
    color: "#ECE3D8",
    fontSize: 34,
    fontFamily: headingFont,
    fontWeight: "600",
    marginBottom: 10,
  },
  subtitle: {
    color: "#B7A79B",
    lineHeight: 22,
    marginBottom: 22,
  },
  input: {
    backgroundColor: "rgba(20,20,21,0.92)",
    borderWidth: 1,
    borderColor: "#2A221D",
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 15,
    color: "#ECE3D8",
    marginBottom: 12,
    fontSize: 15,
  },
  passwordRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(20,20,21,0.92)",
    borderWidth: 1,
    borderColor: "#2A221D",
    borderRadius: 18,
    marginBottom: 12,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 15,
    color: "#ECE3D8",
    fontSize: 15,
  },
  showButton: {
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  showButtonText: {
    color: "#B69267",
    fontWeight: "800",
  },
  primaryButton: {
    backgroundColor: "#B69267",
    borderRadius: 20,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 6,
  },
  primaryButtonText: {
    color: "#080808",
    fontWeight: "800",
    fontSize: 16,
  },
  secondaryButton: {
    backgroundColor: "rgba(20,20,21,0.9)",
    borderWidth: 1,
    borderColor: "#2A221D",
    borderRadius: 20,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 12,
  },
  secondaryButtonText: {
    color: "#ECE3D8",
    fontWeight: "800",
    fontSize: 16,
  },
  switchButton: {
    alignItems: "center",
    paddingVertical: 16,
  },
  switchText: {
    color: "#B7A79B",
    fontWeight: "700",
  },
});