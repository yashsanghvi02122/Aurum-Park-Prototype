# Aurum Park

A membership-based private parking platform for Mumbai. Aurum Park lets members reserve a guaranteed spot inside participating private residential buildings before they arrive, making better use of parking that already exists instead of relying on crowded roadside spaces.

> **Status:** working prototype. The core flows below are built and tested with multiple accounts. Security hardening, automated payments and some operational workflows are still in progress.

## The problem

In busy Mumbai neighbourhoods like Bandra, drivers waste time circling for parking, never know whether a spot will be free, and depend on roadside or valet parking with little security. Meanwhile, parking inside many private residential buildings sits underused.

## Three stakeholders, one system

| Stakeholder | What they use | What it does for them |
| --- | --- | --- |
| **Members** (drivers) | iOS app | Buy a membership, register vehicles, reserve full-day or multi-day parking, and get entry and exit codes |
| **Building security** | OTP verification at the gate | Confirm each arriving car is authorised, then record arrival and departure |
| **Aurum Park administrators** | Admin dashboard | Verify payments, activate memberships, and oversee spaces, reservations and parking sessions |

All three share one Supabase backend, so a reservation, its assigned space and its entry and exit records stay in sync for everyone.

## Key features

- **Memberships instead of per-booking fees:** Aurum Black (₹10,000/month) and Aurum Privé (₹15,000/month, with a longer advance-booking window). An Additional Car Pass lets a member register a second vehicle.
- **Payment verification:** members pay by UPI and submit the transaction reference. An admin verifies it, and the backend activates the membership and calculates its expiry.
- **Vehicle registration:** make, model, registration number and EV status, with the number of vehicles limited by membership.
- **Automatic reservations:** members choose a date or date range and a vehicle. The backend checks the membership, the vehicle's owner, overlapping bookings and capacity, then approves the reservation without manual review.
- **Space allocation:** each space (pilot: PV-01 to PV-03 at Pali Vintage, Bandra West) is its own database record. Multi-day bookings get one space for the whole stay, and double-booking is prevented.
- **OTP entry and exit:** every reservation gets a six-digit entry code, which can't be used before the booking starts, and a separate leaving code. A space is released only when the car actually checks out, not when the estimated departure time passes.
- **Expected arrival and departure times:** these help with planning without cancelling a booking if the member is late.
- **Backup contact:** members add a secondary contact in case they can't be reached during their parking session.

## Tech stack

| Part | Technology |
| --- | --- |
| Mobile app | React Native with Expo (iOS-first) |
| Backend | Supabase: Postgres database, authentication, row-level security policies and backend functions |
| Admin system | Dashboard connected to the same Supabase project |

## Screenshots

<!-- Add 2–4 screenshots, e.g. ![Reservation screen](docs/reservation.png) -->

## Running it locally

1. Install [Node.js](https://nodejs.org) and the Expo Go app on your iPhone.
2. Clone the repo and install dependencies:
   ```bash
   git clone https://github.com/yashsanghvi02122/Aurum-Park-Prototype.git
   cd Aurum-Park-Prototype/Aurum-Park-Developer-Handover
   npm install
   ```
3. Add your own Supabase project URL and anon key to a `.env` file (never commit real keys).
4. Run `npx expo start` and scan the QR code with Expo Go.

## Author

**Yash Sanghvi**, IB Diploma student (Computer Science, Physics and Math HL)
yashsanghvi@ecolemondiale.org
