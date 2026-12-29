-- Which teacher passed which free course.
create table public.course_completions (
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  course_id text not null,
  score int not null check (score between 0 and 20),
  completed_at timestamptz not null default now(),
  primary key (teacher_id, course_id)
);
alter table public.course_completions enable row level security;
create policy "own completions read" on public.course_completions for select to authenticated
  using (teacher_id = (select auth.uid()) or public.is_admin());
create policy "own completions add" on public.course_completions for insert to authenticated
  with check (teacher_id = (select auth.uid()));
create policy "own completions update" on public.course_completions for update to authenticated
  using (teacher_id = (select auth.uid())) with check (teacher_id = (select auth.uid()));
grant select, insert, update on public.course_completions to authenticated;
