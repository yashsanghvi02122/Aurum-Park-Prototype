-- Observed existing trigger. Do not blindly run on existing project.
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
-- Platform event trigger may already exist. Requires appropriate elevated privileges; reference only.
-- CREATE EVENT TRIGGER ensure_rls ON ddl_command_end WHEN TAG IN ('CREATE TABLE','CREATE TABLE AS','SELECT INTO') EXECUTE FUNCTION public.rls_auto_enable();
-- Observed grants: all seven table privileges (SELECT, INSERT, UPDATE, DELETE, TRUNCATE,
-- REFERENCES, TRIGGER) on all 12 public tables to anon, authenticated and service_role.
-- Observed functions: EXECUTE to PUBLIC, postgres, anon, authenticated, service_role for all six.
-- DO NOT reproduce broad grants blindly; establish least-privilege grants in staging.
-- All tables have RLS enabled and none have FORCE RLS enabled.
