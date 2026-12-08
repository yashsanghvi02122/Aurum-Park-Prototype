export const user = {
  name: "Demo Member",
  email: "demo@example.com",
  membershipPlan: "Aurum Black",
  membershipStatus: "active",
  membershipExpiry: "12 August 2026",
  daysLeft: 28,
};

export const branches = [
  {
    id: "pali-vintage",
    name: "Pali Vintage",
    shortName: "Pali Vintage",
    address: "20th Road, Bandra West, Mumbai",
    googleMapsUrl: "https://maps.google.com/?q=20th+Road+Bandra+West+Mumbai",
    features: [
      "EV charging",
      "Covered private parking",
      "Security OTP check-in and check-out",
      "Discreet private-building access",
      "Monsoon-conscious arrival access",
    ],
    landmarks: [
      {
        title: "Premier restaurants",
        items: ["Torii", "Olive Bar & Kitchen", "Perch Wine & Coffee Bar"],
      },
      {
        title: "Nearby landmark",
        items: ["Bandstand Promontory"],
      },
    ],
  },
];

export const reservations = [
  {
    id: "RSV-1001",
    branch: "Pali Vintage",
    date: "14 July 2026",
    time: "Full day",
    car: "BMW 5 Series • MH 01 AB 1234",
    status: "reserved",
  },
  {
    id: "RSV-1002",
    branch: "Pali Vintage",
    date: "18 July 2026",
    time: "Full day",
    car: "Mercedes E-Class • MH 02 CD 7777",
    status: "pending",
  },
  {
    id: "RSV-1003",
    branch: "Pali Vintage",
    date: "29 June 2026",
    time: "Full day",
    car: "BMW 5 Series • MH 01 AB 1234",
    status: "unavailable",
  },
];

export const cars = [
  {
    id: "car-1",
    name: "BMW 5 Series",
    plate: "MH 01 AB 1234",
    type: "Sedan",
    ev: false,
  },
  {
    id: "car-2",
    name: "Mercedes E-Class",
    plate: "MH 02 CD 7777",
    type: "Sedan",
    ev: false,
  },
];

export const parkingLogs = [
  {
    id: "LOG-1001",
    branch: "Pali Vintage",
    entered: "14 July, 10:02 AM",
    exited: "14 July, 10:11 PM",
    car: "BMW 5 Series",
  },
  {
    id: "LOG-1000",
    branch: "Pali Vintage",
    entered: "10 July, 9:14 AM",
    exited: "10 July, 8:48 PM",
    car: "Mercedes E-Class",
  },
];

export const notifications = [
  {
    id: "N-1",
    title: "Reservation confirmed",
    body: "Your Pali Vintage reservation has been confirmed for 14 July.",
  },
  {
    id: "N-2",
    title: "Membership active",
    body: "Your Aurum Black membership is active until 12 August 2026.",
  },
  {
    id: "N-3",
    title: "Expiry reminder",
    body: "You will receive reminders 3 days and 1 day before expiry.",
  },
];

export const plans = [
  {
    id: "black",
    name: "Aurum Black",
    amount: 10000,
    price: "₹10,000",
    period: "month",
    description:
      "Full-day reservation access with no additional hidden reservation fees after membership.",
    features: [
      "Unlimited full-day reservation requests during active membership",
      "No per-reservation charges after joining",
      "No auto-renewal",
      "Private branch access",
    ],
  },
  {
    id: "prive",
    name: "Aurum Privé",
    amount: 15000,
    price: "₹15,000",
    period: "month",
    description:
      "A more elevated tier with earlier access windows and a concierge-led experience.",
    features: [
      "Everything in Aurum Black",
      "Earlier reservation access windows",
      "Priority support",
      "No auto-renewal",
    ],
  },
];

export const contact = {
  phone: "+91 XXXXX XXXXX",
  email: "concierge@aurumpark.in",
};