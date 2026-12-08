-- Live public function definitions retrieved 2026-12-08, whitespace normalized.
-- Reference snapshot only. Contains known security and concurrency issues.
CREATE OR REPLACE FUNCTION public.add_car_with_limit(p_car_name text, p_plate_number text, p_car_type text DEFAULT NULL::text, p_is_ev boolean DEFAULT false)
 RETURNS TABLE(car_id uuid, allowed_cars integer, saved_cars integer)
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
declare
 current_user_id uuid; active_allowed_cars integer; current_car_count integer; new_car_id uuid;
begin
 current_user_id := auth.uid();
 if current_user_id is null then raise exception 'You must be logged in to add a car.'; end if;
 select coalesce(m.allowed_cars, 1) into active_allowed_cars from public.memberships m
 where m.user_id = current_user_id and m.status = 'active' and (m.expiry_date is null or m.expiry_date >= current_date)
 order by m.created_at desc limit 1;
 if active_allowed_cars is null then raise exception 'Active membership required before adding a car.'; end if;
 select count(*) into current_car_count from public.cars c where c.user_id = current_user_id;
 if current_car_count >= active_allowed_cars then raise exception 'Car limit reached. Buy an Additional Car Pass to save another car.'; end if;
 insert into public.cars (user_id,car_name,plate_number,car_type,is_ev)
 values (current_user_id,trim(p_car_name),upper(trim(p_plate_number)),nullif(trim(coalesce(p_car_type, '')), ''),p_is_ev) returning id into new_car_id;
 return query select new_car_id,active_allowed_cars,current_car_count + 1;
end;
$function$;

CREATE OR REPLACE FUNCTION public.create_auto_approved_reservation(p_car_id uuid, p_reservation_date date, p_end_date date DEFAULT NULL::date, p_location_name text DEFAULT 'Pali Vintage'::text)
 RETURNS TABLE(reservation_id uuid, reservation_start_date date, reservation_end_date date, otp text, exit_otp text, reservation_status text, available_spaces integer, assigned_slot_id uuid, assigned_slot_code text)
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
declare
 current_user_id uuid; current_location_id uuid; effective_end_date date; available_before integer;
 generated_entry_otp text; generated_exit_otp text; new_reservation_id uuid; active_membership_id uuid;
 car_belongs_to_user boolean; duplicate_exists boolean; selected_slot_id uuid; selected_slot_code text;
begin
 current_user_id := auth.uid();
 if current_user_id is null then raise exception 'You must be logged in to make a reservation.'; end if;
 effective_end_date := coalesce(p_end_date, p_reservation_date);
 if p_reservation_date < current_date then raise exception 'Reservation start date cannot be in the past.'; end if;
 if effective_end_date < p_reservation_date then raise exception 'Reservation end date cannot be before the start date.'; end if;
 select pl.id into current_location_id from public.parking_locations pl where pl.name = p_location_name limit 1;
 if current_location_id is null then raise exception 'Parking location was not found.'; end if;
 select exists (select 1 from public.cars c where c.id = p_car_id and c.user_id = current_user_id) into car_belongs_to_user;
 if car_belongs_to_user is not true then raise exception 'Selected car does not belong to this user.'; end if;
 select m.id into active_membership_id from public.memberships m
 where m.user_id = current_user_id and m.status = 'active' and (m.expiry_date is null or m.expiry_date >= current_date)
 order by m.created_at desc limit 1;
 if active_membership_id is null then raise exception 'Active membership required.'; end if;
 select exists (select 1 from public.reservations r where r.user_id = current_user_id and r.location_id = current_location_id
 and r.reservation_date <= effective_end_date and coalesce(r.end_date,r.reservation_date) >= p_reservation_date
 and r.status in ('pending','approved','arrived','completed')) into duplicate_exists;
 if duplicate_exists is true then raise exception 'You already have a reservation that overlaps this date range.'; end if;
 perform pg_advisory_xact_lock(hashtext(current_location_id::text || p_reservation_date::text || effective_end_date::text)::bigint);
 select count(*) into available_before from public.parking_slots ps where ps.location_id = current_location_id
 and ps.is_active = true and coalesce(ps.status,'available') <> 'maintenance'
 and ps.id not in (select r.slot_id from public.reservations r where r.location_id = current_location_id
 and r.reservation_date <= effective_end_date and coalesce(r.end_date,r.reservation_date) >= p_reservation_date
 and r.status in ('pending','approved','arrived') and r.slot_id is not null);
 if available_before <= 0 then raise exception 'This date range is fully booked.'; end if;
 select ps.id,coalesce(ps.slot_code,ps.slot_name) into selected_slot_id,selected_slot_code from public.parking_slots ps
 where ps.location_id = current_location_id and ps.is_active = true and coalesce(ps.status,'available') <> 'maintenance'
 and ps.id not in (select r.slot_id from public.reservations r where r.location_id = current_location_id
 and r.reservation_date <= effective_end_date and coalesce(r.end_date,r.reservation_date) >= p_reservation_date
 and r.status in ('pending','approved','arrived') and r.slot_id is not null)
 order by coalesce(ps.slot_code,ps.slot_name) limit 1;
 if selected_slot_id is null then raise exception 'No assignable parking spot is available for this date range.'; end if;
 generated_entry_otp := floor(100000 + random() * 900000)::int::text;
 generated_exit_otp := floor(100000 + random() * 900000)::int::text;
 insert into public.reservations (user_id,car_id,location_id,slot_id,reservation_date,end_date,status,otp,exit_otp,approved_at)
 values (current_user_id,p_car_id,current_location_id,selected_slot_id,p_reservation_date,effective_end_date,'approved',generated_entry_otp,generated_exit_otp,now()) returning id into new_reservation_id;
 insert into public.notifications (user_id,title,body,read) values (current_user_id,'Reservation approved',
 'Your Pali Vintage reservation from ' || p_reservation_date || ' to ' || effective_end_date || ' was auto-approved. Assigned spot: ' || selected_slot_code || '. Entry OTP: ' || generated_entry_otp || '.',false);
 return query select new_reservation_id,p_reservation_date,effective_end_date,generated_entry_otp,generated_exit_otp,'approved'::text,greatest(available_before - 1,0),selected_slot_id,selected_slot_code;
end;
$function$;

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
begin
 insert into public.profiles (id,email,full_name) values (new.id,new.email,coalesce(new.raw_user_meta_data->>'full_name',''));
 return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.is_admin(uid uuid) RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path TO 'public'
AS $function$
 select exists (select 1 from public.admin_users where user_id = uid);
$function$;

CREATE OR REPLACE FUNCTION public.rls_auto_enable() RETURNS event_trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'pg_catalog'
AS $function$
DECLARE cmd record;
BEGIN
 FOR cmd IN SELECT * FROM pg_event_trigger_ddl_commands() WHERE command_tag IN ('CREATE TABLE','CREATE TABLE AS','SELECT INTO') AND object_type IN ('table','partitioned table') LOOP
 IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
 BEGIN
 EXECUTE format('alter table if exists %s enable row level security',cmd.object_identity);
 RAISE LOG 'rls_auto_enable: enabled RLS on %',cmd.object_identity;
 EXCEPTION WHEN OTHERS THEN RAISE LOG 'rls_auto_enable: failed to enable RLS on %',cmd.object_identity;
 END;
 ELSE RAISE LOG 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)',cmd.object_identity;
 END IF;
 END LOOP;
END;
$function$;

CREATE OR REPLACE FUNCTION public.verify_pending_payment(p_payment_id uuid)
 RETURNS TABLE(payment_kind text, message text, allowed_car_count integer)
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
declare
 payment_record record; active_membership_id uuid; new_allowed_car_count integer; is_extra_car_payment boolean; admin_ok boolean;
begin
 if auth.uid() is null then raise exception 'You must be logged in as an admin.'; end if;
 select public.is_admin(auth.uid()) into admin_ok;
 if admin_ok is not true then raise exception 'Only admins can verify payments.'; end if;
 select p.* into payment_record from public.payments p where p.id = p_payment_id and p.status = 'pending_verification' for update;
 if payment_record.id is null then raise exception 'Payment not found or already verified.'; end if;
 is_extra_car_payment := payment_record.plan_name ilike '%additional%car%' or payment_record.plan_name ilike '%extra%car%' or payment_record.plan_name ilike '%car%pass%';
 if is_extra_car_payment then
 select m.id into active_membership_id from public.memberships m where m.user_id = payment_record.user_id and m.status = 'active' and (m.expiry_date is null or m.expiry_date >= current_date) order by m.created_at desc limit 1;
 if active_membership_id is null then raise exception 'Active membership required before adding another car.'; end if;
 update public.payments p set status = 'verified',verified_at = now() where p.id = payment_record.id;
 update public.memberships m set allowed_cars = coalesce(m.allowed_cars,1) + 1 where m.id = active_membership_id returning m.allowed_cars into new_allowed_car_count;
 insert into public.notifications (user_id,title,body,read) values (payment_record.user_id,'Additional car pass activated','Your ₹6,000 Additional Car Pass has been verified. You can now save ' || new_allowed_car_count || ' cars on your Aurum Park membership.',false);
 return query select 'additional_car_pass'::text,('Additional Car Pass verified. Allowed cars: ' || new_allowed_car_count)::text,new_allowed_car_count;
 return;
 end if;
 update public.payments p set status = 'verified',verified_at = now() where p.id = payment_record.id;
 insert into public.memberships (user_id,plan_name,start_date,expiry_date,status,payment_id,allowed_cars) values (payment_record.user_id,payment_record.plan_name,current_date,(current_date + interval '1 month')::date,'active',payment_record.id,1) returning allowed_cars into new_allowed_car_count;
 insert into public.notifications (user_id,title,body,read) values (payment_record.user_id,'Membership activated','Your ' || payment_record.plan_name || ' membership is active until ' || ((current_date + interval '1 month')::date)::text || '. You can save 1 car with this membership.',false);
 return query select 'membership'::text,'Membership verified and activated.'::text,new_allowed_car_count;
end;
$function$;
