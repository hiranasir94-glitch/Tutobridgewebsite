-- Online-teacher features: intro video, free demo times, private Zoom link.
-- Additive only. Apply BEFORE deploying the matching website code.
alter table public.teacher_profiles
  add column if not exists intro_video_url text
    check (intro_video_url is null or (char_length(intro_video_url) <= 300
      and intro_video_url ~* '^https://(www\.|m\.)?(youtube\.com|youtu\.be|drive\.google\.com)/[^[:space:]]+$')),
  add column if not exists demo_times text[] not null default '{}'
    check (cardinality(demo_times) <= 6 and char_length(array_to_string(demo_times, '')) <= 360);

grant select (intro_video_url, demo_times) on public.teacher_profiles to anon, authenticated;
grant insert (intro_video_url, demo_times), update (intro_video_url, demo_times) on public.teacher_profiles to authenticated;

-- Row-level security already limits a booking to its parent, its teacher and the admin.
alter table public.bookings
  add column if not exists class_link text
    check (class_link is null or (char_length(class_link) <= 500
      and class_link ~* '^https://([a-z0-9-]+\.)?zoom\.us/[^[:space:]]+$'));

grant select (class_link), update (class_link) on public.bookings to authenticated;
