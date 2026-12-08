import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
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

type Notification = {
  id: string;
  title: string;
  body: string;
  read: boolean;
  created_at: string;
};

type ParkingLog = {
  id: string;
  entry_time: string | null;
  exit_time: string | null;
  created_at: string;
  cars?:
    | {
        car_name: string;
        plate_number: string;
      }
    | {
        car_name: string;
        plate_number: string;
      }[]
    | null;
  parking_locations?:
    | {
        name: string;
        address: string;
      }
    | {
        name: string;
        address: string;
      }[]
    | null;
  reservations?:
    | {
        reservation_date: string;
      }
    | {
        reservation_date: string;
      }[]
    | null;
};

export default function LoungeScreen() {
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [parkingLogs, setParkingLogs] = useState<ParkingLog[]>([]);

  const firstItem = <T,>(value: T | T[] | null | undefined): T | null => {
    if (!value) return null;
    if (Array.isArray(value)) return value[0] || null;
    return value;
  };

  const formatDateTime = (value: string | null) => {
    if (!value) return "Not recorded";

    const date = new Date(value);

    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const loadLounge = async () => {
    setLoading(true);

    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError) {
      setLoading(false);
      return;
    }

    const userId = userData.user?.id;

    if (!userId) {
      setLoading(false);
      return;
    }

    const { data: notificationData, error: notificationError } = await supabase
      .from("notifications")
      .select("id, title, body, read, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(30);

    if (!notificationError) {
      setNotifications(notificationData || []);
    }

    const { data: logData, error: logError } = await supabase
      .from("parking_logs")
      .select(
        `
        id,
        entry_time,
        exit_time,
        created_at,
        cars (
          car_name,
          plate_number
        ),
        parking_locations (
          name,
          address
        ),
        reservations (
          reservation_date
        )
      `
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(10);

    if (!logError) {
      setParkingLogs((logData as ParkingLog[]) || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadLounge();
  }, []);

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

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

            <Text style={styles.kicker}>LOUNGE</Text>

            <Text style={styles.title}>Notification lounge.</Text>

            <Text style={styles.subtitle}>
              View reservation approvals, rejections, arrival updates, exit
              confirmations, and completed parking visits.
            </Text>

            <View style={styles.summaryCard}>
              <Text style={styles.cardLabel}>Unread</Text>
              <Text style={styles.summaryNumber}>{unreadCount}</Text>
              <Text style={styles.cardText}>
                {unreadCount === 1
                  ? "new update waiting"
                  : "new updates waiting"}
              </Text>
            </View>

            <Pressable style={styles.refreshButton} onPress={loadLounge}>
              <Text style={styles.refreshButtonText}>Refresh lounge</Text>
            </Pressable>

            <Text style={styles.sectionTitle}>Notifications</Text>

            {loading && (
              <View style={styles.card}>
                <ActivityIndicator color="#B69267" />
                <Text style={styles.cardText}>Loading notifications...</Text>
              </View>
            )}

            {!loading && notifications.length === 0 && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>No notifications yet.</Text>
                <Text style={styles.cardText}>
                  Reservation approvals, rejections, arrivals, and exits will
                  appear here.
                </Text>
              </View>
            )}

            {!loading &&
              notifications.map((notification) => (
                <View
                  key={notification.id}
                  style={[
                    styles.notificationCard,
                    !notification.read && styles.unreadCard,
                  ]}
                >
                  <View style={styles.notificationHeader}>
                    <Text style={styles.cardLabel}>
                      {notification.read ? "Update" : "New update"}
                    </Text>

                    {!notification.read && <View style={styles.unreadDot} />}
                  </View>

                  <Text style={styles.cardTitle}>{notification.title}</Text>

                  <Text style={styles.cardText}>{notification.body}</Text>

                  <Text style={styles.smallText}>
                    {formatDateTime(notification.created_at)}
                  </Text>
                </View>
              ))}

            <Text style={styles.sectionTitle}>Recent parking logs</Text>

            {loading && (
              <View style={styles.card}>
                <Text style={styles.cardText}>Loading parking logs...</Text>
              </View>
            )}

            {!loading && parkingLogs.length === 0 && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>No completed visits yet.</Text>
                <Text style={styles.cardText}>
                  A completed visit appears here after admin marks arrived and
                  exited.
                </Text>
              </View>
            )}

            {!loading &&
              parkingLogs.map((log) => {
                const car = firstItem(log.cars);
                const location = firstItem(log.parking_locations);
                const reservation = firstItem(log.reservations);

                return (
                  <View key={log.id} style={styles.logCard}>
                    <Text style={styles.cardLabel}>Completed visit</Text>

                    <Text style={styles.cardTitle}>
                      {location?.name || "Pali Vintage"}
                    </Text>

                    <Text style={styles.cardText}>
                      {location?.address || "20th Road, Bandra West, Mumbai"}
                    </Text>

                    <View style={styles.divider} />

                    <Text style={styles.cardLabel}>Reservation date</Text>
                    <Text style={styles.cardText}>
                      {reservation?.reservation_date || "Not recorded"}
                    </Text>

                    <Text style={styles.cardLabel}>Car</Text>
                    <Text style={styles.cardText}>
                      {car
                        ? `${car.car_name} • ${car.plate_number}`
                        : "Not recorded"}
                    </Text>

                    <Text style={styles.cardLabel}>Entry</Text>
                    <Text style={styles.cardText}>
                      {formatDateTime(log.entry_time)}
                    </Text>

                    <Text style={styles.cardLabel}>Exit</Text>
                    <Text style={styles.cardText}>
                      {formatDateTime(log.exit_time)}
                    </Text>
                  </View>
                );
              })}

            <View style={{ height: 120 }} />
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
    paddingTop: 62,
    paddingBottom: 40,
  },
  homeButton: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(20,20,21,0.9)",
    borderWidth: 1,
    borderColor: "#2A221D",
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: 18,
  },
  homeButtonText: {
    color: "#ECE3D8",
    fontWeight: "800",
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
  sectionTitle: {
    color: "#ECE3D8",
    fontSize: 27,
    fontFamily: headingFont,
    fontWeight: "600",
    marginBottom: 12,
    marginTop: 8,
  },
  summaryCard: {
    backgroundColor: "rgba(37,29,22,0.72)",
    borderWidth: 1,
    borderColor: "#B69267",
    borderRadius: 28,
    padding: 20,
    marginBottom: 14,
  },
  summaryNumber: {
    color: "#ECE3D8",
    fontSize: 48,
    fontWeight: "900",
    marginBottom: 4,
  },
  card: {
    backgroundColor: "rgba(11,11,12,0.84)",
    borderWidth: 1,
    borderColor: "#201B18",
    borderRadius: 26,
    padding: 18,
    marginBottom: 16,
  },
  notificationCard: {
    backgroundColor: "rgba(11,11,12,0.84)",
    borderWidth: 1,
    borderColor: "#201B18",
    borderRadius: 26,
    padding: 18,
    marginBottom: 16,
  },
  unreadCard: {
    borderColor: "#B69267",
    backgroundColor: "rgba(37,29,22,0.58)",
  },
  logCard: {
    backgroundColor: "rgba(15,15,16,0.9)",
    borderWidth: 1,
    borderColor: "#2A221D",
    borderRadius: 26,
    padding: 18,
    marginBottom: 16,
  },
  notificationHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#B69267",
  },
  cardLabel: {
    color: "#8F8176",
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 7,
    marginTop: 8,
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
  smallText: {
    color: "#71665E",
    fontSize: 11,
    marginTop: 12,
  },
  divider: {
    height: 1,
    backgroundColor: "#241E1A",
    marginVertical: 14,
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
});