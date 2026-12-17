-- 4-in-1 Classroom Helper: database setup
-- Paste all of this into Supabase > SQL Editor > New query, then click Run. Run it once.

-- 1. Tables ---------------------------------------------------------------

-- Teachers and the principal who can sign in
create table public.staff (
  id uuid primary key references auth.users on delete cascade,
  name text not null,
  role text not null check (role in ('admin', 'class_teacher', 'teacher', 'principal')),
  subject text            -- for subject teachers, e.g. 'Maths' (must match a subject in config.js)
);

-- Students. The name must match the class name in the Faces and Voices models exactly.
create table public.students (
  id bigint generated always as identity primary key,
  name text not null unique,
  roll_no text,
  class text,
  parent_contact text,
  created_at timestamptz default now()
);

-- Every attendance mark, uniform check and flag
create table public.records (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  day date not null,
  time text not null,                 -- 'HH:MM'
  session text,                       -- 'Morning' or 'Afternoon' (attendance and uniform)
  period text,                        -- subject of the period
  student_id bigint references public.students on delete cascade,
  type text not null check (type in ('attendance', 'uniform', 'flag')),
  result text not null,               -- Present / Late / Absent, uniform class, or flag class
  confidence int,                     -- AI confidence, 0 to 100
  clip_path text,                     -- 20-second clip in the 'clips' storage bucket (flags only)
  status text check (status in ('Pending', 'Correct', 'Wrong')),
  reviewed_by text,
  note text,
  voice_guess bigint references public.students on delete set null,
  voice_conf int
);
create index records_student_day on public.records (student_id, day);
create index records_day on public.records (day);

-- 2. Helpers: who is signed in --------------------------------------------

create or replace function public.my_role() returns text
language sql stable security definer set search_path = public
as $$ select case when role = 'admin' then 'class_teacher' else role end from public.staff where id = auth.uid() $$;  -- admin gets class-teacher rights

create or replace function public.my_subject() returns text
language sql stable security definer set search_path = public
as $$ select subject from public.staff where id = auth.uid() $$;

-- 3. Access rules ---------------------------------------------------------
-- Only people in the staff table can see anything.
-- Class teacher: everything. Subject teacher: add records, review flags from their own subject.
-- Principal: view only.

alter table public.staff enable row level security;
alter table public.students enable row level security;
alter table public.records enable row level security;

create policy "staff can see staff list" on public.staff
  for select to authenticated using (public.my_role() is not null);

create policy "staff can see students" on public.students
  for select to authenticated using (public.my_role() is not null);
create policy "class teacher adds students" on public.students
  for insert to authenticated with check (public.my_role() = 'class_teacher');
create policy "class teacher edits students" on public.students
  for update to authenticated using (public.my_role() = 'class_teacher');
create policy "class teacher removes students" on public.students
  for delete to authenticated using (public.my_role() = 'class_teacher');

create policy "staff can see records" on public.records
  for select to authenticated using (public.my_role() is not null);
create policy "teachers add records" on public.records
  for insert to authenticated with check (public.my_role() in ('class_teacher', 'teacher'));
create policy "class teacher corrects, period teacher reviews" on public.records
  for update to authenticated using (
    public.my_role() = 'class_teacher'
    or (public.my_role() = 'teacher' and type = 'flag' and period = public.my_subject())
  );
create policy "class teacher deletes records" on public.records
  for delete to authenticated using (public.my_role() = 'class_teacher');

-- 3b. Let signed-in users reach the tables (the rules above still decide what they see)
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.staff, public.students, public.records to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.my_role(), public.my_subject() to authenticated;
revoke all on public.staff, public.students, public.records from anon;

-- 4. Private storage for flag clips --------------------------------------

insert into storage.buckets (id, name, public) values ('clips', 'clips', false);

create policy "staff can watch clips" on storage.objects
  for select to authenticated using (bucket_id = 'clips' and public.my_role() is not null);
create policy "teachers save clips" on storage.objects
  for insert to authenticated with check (bucket_id = 'clips' and public.my_role() in ('class_teacher', 'teacher'));
create policy "class teacher deletes clips" on storage.objects
  for delete to authenticated using (bucket_id = 'clips' and public.my_role() = 'class_teacher');

-- 5. Add the staff (run AFTER creating their logins) ----------------------
-- Supabase > Authentication > Users > Add user > Create new user (email + password, tick Auto Confirm).
-- The app maker can be added with role 'admin' (same rights as the class teacher).
-- Then change the emails, names and subjects below and run only these lines:
--
-- insert into public.staff (id, name, role, subject)
-- select id, 'Mrs. Lakshmi', 'class_teacher', null from auth.users where email = 'classteacher@example.com';
--
-- insert into public.staff (id, name, role, subject)
-- select id, 'Mr. Prakash', 'teacher', 'Maths' from auth.users where email = 'maths@example.com';
--
-- insert into public.staff (id, name, role, subject)
-- select id, 'Dr. Suresh', 'principal', null from auth.users where email = 'principal@example.com';
