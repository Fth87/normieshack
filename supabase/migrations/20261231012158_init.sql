-- Soal bawaan ada di src/lib/catalog. problem_id berisi slug soal bawaan atau id custom_problems.

create table public.custom_problems (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  track text not null check (track in ('algoritma', 'sql', 'ml', 'rag', 'teori')),
  level text not null check (level in ('E', 'M', 'H')),
  url text check (url ~ '^https?://' and char_length(url) <= 2000),
  prompt text not null default '' check (char_length(prompt) <= 20000),
  created_at timestamptz not null default now()
);
create index custom_problems_user_id_idx on public.custom_problems (user_id);

-- Hasil terakhir tiap soal yang selesai, beserta jadwal pengulangannya.
create table public.attempts (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  problem_id text not null check (char_length(problem_id) <= 200),
  outcome text not null check (outcome in ('self', 'hint', 'solution')),
  key_idea text not null default '' check (char_length(key_idea) <= 1000),
  solved_on date not null,
  step smallint not null,
  next_review date,
  reviewed_on date[] not null default '{}',
  primary key (user_id, problem_id)
);

-- Satu baris per soal per hari. Hari terhitung walau soalnya belum selesai.
create table public.activities (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  problem_id text not null check (char_length(problem_id) <= 200),
  -- Waktu mencoba sendiri, lalu waktu mempelajari dan menulis ulang solusi.
  minutes smallint check (minutes between 1 and 999),
  study_minutes smallint check (study_minutes between 1 and 999),
  -- Kosong berarti belum selesai hari itu.
  outcome text check (outcome in ('self', 'hint', 'solution')),
  created_at timestamptz not null default now(),
  primary key (user_id, day, problem_id)
);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- Terisi berarti catatan ini adalah solusi soal itu, satu per soal.
  problem_id text check (char_length(problem_id) <= 200),
  title text not null default '' check (char_length(title) <= 300),
  content jsonb not null,
  excerpt text not null default '' check (char_length(excerpt) <= 200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, problem_id)
);
create index notes_user_id_updated_at_idx on public.notes (user_id, updated_at desc);

alter table public.custom_problems enable row level security;
alter table public.attempts enable row level security;
alter table public.activities enable row level security;
alter table public.notes enable row level security;

create policy "own rows" on public.custom_problems for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own rows" on public.attempts for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own rows" on public.activities for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own rows" on public.notes for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.custom_problems, public.attempts, public.activities, public.notes from anon, authenticated;
grant select, insert, update, delete on public.custom_problems, public.attempts, public.activities, public.notes to authenticated;
