-- Incola Builds 2+3: verified listings, shortlists, visit requests, reports, matching, masked chat.
-- Run after 0001_init.sql. Every table has RLS. No contact details live on listings.

alter table public.profiles add column is_admin boolean not null default false;      -- founders only
alter table public.profiles add column discoverable boolean not null default true;   -- appear in flatmate matches

-- Clients must never be able to make themselves admin (profiles_update_own would otherwise allow it).
-- Changes made from the SQL editor (auth.uid() is null) are allowed: that is how a founder is promoted.
create or replace function public.guard_is_admin() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (select auth.uid()) is not null then
    if tg_op = 'INSERT' then
      new.is_admin := false;
    elsif new.is_admin is distinct from old.is_admin then
      raise exception 'is_admin cannot be changed from the app';
    end if;
  end if;
  return new;
end $$;
create trigger profiles_guard_is_admin before insert or update on public.profiles
  for each row execute function public.guard_is_admin();

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select is_admin from public.profiles where id = (select auth.uid())), false)
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- listings ----------
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  host_profile_id uuid null references public.profiles(id) on delete set null, -- null = owner managed by founders
  kind text not null check (kind in ('room_in_flat','whole_flat')),
  sector text not null,
  locality text not null,
  title text not null,
  description text not null,
  rent int not null check (rent > 0),
  deposit_months numeric not null check (deposit_months >= 0),
  maintenance int not null check (maintenance >= 0),
  maintenance_payer text not null check (maintenance_payer in ('tenant','owner','included')),
  electricity_rule text not null check (electricity_rule in ('meter','per_unit','included')),
  electricity_rate numeric null,
  electricity_estimate int not null check (electricity_estimate >= 0),
  water text not null,
  internet text not null,
  cook_maid text not null,
  lock_in_months int not null check (lock_in_months >= 0),
  notice_days int not null check (notice_days >= 0),
  room_size_sqft int not null check (room_size_sqft > 0),
  furnishing text not null check (furnishing in ('unfurnished','semi','full')),
  gender_pref text not null check (gender_pref in ('women','men','any')),
  available_from date not null,
  photos text[] not null default '{}',
  brokerage int not null default 0 check (brokerage = 0),
  verified_at timestamptz null,
  verified_by text null,
  verification_expires_at timestamptz null,
  checklist jsonb null,
  status text not null default 'draft' check (status in ('draft','live','hidden')),
  confirmed_available_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index listings_sector_idx on public.listings (sector);
create trigger listings_updated_at before update on public.listings
  for each row execute function public.set_updated_at();
alter table public.listings enable row level security;

-- Public: only live, verified, unexpired and recently confirmed listings (solutions.md section 2.3).
create policy "listings_public_live" on public.listings
  for select to anon, authenticated
  using (status = 'live' and verified_at is not null
         and verification_expires_at > now()
         and confirmed_available_at > now() - interval '30 days');
create policy "listings_admin_select" on public.listings for select to authenticated using (public.is_admin());
create policy "listings_admin_insert" on public.listings for insert to authenticated with check (public.is_admin());
create policy "listings_admin_update" on public.listings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- shortlists ----------
create table public.shortlists (
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('listing','profile')),
  target_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (user_id, target_type, target_id)
);
alter table public.shortlists enable row level security;
create policy "shortlists_select_own" on public.shortlists for select to authenticated using (user_id = (select auth.uid()));
create policy "shortlists_insert_own" on public.shortlists for insert to authenticated with check (user_id = (select auth.uid()));
create policy "shortlists_delete_own" on public.shortlists for delete to authenticated using (user_id = (select auth.uid()));

-- ---------- visit requests ----------
create table public.visit_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  preferred_time text not null,
  note text null,
  status text not null default 'new' check (status in ('new','called','done')),
  created_at timestamptz not null default now()
);
alter table public.visit_requests enable row level security;
create policy "visits_insert_own" on public.visit_requests for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'new');
create policy "visits_select_own_or_admin" on public.visit_requests for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());
create policy "visits_admin_update" on public.visit_requests for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- reports ----------
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('listing','profile')),
  target_id uuid not null,
  reason text not null check (length(reason) between 1 and 1000),
  created_at timestamptz not null default now()
);
alter table public.reports enable row level security;
create policy "reports_insert_own" on public.reports for insert to authenticated with check (reporter_id = (select auth.uid()));
create policy "reports_admin_select" on public.reports for select to authenticated using (public.is_admin());

-- ---------- conversations, messages, contact reveals ----------
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  a uuid not null references public.profiles(id) on delete cascade,
  b uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid null references public.listings(id) on delete set null,
  created_at timestamptz not null default now(),
  check (a < b),            -- ordered pair, so (a,b) and (b,a) are the same conversation
  unique (a, b)
);
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index messages_conv_idx on public.messages (conversation_id, created_at);
create table public.contact_reveals (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.contact_reveals enable row level security;

create or replace function public.is_participant(cid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.conversations c
    where c.id = cid and (select auth.uid()) in (c.a, c.b))
$$;
revoke all on function public.is_participant(uuid) from public;
grant execute on function public.is_participant(uuid) to authenticated;

create policy "conv_select_participant" on public.conversations for select to authenticated
  using ((select auth.uid()) in (a, b));
-- Conversations are created only through start_conversation().

create policy "msg_select_participant" on public.messages for select to authenticated
  using (public.is_participant(conversation_id));
create policy "msg_insert_participant" on public.messages for insert to authenticated
  with check (sender_id = (select auth.uid()) and public.is_participant(conversation_id));

create policy "reveal_select_participant" on public.contact_reveals for select to authenticated
  using (public.is_participant(conversation_id));
create policy "reveal_insert_own" on public.contact_reveals for insert to authenticated
  with check (user_id = (select auth.uid()) and public.is_participant(conversation_id));

-- True when both participants of the conversation have agreed to share contact details.
create or replace function public.both_revealed(cid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select (select count(distinct r.user_id) from public.contact_reveals r
          join public.conversations c on c.id = r.conversation_id
          where r.conversation_id = cid and r.user_id in (c.a, c.b)) = 2
$$;
revoke all on function public.both_revealed(uuid) from public;
grant execute on function public.both_revealed(uuid) to authenticated;

-- Anti-leakage + safety: no phone numbers or emails in messages until both people agree.
-- Raises CONTACT_MASKED, which the app turns into a friendly message.
create or replace function public.guard_message_contacts() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (new.body ~ '(^|[^0-9])(\+?91[ -]*)?[6-9]([ -]*[0-9]){9}([^0-9]|$)'
      or new.body ~* '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}')
     and not public.both_revealed(new.conversation_id) then
    raise exception 'CONTACT_MASKED: phone numbers and emails stay hidden until you both agree to share contact details';
  end if;
  return new;
end $$;
create trigger messages_guard_contacts before insert on public.messages
  for each row execute function public.guard_message_contacts();

-- ---------- security-definer functions (never expose phone numbers directly) ----------
create or replace function public.match_candidates()
returns table (
  id uuid, first_name text, occupation text, role text, preferred_sectors text[],
  budget_min int, budget_max int, gender text, flatmate_gender_pref text, answers jsonb
)
language sql stable security definer set search_path = '' as $$
  select p.id, split_part(trim(p.full_name), ' ', 1), p.occupation, p.role, p.preferred_sectors,
         p.budget_min, p.budget_max, p.gender, p.flatmate_gender_pref, la.answers
  from public.profiles p
  join public.lifestyle_answers la on la.user_id = p.id and la.completed_at is not null
  where p.discoverable and p.id <> (select auth.uid()) and (select auth.uid()) is not null
$$;
revoke all on function public.match_candidates() from public, anon;
grant execute on function public.match_candidates() to authenticated;

create or replace function public.revealed_contact(conversation_id uuid) returns text
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); c public.conversations; other uuid; phone text;
begin
  select * into c from public.conversations where id = conversation_id;
  if not found or me is null or me not in (c.a, c.b) then return null; end if;
  if not public.both_revealed(conversation_id) then return null; end if;
  other := case when c.a = me then c.b else c.a end;
  select phone_e164 into phone from public.profiles where id = other;
  return phone;
end $$;
revoke all on function public.revealed_contact(uuid) from public, anon;
grant execute on function public.revealed_contact(uuid) to authenticated;

create or replace function public.start_conversation(other uuid, listing uuid default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); lo uuid; hi uuid; cid uuid;
begin
  if me is null then raise exception 'Not signed in'; end if;
  if other is null or other = me then raise exception 'Invalid conversation partner'; end if;
  if not exists (select 1 from public.profiles where id = other) then raise exception 'Unknown user'; end if;
  lo := least(me, other); hi := greatest(me, other);
  insert into public.conversations (a, b, listing_id) values (lo, hi, listing)
    on conflict (a, b) do nothing;
  select id into cid from public.conversations where a = lo and b = hi;
  return cid;
end $$;
revoke all on function public.start_conversation(uuid, uuid) from public, anon;
grant execute on function public.start_conversation(uuid, uuid) to authenticated;

-- Conversation list with the other person's FIRST NAME only (profiles are owner-only under RLS).
create or replace function public.my_conversations()
returns table (id uuid, a uuid, b uuid, listing_id uuid, created_at timestamptz, other_id uuid, other_first_name text)
language sql stable security definer set search_path = '' as $$
  select c.id, c.a, c.b, c.listing_id, c.created_at,
         o.id, split_part(trim(o.full_name), ' ', 1)
  from public.conversations c
  join public.profiles o on o.id = case when c.a = (select auth.uid()) then c.b else c.a end
  where (select auth.uid()) in (c.a, c.b)
  order by c.created_at desc
$$;
revoke all on function public.my_conversations() from public, anon;
grant execute on function public.my_conversations() to authenticated;

-- ---------- realtime ----------
alter publication supabase_realtime add table public.messages;
