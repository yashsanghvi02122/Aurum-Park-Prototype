


import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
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
import AuthGate from "../components/AuthGate";
import BottomNav from "../components/BottomNav";
import ObsidianBackground from "../components/ObsidianBackground";
import { supabase } from "../lib/supabase";

const headingFont = Platform.OS === "ios" ? "Didot" : undefined;

type Membership = {
  plan_name: string;
  start_date: string | null;
  expiry_date: string | null;
  status: string;
  allowed_cars: number | null;
};

type Car = {
  id: string;
  car_name: string;
  plate_number: string;
  car_type: string | null;
  is_ev: boolean;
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
        end_date: string | null;
      }
    | {
        reservation_date: string;
        end_date: string | null;
      }[]
    | null;
};

type ContactProfile = {
  phone_number: string | null;
  secondary_contact_name: string | null;
  secondary_contact_phone: string | null;
};

const carCatalog = [
  {
    company: "Mercedes-Benz",
    models: ["A-Class", "C-Class", "E-Class", "S-Class", "GLA", "GLC", "GLE", "GLS", "EQB", "EQS"],
  },
  {
    company: "BMW",
    models: ["2 Series", "3 Series", "5 Series", "7 Series", "X1", "X3", "X5", "X7", "iX", "i4"],
  },
  {
    company: "Audi",
    models: ["A4", "A6", "A8 L", "Q3", "Q5", "Q7", "Q8", "e-tron", "Q8 e-tron"],
  },
  {
    company: "Land Rover",
    models: ["Range Rover", "Range Rover Sport", "Velar", "Evoque", "Defender", "Discovery Sport"],
  },
  {
    company: "Porsche",
    models: ["Macan", "Cayenne", "Panamera", "Taycan", "911", "718"],
  },
  {
    company: "Lexus",
    models: ["ES", "NX", "RX", "LX", "LM"],
  },
  {
    company: "Volvo",
    models: ["XC40", "XC60", "XC90", "S90", "C40 Recharge", "EX40"],
  },
  {
    company: "Toyota",
    models: ["Camry", "Fortuner", "Innova Crysta", "Innova Hycross", "Vellfire", "Urban Cruiser Hyryder"],
  },
  {
    company: "Hyundai",
    models: ["i20", "Verna", "Creta", "Alcazar", "Tucson", "Ioniq 5"],
  },
  {
    company: "Kia",
    models: ["Seltos", "Sonet", "Carens", "Carnival", "EV6"],
  },
  {
    company: "Honda",
    models: ["City", "Amaze", "Elevate"],
  },
  {
    company: "Skoda",
    models: ["Slavia", "Kushaq", "Superb", "Kodiaq"],
  },
  {
    company: "Volkswagen",
    models: ["Virtus", "Taigun", "Tiguan"],
  },
  {
    company: "Tata",
    models: ["Nexon", "Harrier", "Safari", "Curvv", "Punch", "Tiago", "Tigor", "Nexon EV"],
  },
  {
    company: "Mahindra",
    models: ["XUV700", "Scorpio-N", "Thar", "XUV 3XO", "Bolero", "BE 6", "XEV 9e"],
  },
  {
    company: "Maruti Suzuki",
    models: ["Baleno", "Brezza", "Ciaz", "Ertiga", "Fronx", "Grand Vitara", "Invicto", "Swift"],
  },
  {
    company: "MG",
    models: ["Hector", "Gloster", "Astor", "ZS EV", "Comet EV", "Windsor EV"],
  },
  {
    company: "BYD",
    models: ["Atto 3", "Seal", "eMAX 7"],
  },
  {
    company: "Other",
    models: ["Other model"],
  },
];

const carTypes = ["Sedan", "SUV", "Hatchback", "Coupe", "Convertible", "MPV", "EV"];

export default function AccountScreen() {
  const [loading, setLoading] = useState(true);

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("Aurum member");

  const [phoneNumber, setPhoneNumber] = useState("");
  const [secondaryContactName, setSecondaryContactName] = useState("");
  const [secondaryContactPhone, setSecondaryContactPhone] = useState("");
  const [savingContact, setSavingContact] = useState(false);

  const [membership, setMembership] = useState<Membership | null>(null);
  const [cars, setCars] = useState<Car[]>([]);
  const [parkingLogs, setParkingLogs] = useState<ParkingLog[]>([]);

  const [selectedCompany, setSelectedCompany] = useState(carCatalog[0].company);
  const [selectedModel, setSelectedModel] = useState(carCatalog[0].models[0]);
  const [customCompany, setCustomCompany] = useState("");
  const [customModel, setCustomModel] = useState("");
  const [plateNumber, setPlateNumber] = useState("");
  const [carType, setCarType] = useState("SUV");
  const [isEv, setIsEv] = useState(false);
  const [addingCar, setAddingCar] = useState(false);

  const selectedCatalogItem = useMemo(
    () => carCatalog.find((item) => item.company === selectedCompany) || carCatalog[0],
    [selectedCompany]
  );

  const modelOptions = selectedCatalogItem.models;

  const firstItem = <T,>(value: T | T[] | null | undefined): T | null => {
    if (!value) return null;
    if (Array.isArray(value)) return value[0] || null;
    return value;
  };

  const allowedCars = membership?.allowed_cars || 1;
  const savedCars = cars.length;
  const canAddCar = !!membership && savedCars < allowedCars;

  const finalCompany =
    selectedCompany === "Other" ? customCompany.trim() : selectedCompany;

  const finalModel =
    selectedModel === "Other model" ? customModel.trim() : selectedModel;

  const finalCarName =
    finalCompany && finalModel ? `${finalCompany} ${finalModel}` : "";

  const cleanPhoneNumber = phoneNumber.trim();
  const cleanSecondaryContactName = secondaryContactName.trim();
  const cleanSecondaryContactPhone = secondaryContactPhone.trim();

  const contactDetailsComplete =
    cleanPhoneNumber.length >= 7 &&
    cleanSecondaryContactName.length >= 2 &&
    cleanSecondaryContactPhone.length >= 7;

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

  const formatDateOnly = (value: string | null) => {
    if (!value) return "Not recorded";

    return new Date(`${value}T00:00:00`).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const reservationRangeText = (
    reservation:
      | {
          reservation_date: string;
          end_date: string | null;
        }
      | null
      | undefined
  ) => {
    if (!reservation) return "Not recorded";

    const start = reservation.reservation_date;
    const end = reservation.end_date || reservation.reservation_date;

    if (start === end) return formatDateOnly(start);

    return `${formatDateOnly(start)} – ${formatDateOnly(end)}`;
  };

  const loadAccount = async () => {
    setLoading(true);

    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError) {
      Alert.alert("User error", userError.message);
      setLoading(false);
      return;
    }

    const user = userData.user;

    if (!user) {
      setLoading(false);
      return;
    }

    setEmail(user.email || "");
    setFullName(user.user_metadata?.full_name || "Aurum member");

    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("phone_number, secondary_contact_name, secondary_contact_phone")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      Alert.alert("Contact error", profileError.message);
    } else {
      const contactProfile = profileData as ContactProfile | null;

      setPhoneNumber(contactProfile?.phone_number || "");
      setSecondaryContactName(contactProfile?.secondary_contact_name || "");
      setSecondaryContactPhone(contactProfile?.secondary_contact_phone || "");
    }

    const { data: membershipData, error: membershipError } = await supabase
      .from("memberships")
      .select("plan_name, start_date, expiry_date, status, allowed_cars")
      .eq("user_id", user.id)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (membershipError) {
      Alert.alert("Membership error", membershipError.message);
    } else {
      setMembership(membershipData);
    }

    const { data: carData, error: carError } = await supabase
      .from("cars")
      .select("id, car_name, plate_number, car_type, is_ev")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (carError) {
      Alert.alert("Cars error", carError.message);
    } else {
      setCars(carData || []);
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
          reservation_date,
          end_date
        )
      `
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (logError) {
      Alert.alert("Parking logs error", logError.message);
    } else {
      setParkingLogs((logData as ParkingLog[]) || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadAccount();
  }, []);

  const chooseCompany = (company: string) => {
    const catalogItem = carCatalog.find((item) => item.company === company) || carCatalog[0];

    setSelectedCompany(catalogItem.company);
    setSelectedModel(catalogItem.models[0]);

    if (catalogItem.company !== "Other") {
      setCustomCompany("");
      setCustomModel("");
    }
  };

  const buyAdditionalCarPass = () => {
    router.push({
      pathname: "/membership",
      params: {
        purchase: "additional-car-pass",
      },
    } as any);
  };

  const saveContactDetails = async () => {
    const cleanPrimaryPhone = phoneNumber.trim();
    const cleanBackupName = secondaryContactName.trim();
    const cleanBackupPhone = secondaryContactPhone.trim();

    if (cleanPrimaryPhone.length < 7) {
      Alert.alert("Phone required", "Enter a valid primary phone number.");
      return;
    }

    if (cleanBackupName.length < 2) {
      Alert.alert(
        "Secondary contact required",
        "Enter the name of a secondary or emergency contact."
      );
      return;
    }

    if (cleanBackupPhone.length < 7) {
      Alert.alert(
        "Secondary phone required",
        "Enter a valid secondary contact phone number."
      );
      return;
    }

    setSavingContact(true);

    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();

      if (userError) throw userError;

      const user = userData.user;

      if (!user) {
        Alert.alert("Not signed in", "Please log in again.");
        return;
      }

      const { error } = await supabase.from("profiles").upsert({
        id: user.id,
        phone_number: cleanPrimaryPhone,
        secondary_contact_name: cleanBackupName,
        secondary_contact_phone: cleanBackupPhone,
        contact_updated_at: new Date().toISOString(),
      });

      if (error) throw error;

      setPhoneNumber(cleanPrimaryPhone);
      setSecondaryContactName(cleanBackupName);
      setSecondaryContactPhone(cleanBackupPhone);
      Keyboard.dismiss();

      Alert.alert(
        "Contact details saved",
        "These numbers will be used by Aurum Park and building security for reservation follow-up."
      );
    } catch (error: any) {
      Alert.alert(
        "Contact error",
        error.message || "Could not save contact details."
      );
    } finally {
      setSavingContact(false);
    }
  };

  const addCar = async () => {
    const cleanPlateNumber = plateNumber.trim().toUpperCase();
    const cleanCarType = carType.trim();

    if (!membership) {
      Alert.alert(
        "Membership required",
        "Join Aurum Park before adding a saved car."
      );
      router.push("/membership" as any);
      return;
    }

    if (!canAddCar) {
      Alert.alert(
        "Car limit reached",
        "Your membership currently allows 1 saved car. Buy an Additional Car Pass to save another car."
      );
      return;
    }

    if (!finalCompany || !finalModel || !cleanPlateNumber) {
      Alert.alert(
        "Missing car details",
        "Choose the car company, choose the model, and enter the plate number."
      );
      return;
    }

    setAddingCar(true);

    try {
      const { error } = await supabase.rpc("add_car_with_limit", {
        p_car_name: finalCarName,
        p_plate_number: cleanPlateNumber,
        p_car_type: cleanCarType || null,
        p_is_ev: isEv,
      });

      if (error) throw error;

      setSelectedCompany(carCatalog[0].company);
      setSelectedModel(carCatalog[0].models[0]);
      setCustomCompany("");
      setCustomModel("");
      setPlateNumber("");
      setCarType("SUV");
      setIsEv(false);
      Keyboard.dismiss();

      Alert.alert("Car added", `${finalCarName} has been saved to your account.`);

      await loadAccount();
    } catch (error: any) {
      Alert.alert("Car error", error.message || "Something went wrong.");
    } finally {
      setAddingCar(false);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    router.replace("/auth" as any);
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
            <Text style={styles.kicker}>ACCOUNT</Text>

            <Text style={styles.title}>Your Aurum profile.</Text>

            <Text style={styles.subtitle}>
              Manage membership, saved cars, and completed parking logs.
            </Text>

            <View style={styles.card}>
              <Text style={styles.cardLabel}>Member</Text>
              <Text style={styles.cardTitle}>{fullName}</Text>
              <Text style={styles.cardText}>{email}</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardLabel}>Required contact details</Text>
              <Text style={styles.cardTitle}>Reservation contact.</Text>
              <Text style={styles.cardText}>
                Add a primary number and a secondary contact before booking.
                These help us call you if arrival is delayed or checkout needs
                coordination.
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Primary phone number"
                placeholderTextColor="#7E7167"
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                keyboardType="phone-pad"
                autoCorrect={false}
              />

              <TextInput
                style={styles.input}
                placeholder="Secondary contact name"
                placeholderTextColor="#7E7167"
                value={secondaryContactName}
                onChangeText={setSecondaryContactName}
                autoCorrect={false}
              />

              <TextInput
                style={styles.input}
                placeholder="Secondary contact phone"
                placeholderTextColor="#7E7167"
                value={secondaryContactPhone}
                onChangeText={setSecondaryContactPhone}
                keyboardType="phone-pad"
                autoCorrect={false}
              />

              <Text
                style={
                  contactDetailsComplete ? styles.successText : styles.warningText
                }
              >
                {contactDetailsComplete
                  ? "Contact details complete. Reservations are enabled."
                  : "Complete these details before making a reservation."}
              </Text>

              <Pressable
                style={styles.goldButton}
                onPress={saveContactDetails}
                disabled={savingContact}
              >
                <Text style={styles.goldButtonText}>
                  {savingContact ? "Saving..." : "Save contact details"}
                </Text>
              </Pressable>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardLabel}>Membership</Text>

              {loading ? (
                <Text style={styles.cardText}>Loading membership...</Text>
              ) : membership ? (
                <>
                  <Text style={styles.cardTitle}>{membership.plan_name}</Text>
                  <Text style={styles.successText}>Status: active</Text>
                  <Text style={styles.cardText}>
                    Start date: {membership.start_date || "Not recorded"}
                  </Text>
                  <Text style={styles.cardText}>
                    Expiry date: {membership.expiry_date || "Not recorded"}
                  </Text>

                  <View style={styles.divider} />

                  <Text style={styles.cardLabel}>Saved car allowance</Text>
                  <Text style={styles.cardTitle}>
                    {savedCars}/{allowedCars} cars saved
                  </Text>
                  <Text style={styles.cardText}>
                    Your active membership includes 1 saved car. Each ₹6,000
                    Additional Car Pass adds 1 more saved car.
                  </Text>

                  {savedCars >= allowedCars && (
                    <Pressable
                      style={styles.goldButton}
                      onPress={buyAdditionalCarPass}
                    >
                      <Text style={styles.goldButtonText}>
                        Buy Additional Car Pass — ₹6,000
                      </Text>
                    </Pressable>
                  )}
                </>
              ) : (
                <>
                  <Text style={styles.cardTitle}>No active membership.</Text>
                  <Text style={styles.cardText}>
                    Join Aurum Park to request Pali Vintage access.
                  </Text>

                  <Pressable
                    style={styles.goldButton}
                    onPress={() => router.push("/membership" as any)}
                  >
                    <Text style={styles.goldButtonText}>View membership</Text>
                  </Pressable>
                </>
              )}
            </View>

            <Text style={styles.sectionTitle}>Saved cars</Text>

            <Pressable style={styles.refreshButton} onPress={loadAccount}>
              <Text style={styles.refreshButtonText}>Refresh account data</Text>
            </Pressable>

            {loading && (
              <View style={styles.card}>
                <Text style={styles.cardText}>Loading cars...</Text>
              </View>
            )}

            {!loading && cars.length === 0 && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>No cars saved.</Text>
                <Text style={styles.cardText}>
                  Add your car before requesting a reservation.
                </Text>
              </View>
            )}

            {!loading &&
              cars.map((car) => (
                <View key={car.id} style={styles.carCard}>
                  <Text style={styles.cardTitle}>{car.car_name}</Text>
                  <Text style={styles.cardText}>{car.plate_number}</Text>
                  <Text style={styles.cardMeta}>
                    {car.car_type || "Car"} {car.is_ev ? "• EV" : ""}
                  </Text>
                </View>
              ))}

            <View style={styles.card}>
              <Text style={styles.cardLabel}>Add car</Text>

              {membership ? (
                <>
                  <Text style={styles.cardText}>
                    Saved cars: {savedCars}/{allowedCars}
                  </Text>

                  {!canAddCar && (
                    <View style={styles.warningBox}>
                      <Text style={styles.warningText}>
                        Car limit reached. Buy a ₹6,000 Additional Car Pass to
                        save another car.
                      </Text>

                      <Pressable
                        style={styles.goldButton}
                        onPress={buyAdditionalCarPass}
                      >
                        <Text style={styles.goldButtonText}>
                          Buy Additional Car Pass
                        </Text>
                      </Pressable>
                    </View>
                  )}

                  {canAddCar && (
                    <>
                      <Text style={styles.formSectionTitle}>Company</Text>

                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.chipRow}
                      >
                        {carCatalog.map((item) => {
                          const selected = selectedCompany === item.company;

                          return (
                            <Pressable
                              key={item.company}
                              style={[styles.chip, selected && styles.chipActive]}
                              onPress={() => chooseCompany(item.company)}
                            >
                              <Text
                                style={[
                                  styles.chipText,
                                  selected && styles.chipTextActive,
                                ]}
                              >
                                {item.company}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </ScrollView>

                      {selectedCompany === "Other" && (
                        <TextInput
                          style={styles.input}
                          placeholder="Enter car company"
                          placeholderTextColor="#7E7167"
                          value={customCompany}
                          onChangeText={setCustomCompany}
                          autoCorrect={false}
                        />
                      )}

                      <Text style={styles.formSectionTitle}>Model</Text>

                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.chipRow}
                      >
                        {modelOptions.map((model) => {
                          const selected = selectedModel === model;

                          return (
                            <Pressable
                              key={model}
                              style={[styles.chip, selected && styles.chipActive]}
                              onPress={() => setSelectedModel(model)}
                            >
                              <Text
                                style={[
                                  styles.chipText,
                                  selected && styles.chipTextActive,
                                ]}
                              >
                                {model}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </ScrollView>

                      {selectedModel === "Other model" && (
                        <TextInput
                          style={styles.input}
                          placeholder="Enter car model"
                          placeholderTextColor="#7E7167"
                          value={customModel}
                          onChangeText={setCustomModel}
                          autoCorrect={false}
                        />
                      )}

                      <Text style={styles.previewLabel}>Selected vehicle</Text>
                      <Text style={styles.previewText}>
                        {finalCarName || "Choose company and model"}
                      </Text>

                      <TextInput
                        style={styles.input}
                        placeholder="Plate number, e.g. MH 02 AB 1234"
                        placeholderTextColor="#7E7167"
                        value={plateNumber}
                        onChangeText={setPlateNumber}
                        autoCapitalize="characters"
                        autoCorrect={false}
                      />

                      <Text style={styles.formSectionTitle}>Body type</Text>

                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.chipRow}
                      >
                        {carTypes.map((type) => {
                          const selected = carType === type;

                          return (
                            <Pressable
                              key={type}
                              style={[styles.chip, selected && styles.chipActive]}
                              onPress={() => {
                                setCarType(type);
                                if (type === "EV") setIsEv(true);
                              }}
                            >
                              <Text
                                style={[
                                  styles.chipText,
                                  selected && styles.chipTextActive,
                                ]}
                              >
                                {type}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </ScrollView>

                      <Pressable
                        style={[styles.evButton, isEv && styles.evButtonActive]}
                        onPress={() => setIsEv(!isEv)}
                      >
                        <Text style={styles.evButtonText}>
                          {isEv ? "EV selected" : "Mark as EV"}
                        </Text>
                      </Pressable>

                      <Pressable
                        style={styles.goldButton}
                        onPress={addCar}
                        disabled={addingCar}
                      >
                        <Text style={styles.goldButtonText}>
                          {addingCar ? "Adding..." : "Add car"}
                        </Text>
                      </Pressable>
                    </>
                  )}
                </>
              ) : (
                <>
                  <Text style={styles.cardText}>
                    An active membership is required before saving a car.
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

            <Text style={styles.sectionTitle}>Parking logs</Text>

            {loading && (
              <View style={styles.card}>
                <Text style={styles.cardText}>Loading parking logs...</Text>
              </View>
            )}

            {!loading && parkingLogs.length === 0 && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>No completed visits yet.</Text>
                <Text style={styles.cardText}>
                  A parking log will appear here after final checkout.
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
                    <Text style={styles.cardLabel}>Completed parking visit</Text>

                    <Text style={styles.cardTitle}>
                      {location?.name || "Pali Vintage"}
                    </Text>

                    <Text style={styles.cardText}>
                      {location?.address || "20th Road, Bandra West, Mumbai"}
                    </Text>

                    <View style={styles.divider} />

                    <Text style={styles.cardLabel}>Access period</Text>
                    <Text style={styles.cardText}>
                      {reservationRangeText(reservation)}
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

                    <Text style={styles.cardLabel}>Final checkout</Text>
                    <Text style={styles.cardText}>
                      {formatDateTime(log.exit_time)}
                    </Text>
                  </View>
                );
              })}

            <Pressable style={styles.signOutButton} onPress={signOut}>
              <Text style={styles.signOutText}>Sign out</Text>
            </Pressable>

            <View style={{ height: 120 }} />
          </ScrollView>
        </TouchableWithoutFeedback>

        <BottomNav active="account" />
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
  formSectionTitle: {
    color: "#ECE3D8",
    fontSize: 16,
    fontWeight: "900",
    marginTop: 18,
    marginBottom: 10,
  },
  card: {
    backgroundColor: "rgba(11,11,12,0.84)",
    borderWidth: 1,
    borderColor: "#201B18",
    borderRadius: 26,
    padding: 18,
    marginBottom: 16,
  },
  logCard: {
    backgroundColor: "rgba(15,15,16,0.9)",
    borderWidth: 1,
    borderColor: "#2A221D",
    borderRadius: 26,
    padding: 18,
    marginBottom: 16,
  },
  carCard: {
    backgroundColor: "rgba(11,11,12,0.84)",
    borderWidth: 1,
    borderColor: "#201B18",
    borderRadius: 26,
    padding: 18,
    marginBottom: 14,
  },
  warningBox: {
    backgroundColor: "rgba(92,34,34,0.35)",
    borderWidth: 1,
    borderColor: "rgba(231,163,163,0.35)",
    borderRadius: 22,
    padding: 14,
    marginTop: 14,
  },
  warningText: {
    color: "#E7A3A3",
    lineHeight: 21,
    fontWeight: "700",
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
  cardMeta: {
    color: "#B69267",
    marginTop: 8,
    fontWeight: "700",
  },
  successText: {
    color: "#B69267",
    lineHeight: 22,
    fontWeight: "800",
    marginBottom: 4,
  },
  divider: {
    height: 1,
    backgroundColor: "#241E1A",
    marginVertical: 14,
  },
  chipRow: {
    gap: 10,
    paddingRight: 8,
    paddingBottom: 2,
  },
  chip: {
    backgroundColor: "rgba(20,20,21,0.92)",
    borderWidth: 1,
    borderColor: "#2A221D",
    borderRadius: 999,
    paddingHorizontal: 15,
    paddingVertical: 11,
  },
  chipActive: {
    borderColor: "#B69267",
    backgroundColor: "rgba(37,29,22,0.82)",
  },
  chipText: {
    color: "#B7A79B",
    fontWeight: "800",
  },
  chipTextActive: {
    color: "#ECE3D8",
  },
  previewLabel: {
    color: "#8F8176",
    fontSize: 12,
    letterSpacing: 1.1,
    textTransform: "uppercase",
    marginTop: 18,
    marginBottom: 6,
  },
  previewText: {
    color: "#B69267",
    fontSize: 20,
    fontFamily: headingFont,
    fontWeight: "700",
    marginBottom: 2,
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
  evButton: {
    backgroundColor: "rgba(20,20,21,0.9)",
    borderWidth: 1,
    borderColor: "#2A221D",
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 12,
  },
  evButtonActive: {
    borderColor: "#B69267",
    backgroundColor: "rgba(37,29,22,0.72)",
  },
  evButtonText: {
    color: "#ECE3D8",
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
  refreshButton: {
    backgroundColor: "rgba(20,20,21,0.9)",
    borderWidth: 1,
    borderColor: "#2A221D",
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 16,
  },
  refreshButtonText: {
    color: "#ECE3D8",
    fontWeight: "800",
  },
  signOutButton: {
    backgroundColor: "rgba(80, 28, 28, 0.5)",
    borderWidth: 1,
    borderColor: "rgba(190, 90, 90, 0.45)",
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 4,
  },
  signOutText: {
    color: "#F0C8C8",
    fontWeight: "800",
    fontSize: 15,
  },
});