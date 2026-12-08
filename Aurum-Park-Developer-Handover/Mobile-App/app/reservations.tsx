import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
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
import { supabase } from "../lib/supabase";

const headingFont = Platform.OS === "ios" ? "Didot" : undefined;

type JoinedItem<T> = T | T[] | null;

type Reservation = {
  id: string;
  reservation_date: string;
  end_date: string | null;
  status: string;
  otp: string | null;
  exit_otp: string | null;
  approved_at: string | null;
  arrived_at: string | null;
  exited_at: string | null;
  created_at: string;
  cars: JoinedItem<{
    car_name: string;
    plate_number: string;
  }>;
  parking_locations: JoinedItem<{
    name: string;
    address: string;
  }>;
  parking_slots: JoinedItem<{
    slot_code: string | null;
    slot_name: string | null;
    status: string | null;
  }>;
};

export default function ReservationsScreen() {
  const [loading, setLoading] = useState(true);
  const [reservations, setReservations] = useState<Reservation[]>([]);

  const firstItem = <T,>(value: JoinedItem<T>) => {
    if (!value) return null;
    if (Array.isArray(value)) return value[0] || null;
    return value;
  };

  const parseDateOnly = (value: string) => {
    return new Date(`${value}T00:00:00`);
  };

  const formatDateOnly = (value: string | null) => {
    if (!value) return "Not recorded";

    return parseDateOnly(value).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatDateTime = (value: string | null) => {
    if (!value) return "Not recorded";

    return new Date(value).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getInclusiveDayCount = (startDate: string, endDate: string | null) => {
    const effectiveEndDate = endDate || startDate;

    const start = parseDateOnly(startDate).getTime();
    const end = parseDateOnly(effectiveEndDate).getTime();

    if (end < start) return 1;

    return Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
  };

  const reservationRangeText = (reservation: Reservation) => {
    const start = reservation.reservation_date;
    const end = reservation.end_date || reservation.reservation_date;

    if (start === end) {
      return formatDateOnly(start);
    }

    return `${formatDateOnly(start)} – ${formatDateOnly(end)}`;
  };

  const exitByText = (reservation: Reservation) => {
    const end = reservation.end_date || reservation.reservation_date;
    const exitDate = parseDateOnly(end);
    exitDate.setDate(exitDate.getDate() + 1);

    return formatDateOnly(
      `${exitDate.getFullYear()}-${String(exitDate.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(exitDate.getDate()).padStart(2, "0")}`
    );
  };

  const statusLabel = (status: string) => {
    if (status === "approved") return "Approved";
    if (status === "arrived") return "Arrived / spot reserved";
    if (status === "completed") return "Completed";
    if (status === "pending") return "Pending";
    if (status === "rejected") return "Rejected";

    return status;
  };

  const statusDescription = (reservation: Reservation) => {
    if (reservation.status === "approved") {
      return "Show your entry OTP to security when you arrive.";
    }

    if (reservation.status === "arrived") {
      return `Your spot is reserved for the full access period. Show the leaving OTP only when you are permanently done parking. You should be out by ${exitByText(
        reservation
      )}.`;
    }

    if (reservation.status === "completed") {
      return "Your final checkout is complete and your parking log has been created.";
    }

    if (reservation.status === "pending") {
      return "Waiting for admin approval.";
    }

    if (reservation.status === "rejected") {
      return "This reservation was not approved.";
    }

    return "";
  };

  const loadReservations = async () => {
    setLoading(true);

    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError) {
      Alert.alert("User error", userError.message);
      setLoading(false);
      return;
    }

    const userId = userData.user?.id;

    if (!userId) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("reservations")
      .select(`
        id,
        reservation_date,
        end_date,
        status,
        otp,
        exit_otp,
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
        ),
        parking_slots (
          slot_code,
          slot_name,
          status
        )
      `)
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      Alert.alert("Reservations error", error.message);
      setReservations([]);
      setLoading(false);
      return;
    }

    setReservations((data as Reservation[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    loadReservations();
  }, []);

  return (
    <AuthGate>
      <ObsidianBackground>
        <ScrollView
          style={styles.screen}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.kicker}>ACCESS PASSES</Text>

          <Text style={styles.title}>Your reservations.</Text>

          <Text style={styles.subtitle}>
            Entry OTP appears before arrival. Leaving OTP appears only after your
            arrival has been verified.
          </Text>

          <Pressable
            style={styles.goldButton}
            onPress={() => router.push("/reserve" as any)}
          >
            <Text style={styles.goldButtonText}>Request new reservation</Text>
          </Pressable>

          <Pressable style={styles.darkButton} onPress={loadReservations}>
            <Text style={styles.darkButtonText}>
              {loading ? "Refreshing..." : "Refresh reservations"}
            </Text>
          </Pressable>

          {loading && (
            <View style={styles.card}>
              <Text style={styles.cardText}>Loading reservations...</Text>
            </View>
          )}

          {!loading && reservations.length === 0 && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>No reservations yet.</Text>
              <Text style={styles.cardText}>
                Reserve Pali Vintage access once your membership is active.
              </Text>
            </View>
          )}

          {!loading &&
            reservations.map((reservation) => {
              const car = firstItem(reservation.cars);
              const location = firstItem(reservation.parking_locations);
              const slot = firstItem(reservation.parking_slots);

              const slotCode =
                slot?.slot_code || slot?.slot_name || "Spot not assigned";

              const showEntryOtp = reservation.status === "approved";
              const showLeavingOtp = reservation.status === "arrived";

              const dayCount = getInclusiveDayCount(
                reservation.reservation_date,
                reservation.end_date
              );

              return (
                <View key={reservation.id} style={styles.card}>
                  <Text style={styles.cardLabel}>
                    {statusLabel(reservation.status)}
                  </Text>

                  <Text style={styles.cardTitle}>
                    {location?.name || "Pali Vintage"}
                  </Text>

                  <Text style={styles.cardText}>
                    {location?.address || "20th Road, Bandra West, Mumbai"}
                  </Text>

                  <View style={styles.pillRow}>
                    <View style={styles.pill}>
                      <Text style={styles.pillText}>
                        {dayCount} day{dayCount === 1 ? "" : "s"}
                      </Text>
                    </View>

                    <View style={styles.goldPill}>
                      <Text style={styles.goldPillText}>Spot: {slotCode}</Text>
                    </View>
                  </View>

                  <View style={styles.divider} />

                  <Text style={styles.cardText}>
                    Access: {reservationRangeText(reservation)}
                  </Text>

                  <Text style={styles.cardText}>
                    Exit by: {exitByText(reservation)}
                  </Text>

                  <Text style={styles.cardText}>
                    Car:{" "}
                    {car
                      ? `${car.car_name} • ${car.plate_number}`
                      : "Not recorded"}
                  </Text>

                  <Text style={styles.cardText}>
                    Requested: {formatDateTime(reservation.created_at)}
                  </Text>

                  {reservation.approved_at && (
                    <Text style={styles.cardText}>
                      Approved: {formatDateTime(reservation.approved_at)}
                    </Text>
                  )}

                  {reservation.arrived_at && (
                    <Text style={styles.cardText}>
                      Arrived: {formatDateTime(reservation.arrived_at)}
                    </Text>
                  )}

                  {reservation.exited_at && (
                    <Text style={styles.cardText}>
                      Final checkout: {formatDateTime(reservation.exited_at)}
                    </Text>
                  )}

                  <View style={styles.divider} />

                  <Text style={styles.helperText}>
                    {statusDescription(reservation)}
                  </Text>

                  {showEntryOtp && reservation.otp && (
                    <View style={styles.otpBox}>
                      <Text style={styles.otpLabel}>ENTRY OTP</Text>
                      <Text style={styles.otp}>{reservation.otp}</Text>
                      <Text style={styles.otpHint}>
                        Show this to security when you first arrive.
                      </Text>
                    </View>
                  )}

                  {showLeavingOtp && reservation.exit_otp && (
                    <View style={styles.exitOtpBox}>
                      <Text style={styles.otpLabel}>LEAVING OTP</Text>
                      <Text style={styles.otp}>{reservation.exit_otp}</Text>
                      <Text style={styles.otpHint}>
                        Show this only when you are permanently leaving for the
                        day.
                      </Text>
                    </View>
                  )}

                  {reservation.status === "completed" && (
                    <View style={styles.completedBox}>
                      <Text style={styles.completedText}>
                        This parking visit has been completed. Your final log is
                        available in the Lounge.
                      </Text>
                    </View>
                  )}
                </View>
              );
            })}

          <View style={{ height: 110 }} />
        </ScrollView>

        <BottomNav active="reservations" />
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
    fontSize: 37,
    fontFamily: headingFont,
    fontWeight: "600",
    marginBottom: 12,
  },
  subtitle: {
    color: "#B7A79B",
    lineHeight: 22,
    marginBottom: 18,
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
    color: "#B69267",
    fontSize: 12,
    letterSpacing: 1.6,
    textTransform: "uppercase",
    fontWeight: "800",
    marginBottom: 8,
  },
  cardTitle: {
    color: "#ECE3D8",
    fontSize: 25,
    fontFamily: headingFont,
    fontWeight: "600",
    marginBottom: 8,
  },
  cardText: {
    color: "#B7A79B",
    lineHeight: 22,
    marginTop: 3,
  },
  helperText: {
    color: "#D1C3B6",
    lineHeight: 22,
    fontWeight: "700",
    marginBottom: 12,
  },
  divider: {
    height: 1,
    backgroundColor: "#241E1A",
    marginVertical: 15,
  },
  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
  },
  pill: {
    borderWidth: 1,
    borderColor: "#2A221D",
    backgroundColor: "rgba(20,20,21,0.8)",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  pillText: {
    color: "#B7A79B",
    fontSize: 12,
    fontWeight: "800",
  },
  goldPill: {
    borderWidth: 1,
    borderColor: "#B69267",
    backgroundColor: "rgba(37,29,22,0.72)",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  goldPillText: {
    color: "#D2B184",
    fontSize: 12,
    fontWeight: "900",
  },
  otpBox: {
    backgroundColor: "rgba(37,29,22,0.72)",
    borderWidth: 1,
    borderColor: "#B69267",
    borderRadius: 24,
    padding: 18,
    marginTop: 12,
  },
  exitOtpBox: {
    backgroundColor: "rgba(14,20,16,0.88)",
    borderWidth: 1,
    borderColor: "#A9D6B1",
    borderRadius: 24,
    padding: 18,
    marginTop: 12,
  },
  otpLabel: {
    color: "#8F8176",
    fontSize: 12,
    letterSpacing: 1.6,
    fontWeight: "900",
    marginBottom: 8,
  },
  otp: {
    color: "#ECE3D8",
    fontSize: 34,
    letterSpacing: 6,
    fontWeight: "900",
  },
  otpHint: {
    color: "#B7A79B",
    lineHeight: 20,
    marginTop: 8,
  },
  completedBox: {
    backgroundColor: "rgba(20,20,21,0.8)",
    borderWidth: 1,
    borderColor: "#2A221D",
    borderRadius: 20,
    padding: 14,
    marginTop: 12,
  },
  completedText: {
    color: "#B7A79B",
    lineHeight: 20,
    fontWeight: "700",
  },
  goldButton: {
    backgroundColor: "#B69267",
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: "center",
    marginBottom: 12,
  },
  goldButtonText: {
    color: "#080808",
    fontWeight: "900",
    fontSize: 15,
  },
  darkButton: {
    backgroundColor: "rgba(11,11,12,0.84)",
    borderWidth: 1,
    borderColor: "#201B18",
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: "center",
    marginBottom: 20,
  },
  darkButtonText: {
    color: "#ECE3D8",
    fontWeight: "800",
    fontSize: 15,
  },
});