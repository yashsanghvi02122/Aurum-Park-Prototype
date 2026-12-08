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

const timeOptions = [
  "06:00",
  "07:00",
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
  "22:00",
  "23:00",
  "00:00",
  "01:00",
  "02:00",
];

type Car = {
  id: string;
  car_name: string;
  plate_number: string;
  car_type: string | null;
  is_ev: boolean;
};

type Membership = {
  plan_name: string;
  expiry_date: string | null;
  status: string;
};

type ContactProfile = {
  phone_number: string | null;
  secondary_contact_name: string | null;
  secondary_contact_phone: string | null;
};

type ActiveSlot = {
  id: string;
};

type ReservationRow = {
  reservation_date: string;
  end_date: string | null;
  status: string;
  slot_id: string | null;
};

type DateOption = {
  date: string;
  dayLabel: string;
  monthDay: string;
  availableSpaces: number;
};

type AutoReservationResult = {
  reservation_id: string;
  reservation_start_date: string;
  reservation_end_date: string;
  otp: string;
  exit_otp: string;
  reservation_status: string;
  available_spaces: number;
  assigned_slot_id: string;
  assigned_slot_code: string;
};

type DatePickMode = "start" | "end";

export default function ReserveScreen() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [userId, setUserId] = useState<string | null>(null);
  const [slotCount, setSlotCount] = useState(0);

  const [membership, setMembership] = useState<Membership | null>(null);
  const [contactProfile, setContactProfile] = useState<ContactProfile | null>(
    null
  );
  const [cars, setCars] = useState<Car[]>([]);
  const [selectedCarId, setSelectedCarId] = useState<string | null>(null);

  const [activeSlots, setActiveSlots] = useState<ActiveSlot[]>([]);
  const [existingReservations, setExistingReservations] = useState<
    ReservationRow[]
  >([]);

  const [dateOptions, setDateOptions] = useState<DateOption[]>([]);
  const [selectedStartDate, setSelectedStartDate] = useState<string | null>(
    null
  );
  const [selectedEndDate, setSelectedEndDate] = useState<string | null>(null);
  const [datePickMode, setDatePickMode] = useState<DatePickMode>("start");

  const [selectedArrivalTime, setSelectedArrivalTime] = useState("10:00");
  const [selectedLeavingTime, setSelectedLeavingTime] = useState("20:00");

  const formatLocalDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const parseLocalDate = (dateString: string) => {
    return new Date(`${dateString}T00:00:00`);
  };

  const formatTimeLabel = (value: string) => {
    const [hourText, minuteText] = value.split(":");
    const hour = Number(hourText);
    const suffix = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 === 0 ? 12 : hour % 12;

    return `${displayHour}:${minuteText} ${suffix}`;
  };

  const todayDate = formatLocalDate(new Date());

  const isPremiumPlan = (planName?: string | null) => {
    const name = (planName || "").toLowerCase();

    return (
      name.includes("priv") ||
      name.includes("premium") ||
      name.includes("elite") ||
      name.includes("platinum")
    );
  };

  const getLastVisibleDate = (membershipForRange: Membership | null) => {
    const now = new Date();

    const endOfCurrentMonth = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0
    );

    if (isPremiumPlan(membershipForRange?.plan_name)) {
      return new Date(now.getFullYear(), now.getMonth() + 1, 14);
    }

    return endOfCurrentMonth;
  };

  const rangesOverlap = (
    firstStart: string,
    firstEnd: string,
    secondStart: string,
    secondEnd: string
  ) => {
    return firstStart <= secondEnd && firstEnd >= secondStart;
  };

  const getAvailableSpacesForRange = (
    startDate: string,
    endDate: string,
    slots: ActiveSlot[],
    reservations: ReservationRow[]
  ) => {
    const takenSlotIds = new Set<string>();
    let unknownSlotReservations = 0;

    reservations.forEach((reservation) => {
      const reservationStart = reservation.reservation_date;
      const reservationEnd =
        reservation.end_date || reservation.reservation_date;

      if (rangesOverlap(reservationStart, reservationEnd, startDate, endDate)) {
        if (reservation.slot_id) {
          takenSlotIds.add(reservation.slot_id);
        } else {
          unknownSlotReservations += 1;
        }
      }
    });

    return Math.max(
      slots.length - takenSlotIds.size - unknownSlotReservations,
      0
    );
  };

  const getInclusiveDayCount = (
    startDate: string | null,
    endDate: string | null
  ) => {
    if (!startDate || !endDate) return 0;

    const start = parseLocalDate(startDate).getTime();
    const end = parseLocalDate(endDate).getTime();

    if (end < start) return 0;

    return Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
  };

  const makeDateOptions = (
    slots: ActiveSlot[],
    reservations: ReservationRow[],
    lastVisibleDate: Date
  ) => {
    const options: DateOption[] = [];

    const currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    const endDate = new Date(lastVisibleDate);
    endDate.setHours(0, 0, 0, 0);

    while (currentDate <= endDate) {
      const isoDate = formatLocalDate(currentDate);

      const availableSpaces = getAvailableSpacesForRange(
        isoDate,
        isoDate,
        slots,
        reservations
      );

      options.push({
        date: isoDate,
        dayLabel:
          isoDate === todayDate
            ? "Today"
            : currentDate.toLocaleDateString("en-US", { weekday: "short" }),
        monthDay: currentDate.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        availableSpaces,
      });

      currentDate.setDate(currentDate.getDate() + 1);
    }

    return options;
  };

  const loadReservationData = async () => {
    setLoading(true);

    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError) {
      Alert.alert("User error", userError.message);
      setLoading(false);
      return;
    }

    const currentUserId = userData.user?.id || null;
    setUserId(currentUserId);

    if (!currentUserId) {
      setLoading(false);
      return;
    }

    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("phone_number, secondary_contact_name, secondary_contact_phone")
      .eq("id", currentUserId)
      .maybeSingle();

    if (profileError) {
      Alert.alert("Contact error", profileError.message);
    } else {
      setContactProfile((profileData as ContactProfile | null) || null);
    }

    const { data: locationData, error: locationError } = await supabase
      .from("parking_locations")
      .select("id")
      .eq("name", "Pali Vintage")
      .limit(1)
      .maybeSingle();

    if (locationError) {
      Alert.alert("Location error", locationError.message);
      setLoading(false);
      return;
    }

    const currentLocationId = locationData?.id || null;

    if (!currentLocationId) {
      Alert.alert("Location missing", "Pali Vintage was not found in Supabase.");
      setLoading(false);
      return;
    }

    const { data: membershipData, error: membershipError } = await supabase
      .from("memberships")
      .select("plan_name, expiry_date, status")
      .eq("user_id", currentUserId)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (membershipError) {
      Alert.alert("Membership error", membershipError.message);
    } else {
      setMembership(membershipData);
    }

    const lastVisibleDate = getLastVisibleDate(membershipData);
    const lastIsoDate = formatLocalDate(lastVisibleDate);

    const { data: slotData, error: slotError } = await supabase
      .from("parking_slots")
      .select("id")
      .eq("location_id", currentLocationId)
      .eq("is_active", true)
      .neq("status", "maintenance");

    if (slotError) {
      Alert.alert("Slots error", slotError.message);
    }

    const slots = (slotData as ActiveSlot[]) || [];
    setActiveSlots(slots);
    setSlotCount(slots.length);

    const { data: reservationData, error: reservationError } = await supabase
      .from("reservations")
      .select("reservation_date, end_date, status, slot_id")
      .eq("location_id", currentLocationId)
      .in("status", ["pending", "approved", "arrived"])
      .lte("reservation_date", lastIsoDate)
      .gte("end_date", todayDate);

    if (reservationError) {
      Alert.alert("Availability error", reservationError.message);
    }

    const reservations = (reservationData as ReservationRow[]) || [];
    setExistingReservations(reservations);

    const options = makeDateOptions(slots, reservations, lastVisibleDate);
    setDateOptions(options);

    const firstAvailable = options.find((option) => option.availableSpaces > 0);
    setSelectedStartDate(firstAvailable?.date || null);
    setSelectedEndDate(firstAvailable?.date || null);

    const { data: carData, error: carError } = await supabase
      .from("cars")
      .select("id, car_name, plate_number, car_type, is_ev")
      .eq("user_id", currentUserId)
      .order("created_at", { ascending: false });

    if (carError) {
      Alert.alert("Cars error", carError.message);
    } else {
      setCars(carData || []);

      if (carData && carData.length > 0) {
        setSelectedCarId(carData[0].id);
      }
    }

    setLoading(false);
  };

  useEffect(() => {
    loadReservationData();
  }, []);

  const membershipIsValid = () => {
    if (!membership) return false;
    if (membership.status !== "active") return false;
    if (!membership.expiry_date) return true;

    return membership.expiry_date >= todayDate;
  };

  const contactDetailsComplete =
    !!contactProfile?.phone_number?.trim() &&
    !!contactProfile?.secondary_contact_name?.trim() &&
    !!contactProfile?.secondary_contact_phone?.trim();

  const selectedRangeSpaces =
    selectedStartDate && selectedEndDate
      ? getAvailableSpacesForRange(
          selectedStartDate,
          selectedEndDate,
          activeSlots,
          existingReservations
        )
      : 0;

  const selectedDayCount = getInclusiveDayCount(
    selectedStartDate,
    selectedEndDate
  );

  const selectedStartOption = dateOptions.find(
    (option) => option.date === selectedStartDate
  );

  const selectedEndOption = dateOptions.find(
    (option) => option.date === selectedEndDate
  );

  const handleDatePress = (option: DateOption) => {
    if (datePickMode === "start") {
      if (option.availableSpaces <= 0) {
        Alert.alert("Date unavailable", "This date has no available spaces.");
        return;
      }

      setSelectedStartDate(option.date);

      if (!selectedEndDate || selectedEndDate < option.date) {
        setSelectedEndDate(option.date);
      }

      setDatePickMode("end");
      return;
    }

    if (!selectedStartDate) {
      setSelectedStartDate(option.date);
      setSelectedEndDate(option.date);
      return;
    }

    if (option.date < selectedStartDate) {
      Alert.alert(
        "Invalid end date",
        "The end date cannot be before the start date."
      );
      return;
    }

    const rangeSpaces = getAvailableSpacesForRange(
      selectedStartDate,
      option.date,
      activeSlots,
      existingReservations
    );

    if (rangeSpaces <= 0) {
      Alert.alert(
        "Range unavailable",
        "No single spot is available for this entire date range."
      );
      return;
    }

    setSelectedEndDate(option.date);
  };

  const requestReservation = async () => {
    if (!userId) {
      Alert.alert("Not signed in", "Please log in again.");
      return;
    }

    if (!membershipIsValid()) {
      Alert.alert(
        "Membership required",
        "You need an active Aurum Park membership before making a reservation."
      );
      router.push("/membership" as any);
      return;
    }

    if (!contactDetailsComplete) {
      Alert.alert(
        "Contact details required",
        "Add your primary phone number and secondary contact in Account before making a reservation."
      );
      router.push("/account" as any);
      return;
    }

    if (!selectedCarId) {
      Alert.alert(
        "Car required",
        "Add a car in Account before making a reservation."
      );
      router.push("/account" as any);
      return;
    }

    if (!selectedStartDate || !selectedEndDate) {
      Alert.alert("Dates required", "Select a start date and an end date.");
      return;
    }

    if (selectedEndDate < selectedStartDate) {
      Alert.alert("Invalid range", "End date cannot be before start date.");
      return;
    }

    if (selectedRangeSpaces <= 0) {
      Alert.alert(
        "Range unavailable",
        "No single spot is available for this entire date range."
      );
      return;
    }

    if (!selectedArrivalTime || !selectedLeavingTime) {
      Alert.alert(
        "Expected times required",
        "Choose your expected arrival time and expected leaving time."
      );
      return;
    }

    setSubmitting(true);

    try {
      const { data, error } = await supabase.rpc(
        "create_auto_approved_reservation",
        {
          p_car_id: selectedCarId,
          p_reservation_date: selectedStartDate,
          p_end_date: selectedEndDate,
          p_location_name: "Pali Vintage",
        }
      );

      if (error) throw error;

      const result = ((data || []) as AutoReservationResult[])[0];

      if (result?.reservation_id) {
        const { error: detailError } = await supabase
          .from("reservations")
          .update({
            expected_arrival_time: selectedArrivalTime,
            expected_leaving_time: selectedLeavingTime,
            contact_phone_snapshot:
              contactProfile?.phone_number?.trim() || null,
            secondary_contact_name_snapshot:
              contactProfile?.secondary_contact_name?.trim() || null,
            secondary_contact_phone_snapshot:
              contactProfile?.secondary_contact_phone?.trim() || null,
          })
          .eq("id", result.reservation_id)
          .eq("user_id", userId);

        if (detailError) throw detailError;
      }

      Alert.alert(
        "Reservation approved",
        result?.otp
          ? `Spot ${result.assigned_slot_code} assigned.\nAccess: ${selectedStartDate} to ${selectedEndDate}\nExpected arrival: ${formatTimeLabel(selectedArrivalTime)}\nExpected leaving: ${formatTimeLabel(selectedLeavingTime)}\nEntry OTP: ${result.otp}`
          : "Your reservation is approved and your entry OTP has been generated."
      );

      router.push("/reservations" as any);
    } catch (error: any) {
      Alert.alert(
        "Reservation error",
        error.message || "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthGate>
      <ObsidianBackground>
        <ScrollView
          style={styles.screen}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.kicker}>RESERVATION</Text>

          <Text style={styles.title}>Reserve Pali Vintage access.</Text>

          <Text style={styles.subtitle}>
            Select a start and end date. A single Pali Vintage spot will be
            assigned for the full date range.
          </Text>

          <View style={styles.card}>
            <Text style={styles.cardLabel}>Membership status</Text>

            {loading ? (
              <Text style={styles.cardText}>Checking membership...</Text>
            ) : membershipIsValid() ? (
              <>
                <Text style={styles.cardTitle}>{membership?.plan_name}</Text>
                <Text style={styles.successText}>
                  Active until {membership?.expiry_date || "No expiry date"}
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.cardTitle}>No active membership.</Text>
                <Text style={styles.warningText}>
                  Join Aurum Park before requesting access.
                </Text>

                <Pressable
                  style={styles.goldButton}
                  onPress={() => router.push("/membership" as any)}
                >
                  <Text style={styles.goldButtonText}>Join membership</Text>
                </Pressable>
              </>
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardLabel}>Residence</Text>
            <Text style={styles.cardTitle}>Pali Vintage</Text>
            <Text style={styles.cardText}>20th Road, Bandra West, Mumbai</Text>
            <Text style={styles.cardMeta}>
              {loading
                ? "Checking spaces..."
                : `${slotCount} parking spaces connected`}
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardLabel}>Required contact details</Text>

            {loading ? (
              <Text style={styles.cardText}>Checking contact details...</Text>
            ) : contactDetailsComplete ? (
              <>
                <Text style={styles.cardTitle}>Contact ready</Text>
                <Text style={styles.successText}>
                  Primary: {contactProfile?.phone_number}
                </Text>
                <Text style={styles.cardText}>
                  Secondary: {contactProfile?.secondary_contact_name} •{" "}
                  {contactProfile?.secondary_contact_phone}
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.cardTitle}>Contact details needed.</Text>
                <Text style={styles.warningText}>
                  Add your primary phone number and secondary contact in Account
                  before booking.
                </Text>

                <Pressable
                  style={styles.goldButton}
                  onPress={() => router.push("/account" as any)}
                >
                  <Text style={styles.goldButtonText}>Complete in Account</Text>
                </Pressable>
              </>
            )}
          </View>

          <Text style={styles.sectionTitle}>Select access dates</Text>

          <View style={styles.modeRow}>
            <Pressable
              style={[
                styles.modeButton,
                datePickMode === "start" && styles.activeModeButton,
              ]}
              onPress={() => setDatePickMode("start")}
            >
              <Text
                style={[
                  styles.modeButtonText,
                  datePickMode === "start" && styles.activeModeButtonText,
                ]}
              >
                Start date
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.modeButton,
                datePickMode === "end" && styles.activeModeButton,
              ]}
              onPress={() => setDatePickMode("end")}
            >
              <Text
                style={[
                  styles.modeButtonText,
                  datePickMode === "end" && styles.activeModeButtonText,
                ]}
              >
                End date
              </Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dateRow}
          >
            {loading && (
              <View style={styles.dateCard}>
                <Text style={styles.dateDay}>Loading</Text>
                <Text style={styles.dateNumber}>...</Text>
                <Text style={styles.dateStatus}>Checking availability</Text>
              </View>
            )}

            {!loading &&
              dateOptions.map((option) => {
                const selected =
                  option.date === selectedStartDate ||
                  option.date === selectedEndDate;

                const inRange =
                  selectedStartDate &&
                  selectedEndDate &&
                  option.date >= selectedStartDate &&
                  option.date <= selectedEndDate;

                const beforeStart =
                  datePickMode === "end" &&
                  selectedStartDate &&
                  option.date < selectedStartDate;

                const rangeSpaces =
                  datePickMode === "end" && selectedStartDate
                    ? option.date >= selectedStartDate
                      ? getAvailableSpacesForRange(
                          selectedStartDate,
                          option.date,
                          activeSlots,
                          existingReservations
                        )
                      : 0
                    : option.availableSpaces;

                const unavailable = Boolean(beforeStart) || rangeSpaces <= 0;

                return (
                  <Pressable
                    key={option.date}
                    style={[
                      styles.dateCard,
                      selected && styles.selectedDateCard,
                      inRange && styles.inRangeDateCard,
                      unavailable && styles.unavailableDateCard,
                    ]}
                    onPress={() => handleDatePress(option)}
                  >
                    <Text
                      style={[
                        styles.dateDay,
                        selected && styles.selectedDateText,
                      ]}
                    >
                      {option.dayLabel}
                    </Text>

                    <Text
                      style={[
                        styles.dateNumber,
                        selected && styles.selectedDateText,
                      ]}
                    >
                      {option.monthDay}
                    </Text>

                    <Text
                      style={[
                        styles.dateStatus,
                        selected && styles.selectedDateText,
                        unavailable && styles.unavailableText,
                      ]}
                    >
                      {beforeStart
                        ? "Before start"
                        : unavailable
                          ? "Full"
                          : datePickMode === "end"
                            ? `${rangeSpaces} range spots`
                            : `${rangeSpaces} available`}
                    </Text>
                  </Pressable>
                );
              })}
          </ScrollView>

          <View style={styles.rangeCard}>
            <Text style={styles.cardLabel}>Selected access period</Text>

            <Text style={styles.cardTitle}>
              {selectedStartOption && selectedEndOption
                ? `${selectedStartOption.monthDay} – ${selectedEndOption.monthDay}`
                : "Select dates"}
            </Text>

            <Text style={styles.cardText}>
              {selectedStartDate && selectedEndDate
                ? `${selectedDayCount} inclusive day${
                    selectedDayCount === 1 ? "" : "s"
                  } reserved. The customer should enter on ${selectedStartDate} and complete final checkout by the end of ${selectedEndDate}.`
                : "Choose a start date and an end date."}
            </Text>

            <Text style={styles.cardMeta}>
              {selectedStartDate && selectedEndDate
                ? `${selectedRangeSpaces} spot${
                    selectedRangeSpaces === 1 ? "" : "s"
                  } available for the full range`
                : "No range selected"}
            </Text>
          </View>

          <View style={styles.rangeCard}>
            <Text style={styles.cardLabel}>Expected arrival</Text>
            <Text style={styles.cardTitle}>
              {formatTimeLabel(selectedArrivalTime)}
            </Text>
            <Text style={styles.cardText}>
              Choose the approximate time you expect to reach Pali Vintage. This
              helps security plan entry and lets us call if you are delayed.
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.timeRow}
            >
              {timeOptions.map((time) => {
                const selected = selectedArrivalTime === time;

                return (
                  <Pressable
                    key={`arrival-${time}`}
                    style={[
                      styles.timeChip,
                      selected && styles.selectedTimeChip,
                    ]}
                    onPress={() => setSelectedArrivalTime(time)}
                  >
                    <Text
                      style={[
                        styles.timeChipText,
                        selected && styles.selectedTimeChipText,
                      ]}
                    >
                      {formatTimeLabel(time)}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.rangeCard}>
            <Text style={styles.cardLabel}>Expected leaving</Text>
            <Text style={styles.cardTitle}>
              {formatTimeLabel(selectedLeavingTime)}
            </Text>
            <Text style={styles.cardText}>
              This is only an operational estimate. Your booking remains valid
              for the reserved date range until final checkout is completed with
              the Leaving OTP.
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.timeRow}
            >
              {timeOptions.map((time) => {
                const selected = selectedLeavingTime === time;

                return (
                  <Pressable
                    key={`leaving-${time}`}
                    style={[
                      styles.timeChip,
                      selected && styles.selectedTimeChip,
                    ]}
                    onPress={() => setSelectedLeavingTime(time)}
                  >
                    <Text
                      style={[
                        styles.timeChipText,
                        selected && styles.selectedTimeChipText,
                      ]}
                    >
                      {formatTimeLabel(time)}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.rangeCard}>
            <Text style={styles.cardLabel}>Booking window</Text>
            <Text style={styles.cardText}>
              {isPremiumPlan(membership?.plan_name)
                ? "Premium members can view the current month plus the first 14 days of next month."
                : "Members can view dates until the end of the current month."}
            </Text>
          </View>

          <Text style={styles.sectionTitle}>Select car</Text>

          {loading && (
            <View style={styles.card}>
              <Text style={styles.cardText}>Loading cars...</Text>
            </View>
          )}

          {!loading && cars.length === 0 && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>No car found.</Text>
              <Text style={styles.cardText}>
                Add a car in Account before making a reservation.
              </Text>

              <Pressable
                style={styles.goldButton}
                onPress={() => router.push("/account" as any)}
              >
                <Text style={styles.goldButtonText}>Add car</Text>
              </Pressable>
            </View>
          )}

          {!loading &&
            cars.map((car) => {
              const selected = selectedCarId === car.id;

              return (
                <Pressable
                  key={car.id}
                  style={[styles.carCard, selected && styles.selectedCarCard]}
                  onPress={() => setSelectedCarId(car.id)}
                >
                  <Text style={styles.cardTitle}>{car.car_name}</Text>
                  <Text style={styles.cardText}>{car.plate_number}</Text>
                  <Text style={styles.cardMeta}>
                    {car.car_type || "Car"} {car.is_ev ? "• EV" : ""}
                  </Text>
                </Pressable>
              );
            })}

          <View style={styles.card}>
            <Text style={styles.cardLabel}>Instant approval summary</Text>

            <Text style={styles.cardTitle}>
              {selectedStartDate && selectedEndDate
                ? `${selectedDayCount}-day access`
                : "Select dates"}
            </Text>

            <Text style={styles.cardText}>
              {selectedStartDate && selectedEndDate
                ? `If the range is still available at submission, one spot will be assigned for the full range. Your expected arrival is ${formatTimeLabel(
                    selectedArrivalTime
                  )} and expected leaving is ${formatTimeLabel(
                    selectedLeavingTime
                  )}.`
                : "Choose an available date range to continue."}
            </Text>

            <Pressable
              style={styles.goldButton}
              onPress={requestReservation}
              disabled={submitting || loading}
            >
              <Text style={styles.goldButtonText}>
                {submitting ? "Approving..." : "Reserve and generate OTP"}
              </Text>
            </Pressable>
          </View>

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
  card: {
    backgroundColor: "rgba(11,11,12,0.84)",
    borderWidth: 1,
    borderColor: "#201B18",
    borderRadius: 26,
    padding: 18,
    marginBottom: 16,
  },
  rangeCard: {
    backgroundColor: "rgba(20,20,21,0.76)",
    borderWidth: 1,
    borderColor: "#2A221D",
    borderRadius: 22,
    padding: 16,
    marginBottom: 18,
  },
  carCard: {
    backgroundColor: "rgba(11,11,12,0.84)",
    borderWidth: 1,
    borderColor: "#201B18",
    borderRadius: 26,
    padding: 18,
    marginBottom: 14,
  },
  selectedCarCard: {
    borderColor: "#B69267",
    backgroundColor: "rgba(37,29,22,0.72)",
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
  cardMeta: {
    color: "#B69267",
    marginTop: 8,
    fontWeight: "700",
  },
  successText: {
    color: "#B69267",
    lineHeight: 22,
    fontWeight: "800",
  },
  warningText: {
    color: "#D8A0A0",
    lineHeight: 22,
    fontWeight: "700",
  },
  modeRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  modeButton: {
    flex: 1,
    backgroundColor: "rgba(11,11,12,0.84)",
    borderWidth: 1,
    borderColor: "#201B18",
    borderRadius: 18,
    paddingVertical: 13,
    alignItems: "center",
  },
  activeModeButton: {
    backgroundColor: "#B69267",
    borderColor: "#B69267",
  },
  modeButtonText: {
    color: "#ECE3D8",
    fontWeight: "900",
  },
  activeModeButtonText: {
    color: "#080808",
  },
  dateRow: {
    gap: 12,
    paddingBottom: 16,
  },
  dateCard: {
    width: 132,
    minHeight: 132,
    backgroundColor: "rgba(11,11,12,0.84)",
    borderWidth: 1,
    borderColor: "#201B18",
    borderRadius: 24,
    padding: 16,
    justifyContent: "space-between",
  },
  selectedDateCard: {
    borderColor: "#B69267",
    backgroundColor: "rgba(37,29,22,0.72)",
  },
  inRangeDateCard: {
    borderColor: "rgba(182,146,103,0.48)",
  },
  unavailableDateCard: {
    opacity: 0.45,
  },
  dateDay: {
    color: "#8F8176",
    fontSize: 12,
    letterSpacing: 1.1,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  dateNumber: {
    color: "#ECE3D8",
    fontSize: 25,
    fontFamily: headingFont,
    fontWeight: "600",
    marginTop: 12,
  },
  dateStatus: {
    color: "#B69267",
    fontSize: 12,
    fontWeight: "800",
    marginTop: 14,
  },
  selectedDateText: {
    color: "#ECE3D8",
  },
  unavailableText: {
    color: "#D8A0A0",
  },
  timeRow: {
    gap: 10,
    paddingTop: 14,
    paddingBottom: 2,
  },
  timeChip: {
    backgroundColor: "rgba(11,11,12,0.84)",
    borderWidth: 1,
    borderColor: "#201B18",
    borderRadius: 999,
    paddingHorizontal: 15,
    paddingVertical: 11,
  },
  selectedTimeChip: {
    borderColor: "#B69267",
    backgroundColor: "rgba(37,29,22,0.82)",
  },
  timeChipText: {
    color: "#B7A79B",
    fontWeight: "800",
  },
  selectedTimeChipText: {
    color: "#ECE3D8",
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
});