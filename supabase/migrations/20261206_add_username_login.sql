-- Optional usernames: users can log in with email OR username.
alter table public.profiles add column if not exists username text;
alter table public.profiles drop constraint if exists profiles_username_format;
alter table public.profiles add constraint profiles_username_format check (username is null or username ~ '^[a-z0-9._]{3,20}$');
create unique index if not exists profiles_username_key on public.profiles (lower(username)) where username is not null;

create or replace function public.username_available(u text)
returns boolean language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from public.profiles where lower(username) = lower(trim(u)));
$$;

create or replace function public.login_email_for(u text)
returns text language sql stable security definer set search_path = '' as $$
  select au.email::text from public.profiles p join auth.users au on au.id = p.id
  where lower(p.username) = lower(trim(u)) limit 1;
$$;

revoke all on function public.username_available(text) from public;
revoke all on function public.login_email_for(text) from public;
grant execute on function public.username_available(text) to anon, authenticated;
grant execute on function public.login_email_for(text) to anon, authenticated;

create or replace function public.handle_new_user()
 returns trigger language plpgsql security definer set search_path to '' as $function$
declare
  requested_role text := lower(coalesce(new.raw_user_meta_data ->> 'role', ''));
  lat double precision := public.safe_float(new.raw_user_meta_data ->> 'current_lat');
  lng double precision := public.safe_float(new.raw_user_meta_data ->> 'current_lng');
  uname text := lower(nullif(trim(new.raw_user_meta_data ->> 'username'), ''));
begin
  if lat is null or lng is null or lat not between -90 and 90 or lng not between -180 and 180
     or lat = 'NaN'::double precision or lng = 'NaN'::double precision then
    lat := null; lng := null;
  end if;
  if uname is not null and (uname !~ '^[a-z0-9._]{3,20}$'
     or exists (select 1 from public.profiles where lower(username) = uname)) then
    uname := null;
  end if;
  insert into public.profiles (id, role, full_name, phone_number, address, current_location_label, current_lat, current_lng, username)
  values (
    new.id,
    case when requested_role = 'teacher' then 'teacher' else 'parent' end,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
             nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
             'New user'),
    nullif(trim(new.raw_user_meta_data ->> 'phone_number'), ''),
    left(nullif(trim(new.raw_user_meta_data ->> 'address'), ''), 500),
    left(nullif(trim(new.raw_user_meta_data ->> 'current_location_label'), ''), 200),
    lat, lng, uname
  );
  return new;
end $function$;
