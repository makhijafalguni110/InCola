-- Incola QA pass on Build 3. Run after 0002. Adds: stronger contact guard, Block, safer start_conversation,
-- visit requests only for visible listings, and a DB-side check that "verified" really means the 25-point checklist.

-- ---------- 1. Contact guard: normalise before matching ----------
-- Catches: separators ( . _ / ( ) * ), a leading 0 / 0091 / +91, Devanagari / Arabic-Indic / full-width digits,
-- spelled-out digits ("nine eight seven ..."), and "name at gmail dot com" / "name (at) gmail.com".
create or replace function public.contact_in_text(body text) returns boolean
language plpgsql immutable set search_path = '' as $$
declare
  t text := lower(body);
  w text;
  i int := 0;
  words text[] := array['zero','one','two','three','four','five','six','seven','eight','nine'];
begin
  t := translate(t, '०१२३४५६७८९٠١٢٣٤٥٦٧٨٩０１２３４５６７８９', '012345678901234567890123456789');
  -- spelled-out digits become digits so "nine8765four3210" is seen as a number
  foreach w in array words loop
    t := regexp_replace(t, w, i::text, 'g');
    i := i + 1;
  end loop;
  -- join digits split by up to 3 separator characters
  t := regexp_replace(t, '(?<=[0-9])[-. _/()*]{1,3}(?=[0-9])', '', 'g');
  if t ~ '(^|[^0-9])((\+|00)?91|0)?[6-9][0-9]{9}([^0-9]|$)' then return true; end if;
  if t ~ '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}' then return true; end if;
  -- "name at gmail dot com", "name (at) gmail.com", "name [at] gmail [dot] com"
  if t ~ '[a-z0-9._-]+ *[[({]? *at *[])}]? *[a-z0-9-]+ *[[({]? *dot *[])}]? *[a-z]{2,}' then return true; end if;
  if t ~ '[a-z0-9._-]+ *[[({] *at *[])}] *[a-z0-9-]+\.[a-z]{2,}' then return true; end if;
  return false;
end $$;

create or replace function public.guard_message_contacts() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if public.contact_in_text(new.body) and not public.both_revealed(new.conversation_id) then
    raise exception 'CONTACT_MASKED: phone numbers and emails stay hidden until you both agree to share contact details';
  end if;
  return new;
end $$;

-- ---------- 2. Block ----------
create table public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
alter table public.blocks enable row level security;
create policy "blocks_select_own" on public.blocks for select to authenticated using (blocker_id = (select auth.uid()));
create policy "blocks_insert_own" on public.blocks for insert to authenticated with check (blocker_id = (select auth.uid()));
create policy "blocks_delete_own" on public.blocks for delete to authenticated using (blocker_id = (select auth.uid()));

-- True when either person has blocked the other. Security definer: the blocked person must not be able to read the table.
create or replace function public.is_blocked_between(x uuid, y uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.blocks b
    where (b.blocker_id = x and b.blocked_id = y) or (b.blocker_id = y and b.blocked_id = x))
$$;
revoke all on function public.is_blocked_between(uuid, uuid) from public, anon;
grant execute on function public.is_blocked_between(uuid, uuid) to authenticated;

-- A blocked person cannot send messages to the person who blocked them.
create or replace function public.guard_blocked_messages() returns trigger
language plpgsql security definer set search_path = '' as $$
declare c public.conversations; other uuid;
begin
  select * into c from public.conversations where id = new.conversation_id;
  if found then
    other := case when c.a = new.sender_id then c.b else c.a end;
    if exists (select 1 from public.blocks where blocker_id = other and blocked_id = new.sender_id) then
      raise exception 'BLOCKED: you cannot message this person';
    end if;
  end if;
  return new;
end $$;
create trigger messages_guard_blocked before insert on public.messages
  for each row execute function public.guard_blocked_messages();

-- Blocked people disappear from matches (both directions).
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
    and not public.is_blocked_between((select auth.uid()), p.id)
$$;
revoke all on function public.match_candidates() from public, anon;
grant execute on function public.match_candidates() to authenticated;

-- The blocker no longer sees the conversation in their list.
create or replace function public.my_conversations()
returns table (id uuid, a uuid, b uuid, listing_id uuid, created_at timestamptz, other_id uuid, other_first_name text)
language sql stable security definer set search_path = '' as $$
  select c.id, c.a, c.b, c.listing_id, c.created_at,
         o.id, split_part(trim(o.full_name), ' ', 1)
  from public.conversations c
  join public.profiles o on o.id = case when c.a = (select auth.uid()) then c.b else c.a end
  where (select auth.uid()) in (c.a, c.b)
    and not exists (select 1 from public.blocks b where b.blocker_id = (select auth.uid()) and b.blocked_id = o.id)
  order by c.created_at desc
$$;
revoke all on function public.my_conversations() from public, anon;
grant execute on function public.my_conversations() to authenticated;

-- ---------- 3. start_conversation: no blocked pairs, only discoverable people / live-listing hosts / existing chats ----------
create or replace function public.start_conversation(other uuid, listing uuid default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); lo uuid; hi uuid; cid uuid; ok boolean;
begin
  if me is null then raise exception 'Not signed in'; end if;
  if other is null or other = me then raise exception 'Invalid conversation partner'; end if;
  if not exists (select 1 from public.profiles where id = other) then raise exception 'Unknown user'; end if;
  if public.is_blocked_between(me, other) then raise exception 'You cannot message this person'; end if;
  lo := least(me, other); hi := greatest(me, other);
  select id into cid from public.conversations where a = lo and b = hi;
  if cid is not null then return cid; end if;
  ok := exists (select 1 from public.profiles p where p.id = other and p.discoverable)
     or (listing is not null and exists (select 1 from public.listings l
          where l.id = listing and l.host_profile_id = other and l.status = 'live' and l.verified_at is not null));
  if not ok then raise exception 'You cannot message this person'; end if;
  if listing is not null and not exists (select 1 from public.listings l where l.id = listing and l.host_profile_id = other) then
    listing := null;
  end if;
  insert into public.conversations (a, b, listing_id) values (lo, hi, listing)
    on conflict (a, b) do nothing;
  select id into cid from public.conversations where a = lo and b = hi;
  return cid;
end $$;
revoke all on function public.start_conversation(uuid, uuid) from public, anon;
grant execute on function public.start_conversation(uuid, uuid) to authenticated;

-- ---------- 4. Visit requests only for listings the user can actually see ----------
drop policy "visits_insert_own" on public.visit_requests;
create policy "visits_insert_own" on public.visit_requests for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'new'
    and length(preferred_time) <= 200 and (note is null or length(note) <= 1000)
    and exists (select 1 from public.listings l where l.id = listing_id));  -- listings RLS applies: live+verified, or admin

-- ---------- 5. "Verified" must mean the whole checklist (25 ticks) ----------
create or replace function public.guard_listing_verified() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.verified_at is not null and (tg_op = 'INSERT' or new.verified_at is distinct from old.verified_at) then
    if new.checklist is null or jsonb_typeof(new.checklist) <> 'object'
       or (select count(*) from jsonb_each(new.checklist) e where e.value = 'true'::jsonb) < 25 then
      raise exception 'A listing can only be marked verified with all 25 checklist items ticked';
    end if;
  end if;
  return new;
end $$;
create trigger listings_guard_verified before insert or update on public.listings
  for each row execute function public.guard_listing_verified();
