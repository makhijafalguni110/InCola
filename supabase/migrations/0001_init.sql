-- Incola Build 1: profiles + lifestyle answers. RLS on; owner-only access.
-- consent_at records DPDP Act 2023 consent (set when the user ticks the consent box).

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('seeker_flat','seeker_flatmate','seeker_both','room_host','owner')),
  occupation text not null check (occupation in ('student','professional','other')),
  gender text null,
  flatmate_gender_pref text null,
  budget_min int,
  budget_max int,
  preferred_sectors text[] not null default '{}',
  move_in_month date null,
  phone_e164 text null,
  phone_verified boolean not null default false,
  bio text null,
  consent_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (budget_min is null or budget_max is null or budget_min <= budget_max)
);

create table public.lifestyle_answers (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  answers jsonb not null, -- { [questionId]: optionId }
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger lifestyle_answers_updated_at before update on public.lifestyle_answers
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.lifestyle_answers enable row level security;

create policy "profiles_select_own" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "answers_select_own" on public.lifestyle_answers
  for select to authenticated using (user_id = (select auth.uid()));
create policy "answers_insert_own" on public.lifestyle_answers
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "answers_update_own" on public.lifestyle_answers
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- No delete policies and no anon access: nothing is publicly readable.
-- Matching will later use a SECURITY DEFINER function that returns only non-contact fields.
-- NOTE: phone_verified is client-writable for now because OTP is demo-only.
-- When a real SMS provider is added, move verification to a server-side function
-- and revoke update on phone_verified/phone_e164 from clients.
