# Aurum Park — developer handover
**Snapshot: 8 December 2026 | iOS-first private-building parking MVP | Mumbai, India**

Start with this document. This package transfers the current source, the latest available admin web build, a read-only snapshot of the live application database structure, and the decisions and outstanding work needed to continue development. It is a prototype handover, not a production release. Do not deploy before the P0 security issues below are resolved.

## 1. Product and business model
Aurum Park is a membership-based service offering bookable private parking spaces at residential buildings. First pilot: Pali Vintage, 20th Road, Bandra West, Mumbai, with three planned/previously configured spaces PV-01, PV-02 and PV-03. The initial focus is iPhone, with a separate web operations console for staff. A luxury obsidian/bronze visual style, serif headings, building photography and animated location discovery are already implemented. The map is a stylized animation, not a live GPS map.

| Offering | Price | Rules |
|---|---:|---|
| Aurum Black | INR 10,000/month | Current-month booking window; one saved car |
| Aurum Privé | INR 15,000/month | Current month plus first 14 days of next month visible; priority support; one saved car |
| Additional Car Pass | INR 6,000 one-time | One additional saved car, not an additional simultaneous reservation |

No per-reservation charge and no automatic renewal. Current backend activates membership for one month from verification; booking visibility and membership validity are separate concepts. Clarify whether future access may extend beyond expiration and how paid car passes persist on renewal before release (the current function resets allowance to one). Display prices currently come from mockData.ts and membership.tsx; server-side price enforcement is outstanding. Availability is subject to physical capacity, not guaranteed unlimited access.

## 2. Architecture and source layout
```
Mobile-App/               Expo SDK 54 / React Native 0.81 / React 19 / TypeScript
  app/                    Expo Router screens
  components/             authentication gate, navigation and visual UI
  data/mockData.ts        plans, pilot building information, demo fixtures
  lib/supabase.ts         Supabase client, AsyncStorage session persistence
  assets/images/          branding, building and map images
  hooks/, constants/      shared theme utilities
  package.json + lock     reproducible dependency installation
Admin-Website/
  index.html              latest available Cloudflare static admin build
  legacy-reference.html   older local admin version; not for deployment
Supabase-Backend/         catalog-derived schema, constraints, functions, RLS, trigger notes
DEVELOPMENT-GUIDE.md      workflows, milestones, known defects and acceptance tests
```
Both clients use Supabase Auth and the Postgres Data API / RPC. No custom server is needed for the prototype. Supabase manages authentication, persistence and policy checks. Cloudflare serves a static HTML/CSS/JS console using supabase-js v2 from a CDN; no admin secret belongs in that browser. Client-visible keys are not authorization; enforce access on the server. Separate production/staging projects and administrator/guard permissions.

## 3. How to run locally
1. Install a compatible Node.js LTS and npm, and use an Expo SDK 54-compatible iOS test environment (development build or compatible Expo Go if available). On Windows use a physical iPhone or appropriate cloud/Mac build setup; iOS Simulator is macOS-only.
2. Open Mobile-App in VS Code and run `npm ci` (lockfile supplied). Do not run `npm run reset-project`: it removes/moves the source.
3. Copy `.env.example` to `.env` and fill `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` with the authorized project's client URL and anon/publishable key. Never use service_role or secret keys. Request access from the owner via separate secure channel, preferably staging. For existing backend use owner-provided settings; do not rerun snapshot SQL.
4. Run `npx expo start -c`. Check `npx tsc --noEmit` and `npm run lint`; fix outstanding errors. These checks and an actual device build were not run in preparing this handover.
5. In Admin-Website/index.html set `SUPABASE_URL` to the same authorized project URL. Serve with a local static HTTP server (e.g. `python -m http.server 8000` in that folder), open localhost:8000, and enter the client key when prompted. Log in with a test admin account already present in admin_users. Owner must provision roles through a trusted admin workflow. The newer admin build remembers the client key locally. For Cloudflare, deploy only index.html at the site root (not legacy-reference.html).
6. For manual UPI testing, use a designated test payment procedure; membership.tsx deliberately has a placeholder receiver ID. Do not use real money until payment validation and access controls are hardened.

## 4. Backend snapshot
Read-only catalog queries to the existing Supabase project succeeded on 8 December 2026. The handover contains all 12 public tables with column types/defaults, primary and foreign keys, unique constraint, additional indexes, six public function definitions (formatting normalized), row-level security (RLS) policies, and notes on triggers and privileges. No actual records, auth accounts, passwords, OTP values or payment references were exported. This is a catalog snapshot, not a full pg_dump or tested migration. It excludes platform-managed auth/storage schemas, deployment configuration, any Edge Function code, and historical migrations. Review the SQL in staging; obtain a fresh schema-only official dump from the owner if exact restoration is needed. See Supabase-Backend/README.md.

## 5. Current status in one sentence
The main membership → car → booking → entry → checkout → log prototype has been exercised historically; the most recent contact/time enhancement is incomplete end-to-end. There are confirmed backend access-control gaps and UI inconsistencies. Next: fix transactional booking/contact persistence and authorization, verify the calendar at full capacity, then complete the staff follow-up and guard workflows.

## 6. Packaging decisions and limitations
- Source rebuilt from uploaded files into original directory structure; older Expo template routes retained under app/old-tabs. No dependency/cache folders, Git history, live environment file, or production credentials are included. `.gitignore` augmented to exclude environment files. Admin URL and hardcoded key in legacy reference replaced with placeholders; latest admin URL also replaced with placeholder. The supplied membership receiver ID was already a placeholder.
- Uploaded WebP images converted to PNG to match existing filenames; missing Android background and partial React logo supplied as simple template substitutes. These are not final Aurum app branding. Confirm image rights and replace Expo branding before launch.
- Latest available admin ZIP from earlier development chosen over the uploaded older local HTML, preserved as legacy reference. The current Cloudflare deployment was not inspected, so parity is not established.
- No app or live DB changes were made as part of handover. Source was not recompiled or tested on a device. Read DEVELOPMENT-GUIDE.md for confirmed defects and prioritized work. The SQL snapshot includes known insecure policies for historical fidelity, not as recommended production configuration.
