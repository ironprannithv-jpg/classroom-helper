-- Third Eye: update for a database that was made before the haircut check, and before faces, the uniform and voices were learned
-- Paste all of this into Supabase > SQL Editor > New query, then click Run. Run it once. Nothing that is saved gets lost.

alter table public.students add column if not exists rule text check (rule in ('Boy', 'Girl'));      -- which haircut rule counts for this student
alter table public.students add column if not exists hair_ok boolean not null default false;         -- excused from the haircut check

-- The picture of a haircut or shoe flag is deleted as soon as a teacher has marked the flag
drop policy if exists "teachers delete haircut and shoe pictures" on storage.objects;
create policy "teachers delete haircut and shoe pictures" on storage.objects
  for delete to authenticated using (bucket_id = 'clips' and name like '%-look.jpg' and public.my_role() in ('class_teacher', 'teacher'));

-- What the app has learned: numbers made from photos of the faces and of the uniform, and from voices. The photos and recordings themselves are not kept
create table if not exists public.samples (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  kind text not null check (kind in ('face', 'uniform', 'voice')),
  student_id bigint references public.students on delete cascade,   -- whose face or voice. Deleted together with the student
  label text,                                                        -- the uniform: who wears it, and what is missing. The voice: aloud or whispered
  data text not null
);
alter table public.samples enable row level security;
drop policy if exists "teachers can use what was learned" on public.samples;
create policy "teachers can use what was learned" on public.samples
  for select to authenticated using (public.my_role() in ('class_teacher', 'teacher'));
drop policy if exists "class teacher teaches the app" on public.samples;
create policy "class teacher teaches the app" on public.samples
  for insert to authenticated with check (public.my_role() = 'class_teacher');
drop policy if exists "class teacher deletes what was learned" on public.samples;
create policy "class teacher deletes what was learned" on public.samples
  for delete to authenticated using (public.my_role() = 'class_teacher');
revoke all on public.samples from anon;
grant select, insert, delete on public.samples to authenticated;
grant usage, select on all sequences in schema public to authenticated;
