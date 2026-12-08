import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import AuthGate from "../components/AuthGate";
import ObsidianBackground from "../components/ObsidianBackground";
import { supabase } from "../lib/supabase";

const headingFont = Platform.OS === "ios" ? "Didot" : undefined;

type Payment = {
  id: string;
  user_id: string;
  plan_name: string;
  amount: number;
  upi_reference: string | null;
  status: string;
  created_at: string;
};

type Reservation = {
  id: string;
  user_id: string;
  car_id: string | null;
  location_id: string;
  reservation_date: string;
  status: string;
  otp: string | null;
  approved_at: string | null;
  arrived_at: string | null;
  exited_at: string | null;
  created_at: string;
  cars?: {
    car_name: string;
    plate_number: string;
  }[] | null;
  parking_locations?: {
    name: string;
    address: string;
  }[] | null;
};

export default function AdminScreen() {
  const [checkingAdmin, setCheckingAdmin] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [payments, setPayments] = useState<Payment[]>([]);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loadingReservations, setLoadingReservations] = useState(false);
  const [workingReservationId, setWorkingReservationId] = useState<string | null>(
    null
  );

  const todayDate = () => {
    return new Date().toISOString().split("T")[0];
  };

  const oneMonthFromToday = () => {
    const date = new Date();
    date.setMonth(date.getMonth() + 1);
    return date.toISOString().split("T")[0];
  };

  const generateOtp = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  const checkAdminStatus = async () => {
    setCheckingAdmin(true);

    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;

    if (!userId) {
      setIsAdmin(false);
      setCheckingAdmin(false);
      return;
    }

    const { data, error } = await supabase
      .from("admin_users")
      .select("id")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      Alert.alert("Admin check error", error.message);
      setIsAdmin(false);
      setCheckingAdmin(false);
      return;
    }

    setIsAdmin(!!data);
    setCheckingAdmin(false);
  };

  const loadPendingPayments = async () => {
    setLoadingPayments(true);

    const { data, error } = await supabase
      .from("payments")
      .select("id, user_id, plan_name, amount, upi_reference, status, created_at")
      .eq("status", "pending_verification")
      .order("created_at", { ascending: false });

    if (error) {
      Alert.alert("Payment load error", error.message);
      setLoadingPayments(false);
      return;
    }

    setPayments(data || []);
    setLoadingPayments(false);
  };

  const loadReservations = async () => {
    setLoadingReservations(true);

    const { data, error } = await supabase
      .from("reservations")
      .select(
        `
        id,
        user_id,
        car_id,
        location_id,
        reservation_date,
        status,
        otp,
        approved_at,
        arrived_at,
        exited_at,
        created_at,
        cars (
          car_name,
          plate_number
        ),
        parking_locations (
          name,
          address
        )
      `
      )
      .in("status", ["pending", "approved", "arrived", "completed", "rejected"])
      .order("created_at", { ascending: false });

    if (error) {
      Alert.alert("Reservation load error", error.message);
      setLoadingReservations(false);
      return;
    }

    setReservations((data as Reservation[]) || []);
    setLoadingReservations(false);
  };

  const refreshAll = async () => {
    await loadPendingPayments();
    await loadReservations();
  };

  const verifyPayment = async (payment: Payment) => {
    setVerifyingId(payment.id);

    try {
      const startDate = todayDate();
      const expiryDate = oneMonthFromToday();

      const { error: paymentError } = await supabase
        .from("payments")
        .update({
          status: "verified",
          verified_at: new Date().toISOString(),
        })
        .eq("id", payment.id);

      if (paymentError) throw paymentError;

      const { error: membershipError } = await supabase
        .from("memberships")
        .insert({
          user_id: payment.user_id,
          plan_name: payment.plan_name,
          start_date: startDate,
          expiry_date: expiryDate,
          status: "active",
          payment_id: payment.id,
        });

      if (membershipError) throw membershipError;

      const { error: notificationError } = await supabase
        .from("notifications")
        .insert({
          user_id: payment.user_id,
          title: "Membership activated",
          body: `Your ${payment.plan_name} membership is active until ${expiryDate}.`,
          read: false,
        });

      if (notificationError) throw notificationError;

      Alert.alert(
        "Payment verified",
        "Membership has been activated for this user."
      );

      await refreshAll();
    } catch (error: any) {
      Alert.alert("Verification error", error.message || "Something went wrong.");
    } finally {
      setVerifyingId(null);
    }
  };

  const approveReservation = async (reservation: Reservation) => {
    setWorkingReservationId(reservation.id);

    try {
      const otp = generateOtp();

      const { error: reservationError } = await supabase
        .from("reservations")
        .update({
          status: "approved",
          otp,
          approved_at: new Date().toISOString(),
        })
        .eq("id", reservation.id);

      if (reservationError) throw reservationError;

      const { error: notificationError } = await supabase
        .from("notifications")
        .insert({
          user_id: reservation.user_id,
          title: "Reservation approved",
          body: `Your Pali Vintage reservation for ${reservation.reservation_date} was approved. OTP: ${otp}`,
          read: false,
        });

      if (notificationError) throw notificationError;

      Alert.alert("Reservation approved", `OTP generated: ${otp}`);

      await loadReservations();
    } catch (error: any) {
      Alert.alert("Approval error", error.message || "Something went wrong.");
    } finally {
      setWorkingReservationId(null);
    }
  };

  const rejectReservation = async (reservation: Reservation) => {
    setWorkingReservationId(reservation.id);

    try {
      const { error: reservationError } = await supabase
        .from("reservations")
        .update({
          status: "rejected",
        })
        .eq("id", reservation.id);

      if (reservationError) throw reservationError;

      const { error: notificationError } = await supabase
        .from("notifications")
        .insert({
          user_id: reservation.user_id,
          title: "Reservation rejected",
          body: `Your Pali Vintage reservation for ${reservation.reservation_date} was not approved.`,
          read: false,
        });

      if (notificationError) throw notificationError;

      Alert.alert("Reservation rejected", "The user has been notified.");

      await loadReservations();
    } catch (error: any) {
      Alert.alert("Reject error", error.message || "Something went wrong.");
    } finally {
      setWorkingReservationId(null);
    }
  };

  const markArrived = async (reservation: Reservation) => {
    setWorkingReservationId(reservation.id);

    try {
      const now = new Date().toISOString();

      const { error: reservationError } = await supabase
        .from("reservations")
        .update({
          status: "arrived",
          arrived_at: now,
        })
        .eq("id", reservation.id);

      if (reservationError) throw reservationError;

      const { error: notificationError } = await supabase
        .from("notifications")
        .insert({
          user_id: reservation.user_id,
          title: "Arrival recorded",
          body: `Your arrival at Pali Vintage was recorded for ${reservation.reservation_date}.`,
          read: false,
        });

      if (notificationError) throw notificationError;

      Alert.alert("Arrival marked", "Entry time has been recorded.");

      await loadReservations();
    } catch (error: any) {
      Alert.alert("Arrival error", error.message || "Something went wrong.");
    } finally {
      setWorkingReservationId(null);
    }
  };

  const markExited = async (reservation: Reservation) => {
    setWorkingReservationId(reservation.id);

    try {
      const now = new Date().toISOString();

      const { error: reservationError } = await supabase
        .from("reservations")
        .update({
          status: "completed",
          exited_at: now,
        })
        .eq("id", reservation.id);

      if (reservationError) throw reservationError;

      const { error: logError } = await supabase.from("parking_logs").insert({
        reservation_id: reservation.id,
        user_id: reservation.user_id,
        car_id: reservation.car_id,
        location_id: reservation.location_id,
        entry_time: reservation.arrived_at,
        exit_time: now,
      });

      if (logError) throw logError;

      const { error: notificationError } = await supabase
        .from("notifications")
        .insert({
          user_id: reservation.user_id,
          title: "Visit completed",
          body: `Your Pali Vintage parking visit for ${reservation.reservation_date} has been completed.`,
          read: false,
        });

      if (notificationError) throw notificationError;

      Alert.alert("Exit marked", "Parking log has been created.");

      await loadReservations();
    } catch (error: any) {
      Alert.alert("Exit error", error.message || "Something went wrong.");
    } finally {
      setWorkingReservationId(null);
    }
  };

  useEffect(() => {
    checkAdminStatus();
  }, []);

  useEffect(() => {
    if (isAdmin) {
      refreshAll();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  const statusLabel = (status: string) => {
    if (status === "pending") return "Pending approval";
    if (status === "approved") return "Approved / waiting for arrival";
    if (status === "arrived") return "Vehicle arrived";
    if (status === "completed") return "Completed";
    if (status === "rejected") return "Rejected";
    return status;
  };

  if (checkingAdmin) {
    return (
      <AuthGate>
        <ObsidianBackground>
          <View style={styles.centerScreen}>
            <ActivityIndicator color="#B69267" />
            <Text style={styles.loadingText}>Checking admin access...</Text>
          </View>
        </ObsidianBackground>
      </AuthGate>
    );
  }

  if (!isAdmin) {
    return (
      <AuthGate>
        <ObsidianBackground>
          <View style={styles.centerScreen}>
            <Text style={styles.kicker}>ADMIN</Text>
            <Text style={styles.title}>Access restricted.</Text>
            <Text style={styles.subtitle}>
              This page is only available to approved Aurum Park admin accounts.
            </Text>

            <Pressable
              style={styles.refreshButton}
              onPress={() => router.replace("/account" as any)}
            >
              <Text style={styles.refreshButtonText}>Back to account</Text>
            </Pressable>
          </View>
        </ObsidianBackground>
      </AuthGate>
    );
  }

  return (
    <AuthGate>
      <ObsidianBackground>
        <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
          <Text style={styles.kicker}>ADMIN</Text>

          <Text style={styles.title}>Operations console.</Text>

          <Text style={styles.subtitle}>
            Verify payments, approve reservations, generate OTPs, and record
            entry/exit for Pali Vintage.
          </Text>

          <Pressable
            style={styles.backButton}
            onPress={() => router.replace("/account" as any)}
          >
            <Text style={styles.backButtonText}>Back to account</Text>
          </Pressable>

          <Pressable style={styles.refreshButton} onPress={refreshAll}>
            <Text style={styles.refreshButtonText}>Refresh console</Text>
          </Pressable>

          <Text style={styles.sectionTitle}>Pending payments</Text>

          {loadingPayments && (
            <View style={styles.card}>
              <ActivityIndicator color="#B69267" />
              <Text style={styles.cardText}>Loading pending payments...</Text>
            </View>
          )}

          {!loadingPayments && payments.length === 0 && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>No pending payments.</Text>
              <Text style={styles.cardText}>
                New UPI reference submissions will appear here.
              </Text>
            </View>
          )}

          {!loadingPayments &&
            payments.map((payment) => (
              <View key={payment.id} style={styles.card}>
                <Text style={styles.cardLabel}>Plan</Text>
                <Text style={styles.cardTitle}>{payment.plan_name}</Text>

                <Text style={styles.cardText}>Amount: ₹{payment.amount}</Text>
                <Text style={styles.cardText}>
                  UPI reference: {payment.upi_reference || "Not provided"}
                </Text>
                <Text style={styles.cardText}>Status: {payment.status}</Text>

                <Text style={styles.smallText}>User ID: {payment.user_id}</Text>

                <Pressable
                  style={styles.goldButton}
                  onPress={() => verifyPayment(payment)}
                  disabled={verifyingId === payment.id}
                >
                  <Text style={styles.goldButtonText}>
                    {verifyingId === payment.id
                      ? "Verifying..."
                      : "Verify payment"}
                  </Text>
                </Pressable>
              </View>
            ))}

          <Text style={styles.sectionTitle}>Reservations</Text>

          {loadingReservations && (
            <View style={styles.card}>
              <ActivityIndicator color="#B69267" />
              <Text style={styles.cardText}>Loading reservations...</Text>
            </View>
          )}

          {!loadingReservations && reservations.length === 0 && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>No reservations yet.</Text>
              <Text style={styles.cardText}>
                When a user requests access, the reservation will appear here.
              </Text>
            </View>
          )}

          {!loadingReservations &&
            reservations.map((reservation) => {
              const car = reservation.cars?.[0];
              const location = reservation.parking_locations?.[0];

              return (
                <View key={reservation.id} style={styles.card}>
                  <Text style={styles.cardLabel}>Residence</Text>
                  <Text style={styles.cardTitle}>
                    {location?.name || "Pali Vintage"}
                  </Text>

                  <Text style={styles.cardText}>
                    Date: {reservation.reservation_date}
                  </Text>

                  <Text style={styles.statusText}>
                    {statusLabel(reservation.status)}
                  </Text>

                  {car && (
                    <Text style={styles.cardText}>
                      Car: {car.car_name} • {car.plate_number}
                    </Text>
                  )}

                  {reservation.otp && (
                    <>
                      <Text style={styles.cardLabel}>OTP</Text>
                      <Text style={styles.otpText}>{reservation.otp}</Text>
                    </>
                  )}

                  {reservation.arrived_at && (
                    <Text style={styles.smallText}>
                      Arrived: {reservation.arrived_at}
                    </Text>
                  )}

                  {reservation.exited_at && (
                    <Text style={styles.smallText}>
                      Exited: {reservation.exited_at}
                    </Text>
                  )}

                  {reservation.status === "pending" && (
                    <View style={styles.rowButtons}>
                      <Pressable
                        style={styles.goldButtonHalf}
                        onPress={() => approveReservation(reservation)}
                        disabled={workingReservationId === reservation.id}
                      >
                        <Text style={styles.goldButtonText}>Approve</Text>
                      </Pressable>

                      <Pressable
                        style={styles.redButtonHalf}
                        onPress={() => rejectReservation(reservation)}
                        disabled={workingReservationId === reservation.id}
                      >
                        <Text style={styles.redButtonText}>Reject</Text>
                      </Pressable>
                    </View>
                  )}

                  {reservation.status === "approved" && (
                    <Pressable
                      style={styles.goldButton}
                      onPress={() => markArrived(reservation)}
                      disabled={workingReservationId === reservation.id}
                    >
                      <Text style={styles.goldButtonText}>Mark arrived</Text>
                    </Pressable>
                  )}

                  {reservation.status === "arrived" && (
                    <Pressable
                      style={styles.goldButton}
                      onPress={() => markExited(reservation)}
                      disabled={workingReservationId === reservation.id}
                    >
                      <Text style={styles.goldButtonText}>Mark exited</Text>
                    </Pressable>
                  )}
                </View>
              );
            })}

          <View style={{ height: 70 }} />
        </ScrollView>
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
    paddingBottom: 50,
  },
  centerScreen: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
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
  loadingText: {
    color: "#ECE3D8",
    fontSize: 22,
    fontFamily: headingFont,
    fontWeight: "600",
    marginTop: 18,
    textAlign: "center",
  },
  backButton: {
    backgroundColor: "rgba(20,20,21,0.9)",
    borderWidth: 1,
    borderColor: "#2A221D",
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 12,
  },
  backButtonText: {
    color: "#ECE3D8",
    fontWeight: "800",
  },
  refreshButton: {
    backgroundColor: "rgba(20,20,21,0.9)",
    borderWidth: 1,
    borderColor: "#2A221D",
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 20,
  },
  refreshButtonText: {
    color: "#ECE3D8",
    fontWeight: "800",
  },
  sectionTitle: {
    color: "#ECE3D8",
    fontSize: 27,
    fontFamily: headingFont,
    fontWeight: "600",
    marginBottom: 12,
    marginTop: 12,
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
    marginTop: 10,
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
    marginTop: 4,
  },
  smallText: {
    color: "#71665E",
    fontSize: 11,
    marginTop: 10,
  },
  statusText: {
    color: "#B69267",
    fontWeight: "800",
    marginTop: 10,
    marginBottom: 8,
  },
  otpText: {
    color: "#ECE3D8",
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: 4,
    marginTop: 4,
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
  rowButtons: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  goldButtonHalf: {
    flex: 1,
    backgroundColor: "#B69267",
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: "center",
  },
  redButtonHalf: {
    flex: 1,
    backgroundColor: "rgba(80, 28, 28, 0.5)",
    borderWidth: 1,
    borderColor: "rgba(190, 90, 90, 0.45)",
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: "center",
  },
  redButtonText: {
    color: "#F0C8C8",
    fontWeight: "800",
    fontSize: 15,
  },
});