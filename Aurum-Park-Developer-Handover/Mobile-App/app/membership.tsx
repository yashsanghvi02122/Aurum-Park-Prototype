import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Keyboard,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import AuthGate from "../components/AuthGate";
import BottomNav from "../components/BottomNav";
import ObsidianBackground from "../components/ObsidianBackground";
import { plans } from "../data/mockData";
import { supabase } from "../lib/supabase";

const headingFont = Platform.OS === "ios" ? "Didot" : undefined;

// Put your receiver UPI ID here locally.
// Do not send the UPI ID to me.
const AURUM_UPI_ID = "YOUR_UPI_ID_HERE";

const additionalCarPass = {
  id: "additional-car-pass",
  name: "Additional Car Pass",
  description: "One-time pass to save one more car on your active membership.",
  price: "₹6,000",
  period: "one-time",
  amount: 6000,
  features: [
    "+1 saved car allowance",
    "Requires an active Aurum Park membership",
    "One-time payment",
    "Does not create a second parking spot reservation",
  ],
};

export default function MembershipScreen() {
  const params = useLocalSearchParams();

  const allPlans = [...plans, additionalCarPass];

  const [selectedPlanId, setSelectedPlanId] = useState(plans[0].id);
  const [upiReference, setUpiReference] = useState("");
  const [saving, setSaving] = useState(false);

  const selectedPlan =
    allPlans.find((plan) => plan.id === selectedPlanId) || plans[0];

  const isAdditionalCarPass = selectedPlan.id === "additional-car-pass";

  useEffect(() => {
    if (params.purchase === "additional-car-pass") {
      setSelectedPlanId("additional-car-pass");
    }
  }, [params.purchase]);

  const openUpiPayment = async () => {
    if (!AURUM_UPI_ID || AURUM_UPI_ID === "YOUR_UPI_ID_HERE") {
      Alert.alert(
        "Add UPI ID",
        "Add the receiver UPI ID inside membership.tsx first."
      );
      return;
    }

    const upiUrl =
      `upi://pay?pa=${encodeURIComponent(AURUM_UPI_ID)}` +
      `&pn=${encodeURIComponent("Aurum Park")}` +
      `&am=${selectedPlan.amount}` +
      `&cu=INR` +
      `&tn=${encodeURIComponent(selectedPlan.name)}`;

    try {
      await Linking.openURL(upiUrl);
    } catch {
      Alert.alert(
        "UPI app not found",
        "No UPI app opened on this phone. You can still pay manually from another phone, then enter the UPI reference number here."
      );
    }
  };

  const submitPaymentReference = async () => {
    if (!upiReference.trim()) {
      Alert.alert(
        "Reference needed",
        "Enter your UPI reference number after completing payment."
      );
      return;
    }

    setSaving(true);

    try {
      const { data: authData, error: userError } =
        await supabase.auth.getUser();

      if (userError) throw userError;

      const userId = authData.user?.id;

      if (!userId) {
        Alert.alert("Not signed in", "Please log in again.");
        return;
      }

      const { error } = await supabase.from("payments").insert({
        user_id: userId,
        plan_name: selectedPlan.name,
        amount: selectedPlan.amount,
        upi_reference: upiReference.trim(),
        status: "pending_verification",
      });

      if (error) throw error;

      Alert.alert(
        "Payment submitted",
        isAdditionalCarPass
          ? "Your Additional Car Pass payment reference has been submitted for admin verification."
          : "Your membership payment reference has been submitted for admin verification."
      );

      setUpiReference("");
      Keyboard.dismiss();
    } catch (error: any) {
      Alert.alert("Payment error", error.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthGate>
      <ObsidianBackground>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <ScrollView
            style={styles.screen}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.kicker}>MEMBERSHIP</Text>

            <Text style={styles.title}>Join Aurum Park.</Text>

            <Text style={styles.subtitle}>
              Membership unlocks reservation access at Pali Vintage. The
              Additional Car Pass lets an existing member save one extra car.
            </Text>

            {allPlans.map((plan) => {
              const selected = selectedPlanId === plan.id;
              const isPass = plan.id === "additional-car-pass";

              return (
                <Pressable
                  key={plan.id}
                  style={[
                    styles.planCard,
                    selected && styles.selectedPlanCard,
                    isPass && styles.passPlanCard,
                  ]}
                  onPress={() => setSelectedPlanId(plan.id)}
                >
                  <View style={styles.planTop}>
                    <View style={styles.planCopy}>
                      <Text style={styles.planName}>{plan.name}</Text>
                      <Text style={styles.planDescription}>
                        {plan.description}
                      </Text>
                    </View>

                    <View style={styles.pricePill}>
                      <Text style={styles.priceText}>{plan.price}</Text>
                      <Text style={styles.periodText}>/{plan.period}</Text>
                    </View>
                  </View>

                  {isPass && (
                    <View style={styles.passBadge}>
                      <Text style={styles.passBadgeText}>
                        EXTRA CAR ADD-ON
                      </Text>
                    </View>
                  )}

                  {plan.features.map((feature) => (
                    <Text key={feature} style={styles.featureText}>
                      • {feature}
                    </Text>
                  ))}
                </Pressable>
              );
            })}

            {isAdditionalCarPass && (
              <View style={styles.warningCard}>
                <Text style={styles.cardLabel}>Important</Text>
                <Text style={styles.cardTitle}>This is an add-on.</Text>
                <Text style={styles.cardText}>
                  Buy this only if you already have an active Aurum Park
                  membership and want to save one more car. It does not allow two
                  same-day parking reservations.
                </Text>
              </View>
            )}

            <View style={styles.card}>
              <Text style={styles.cardLabel}>Step 1</Text>
              <Text style={styles.cardTitle}>Pay by UPI.</Text>

              <Text style={styles.cardText}>
                Selected: {selectedPlan.name} — {selectedPlan.price}
              </Text>

              <Text style={styles.noteText}>
                The app opens your UPI app. Complete the payment there, then
                return to Aurum Park.
              </Text>

              <Pressable style={styles.goldButton} onPress={openUpiPayment}>
                <Text style={styles.goldButtonText}>Open UPI payment</Text>
              </Pressable>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardLabel}>Step 2</Text>
              <Text style={styles.cardTitle}>Submit reference.</Text>

              <Text style={styles.cardText}>
                After payment, enter the UPI reference number so admin can verify
                the transaction.
              </Text>

              <TextInput
                style={styles.input}
                placeholder="UPI reference number"
                placeholderTextColor="#7E7167"
                value={upiReference}
                onChangeText={setUpiReference}
                keyboardType="number-pad"
                autoCorrect={false}
              />

              <Pressable
                style={styles.darkButton}
                onPress={submitPaymentReference}
                disabled={saving}
              >
                <Text style={styles.darkButtonText}>
                  {saving ? "Submitting..." : "Submit for verification"}
                </Text>
              </Pressable>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardLabel}>Verification</Text>
              <Text style={styles.cardTitle}>Pending admin approval.</Text>

              <Text style={styles.cardText}>
                Once your UPI reference is verified, your membership or car pass
                will activate automatically.
              </Text>
            </View>

            <View style={{ height: 110 }} />
          </ScrollView>
        </TouchableWithoutFeedback>

        <BottomNav active="membership" />
      </ObsidianBackground>
    </AuthGate>
  );
}

const styles = StyleSheet.create({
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
  planCard: {
    backgroundColor: "rgba(11,11,12,0.84)",
    borderWidth: 1,
    borderColor: "#201B18",
    borderRadius: 26,
    padding: 18,
    marginBottom: 14,
  },
  passPlanCard: {
    borderColor: "rgba(169,214,177,0.28)",
  },
  selectedPlanCard: {
    borderColor: "#B69267",
    backgroundColor: "rgba(37,29,22,0.72)",
  },
  planTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 12,
  },
  planCopy: {
    flex: 1,
  },
  planName: {
    color: "#ECE3D8",
    fontSize: 24,
    fontFamily: headingFont,
    fontWeight: "600",
    marginBottom: 6,
  },
  planDescription: {
    color: "#B7A79B",
    lineHeight: 21,
  },
  pricePill: {
    alignItems: "flex-end",
  },
  priceText: {
    color: "#B69267",
    fontWeight: "900",
    fontSize: 18,
  },
  periodText: {
    color: "#8F8176",
    fontSize: 12,
    marginTop: 2,
  },
  passBadge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(14,20,16,0.88)",
    borderWidth: 1,
    borderColor: "#A9D6B1",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginBottom: 10,
  },
  passBadgeText: {
    color: "#A9D6B1",
    fontSize: 11,
    letterSpacing: 1.2,
    fontWeight: "900",
  },
  featureText: {
    color: "#B7A79B",
    marginTop: 7,
    lineHeight: 20,
  },
  card: {
    backgroundColor: "rgba(11,11,12,0.84)",
    borderWidth: 1,
    borderColor: "#201B18",
    borderRadius: 26,
    padding: 18,
    marginBottom: 16,
  },
  warningCard: {
    backgroundColor: "rgba(14,20,16,0.88)",
    borderWidth: 1,
    borderColor: "rgba(169,214,177,0.35)",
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
  noteText: {
    color: "#8F8176",
    lineHeight: 21,
    marginTop: 10,
  },
  input: {
    backgroundColor: "rgba(20,20,21,0.92)",
    borderWidth: 1,
    borderColor: "#2A221D",
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 15,
    color: "#ECE3D8",
    marginTop: 16,
    marginBottom: 12,
    fontSize: 15,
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
});