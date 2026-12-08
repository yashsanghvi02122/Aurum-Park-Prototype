# Backend reference snapshot
Captured via read-only catalog queries on 8 December 2026. No live rows or authentication records exported. All 12 application tables have RLS enabled, none force it. SQL files reproduce observed table definitions, constraints and indexes, function bodies (whitespace normalized), and RLS policies. The privileges and platform event trigger are recorded in 05 as reference, not applied automatically.

| Table | Purpose |
|---|---|
| profiles | User identity and primary/secondary contact details; id references auth.users |
| admin_users | Administrator membership, role field |
| cars | Saved vehicles, plate, type, EV flag |
| payments | Submitted manual UPI references and verification state |
| memberships | Active plan, validity dates, allowed_cars |
| parking_locations | Building information and activation flag |
| parking_slots | Physical spots, codes, operational status |
| reservations | Inclusive date ranges, slot and car assignment, OTPs, contact snapshots and expected times |
| parking_logs | Completed entry/exit history |
| notifications | In-app activity messages |
| sensors | Future sensor registry |
| sensor_events | Future sensor observations |

Relationships: auth.users → profiles, admin_users, cars, payments, memberships, reservations, parking_logs, notifications; parking_locations → parking_slots → reservations; cars → reservations; payments → memberships; reservations → parking_logs; parking_slots → sensors → sensor_events. See foreign keys in 02.

Functions: handle_new_user creates profile on auth signup; is_admin checks admin_users; add_car_with_limit checks active membership and allowance; create_auto_approved_reservation assigns one available spot across requested dates and creates OTPs/notification; verify_pending_payment activates membership or increments car allowance; rls_auto_enable is a platform-style event trigger helper.

## Restoration is not automatic
For an independent staging environment, provision standard Supabase Auth first; review 01 tables, 02 constraints, 03 functions, 04 policies, 05 trigger/grants reference in that order. Verify any platform-managed helper/trigger already exists before recreating it. Establish least-privilege grants explicitly. Do not run these against the existing project. Do not run this insecure snapshot in a publicly accessible environment before fixing the issues in DEVELOPMENT-GUIDE.md. No migration history, project settings, production credentials, data rows, Edge Function exports or Cloudflare configuration are provided. For production-grade migration use a reviewed schema-only dump, tested migration and owner-approved access. Seed staging with synthetic Pali Vintage and three test spots, and test users created through Auth; grant admin membership through trusted SQL/admin provisioning. Do not reuse personal information.
