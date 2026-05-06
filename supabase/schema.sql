create extension if not exists pgcrypto;

create table if not exists public.cores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  label text,
  period_start date not null,
  period_end date not null,
  result_goal text,
  goal_type text not null default 'none' check (goal_type in ('time', 'frequency', 'none')),
  target_minutes integer,
  target_frequency_per_week integer,
  status text not null default 'active' check (status in ('active', 'completed', 'archived')),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  core_id uuid references public.cores(id) on delete set null,
  title text not null,
  duration_minutes integer not null check (duration_minutes > 0),
  focus_level integer not null check (focus_level between 1 and 10),
  note text,
  record_type text not null check (record_type in ('timer', 'manual')),
  started_at timestamp with time zone,
  ended_at timestamp with time zone,
  recorded_at timestamp with time zone default now(),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  core_id uuid not null references public.cores(id) on delete cascade,
  achievement_status text not null check (
    achievement_status in ('achieved', 'partially_achieved', 'not_achieved')
  ),
  review_note text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  unique (user_id, core_id)
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_cores_updated_at on public.cores;
create trigger set_cores_updated_at
before update on public.cores
for each row execute function public.set_updated_at();

drop trigger if exists set_sessions_updated_at on public.sessions;
create trigger set_sessions_updated_at
before update on public.sessions
for each row execute function public.set_updated_at();

drop trigger if exists set_reviews_updated_at on public.reviews;
create trigger set_reviews_updated_at
before update on public.reviews
for each row execute function public.set_updated_at();

alter table public.cores enable row level security;
alter table public.sessions enable row level security;
alter table public.reviews enable row level security;

drop policy if exists "Users can read own cores" on public.cores;
create policy "Users can read own cores"
on public.cores for select
using (auth.uid() = user_id);

drop policy if exists "Users can insert own cores" on public.cores;
create policy "Users can insert own cores"
on public.cores for insert
with check (auth.uid() = user_id);

drop policy if exists "Users can update own cores" on public.cores;
create policy "Users can update own cores"
on public.cores for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can delete own cores" on public.cores;
create policy "Users can delete own cores"
on public.cores for delete
using (auth.uid() = user_id);

drop policy if exists "Users can read own sessions" on public.sessions;
create policy "Users can read own sessions"
on public.sessions for select
using (auth.uid() = user_id);

drop policy if exists "Users can insert own sessions" on public.sessions;
create policy "Users can insert own sessions"
on public.sessions for insert
with check (
  auth.uid() = user_id and
  (
    core_id is null or
    exists (
      select 1 from public.cores
      where cores.id = sessions.core_id and cores.user_id = auth.uid()
    )
  )
);

drop policy if exists "Users can update own sessions" on public.sessions;
create policy "Users can update own sessions"
on public.sessions for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can delete own sessions" on public.sessions;
create policy "Users can delete own sessions"
on public.sessions for delete
using (auth.uid() = user_id);

drop policy if exists "Users can read own reviews" on public.reviews;
create policy "Users can read own reviews"
on public.reviews for select
using (auth.uid() = user_id);

drop policy if exists "Users can insert own reviews" on public.reviews;
create policy "Users can insert own reviews"
on public.reviews for insert
with check (
  auth.uid() = user_id and
  exists (
    select 1 from public.cores
    where cores.id = reviews.core_id and cores.user_id = auth.uid()
  )
);

drop policy if exists "Users can update own reviews" on public.reviews;
create policy "Users can update own reviews"
on public.reviews for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create index if not exists cores_user_status_idx on public.cores(user_id, status);
create index if not exists sessions_user_recorded_idx on public.sessions(user_id, recorded_at desc);
create index if not exists sessions_core_idx on public.sessions(core_id);
