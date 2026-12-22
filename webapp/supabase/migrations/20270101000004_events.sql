-- Events: a series (e.g. "Peaks & Pastries") with one or more occurrences
-- (specific dates/times). Each series has exactly one access type, set at
-- creation, which drives pricing/gating in the app:
--   free_rsvp       — free for everyone, just RSVP.
--   first_one_free  — free for anyone's first visit to this series, then
--                     members go free and non-members pay drop_in_price.
--   members_go_free — non-members buy a ticket at ticket_price, members
--                     book free.
--   member_price    — everyone pays ticket_price; members pay the
--                     discounted member_price instead, plus 48h early
--                     access.
--   members_only    — non-members can't book at all.

create type public.event_access_type as enum (
  'free_rsvp',
  'first_one_free',
  'members_go_free',
  'member_price',
  'members_only'
);

create type public.event_category as enum ('move', 'work', 'eat', 'play', 'celebrate');

create type public.booking_status as enum (
  'confirmed',
  'waitlisted',
  'waitlist_offered',
  'cancelled',
  'checked_in',
  'no_show'
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  created_by uuid references public.profiles (id),

  slug text not null unique,
  title text not null,
  subtitle text,
  description text,
  category public.event_category not null,
  access_type public.event_access_type not null,
  hero_image_url text,

  location_name text,
  location_maps_url text,

  -- Pricing — meaning depends on access_type (see comment above).
  ticket_price_cents integer,
  member_price_cents integer,
  drop_in_price_cents integer,

  capacity integer not null default 20,
  cancellation_hours integer not null default 24,
  early_access_hours integer not null default 48
);

comment on column public.events.ticket_price_cents is 'Non-member ticket price for members_go_free/member_price. Null for free_rsvp/members_only.';
comment on column public.events.member_price_cents is 'Discounted price members pay under member_price. Null otherwise.';
comment on column public.events.drop_in_price_cents is 'Non-member drop-in price after their free first visit, under first_one_free.';

create table public.event_occurrences (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz,
  capacity integer, -- overrides events.capacity when set
  created_at timestamptz not null default now()
);

create index event_occurrences_event_id_idx on public.event_occurrences (event_id);
create index event_occurrences_starts_at_idx on public.event_occurrences (starts_at);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  occurrence_id uuid not null references public.event_occurrences (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  status public.booking_status not null default 'confirmed',
  qr_token uuid not null default gen_random_uuid(),
  guest_count integer not null default 0,
  is_first_visit boolean not null default false, -- true if this redeemed a first_one_free free visit
  waitlist_position integer,
  offer_expires_at timestamptz,
  booked_at timestamptz not null default now(),
  cancelled_at timestamptz,
  checked_in_at timestamptz,

  unique (occurrence_id, user_id)
);

create index bookings_occurrence_id_idx on public.bookings (occurrence_id);
create index bookings_user_id_idx on public.bookings (user_id);
create unique index bookings_qr_token_idx on public.bookings (qr_token);

alter table public.profiles add column if not exists is_member boolean not null default false;
comment on column public.profiles.is_member is 'Grounds Pass membership flag. Set manually by an admin until Phase 3 wires up real subscriptions/payments.';

alter table public.events enable row level security;
alter table public.event_occurrences enable row level security;
alter table public.bookings enable row level security;

-- Events/occurrences are public marketing content — anyone (including
-- signed-out visitors) can read them; only admins can write.
create policy "events: anyone can read"
  on public.events for select
  to anon, authenticated
  using (true);

create policy "events: admins can write"
  on public.events for all
  to authenticated
  using (exists (select 1 from public.profiles where id = auth.uid() and is_admin))
  with check (exists (select 1 from public.profiles where id = auth.uid() and is_admin));

create policy "event_occurrences: anyone can read"
  on public.event_occurrences for select
  to anon, authenticated
  using (true);

create policy "event_occurrences: admins can write"
  on public.event_occurrences for all
  to authenticated
  using (exists (select 1 from public.profiles where id = auth.uid() and is_admin))
  with check (exists (select 1 from public.profiles where id = auth.uid() and is_admin));

-- Bookings: a member manages their own; admins see/manage everyone's
-- (check-in, no-show tracking, waitlist management).
create policy "bookings: owner select"
  on public.bookings for select
  using (auth.uid() = user_id);

create policy "bookings: owner insert"
  on public.bookings for insert
  with check (auth.uid() = user_id);

create policy "bookings: owner update"
  on public.bookings for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "bookings: admin all"
  on public.bookings for all
  to authenticated
  using (exists (select 1 from public.profiles where id = auth.uid() and is_admin))
  with check (exists (select 1 from public.profiles where id = auth.uid() and is_admin));

-- Other members never get to see who else is booked via the base table
-- (no "read other rows" policy above) — the guest-list view below is the
-- only cross-member read, and it respects each person's privacy toggle.
create view public.event_guest_lists
with (security_invoker = false) as
select
  b.occurrence_id,
  p.id as user_id,
  p.first_name,
  p.photo_url,
  date_part('year', age(current_date, p.dob))::int as age
from public.bookings b
join public.profiles p on p.id = b.user_id
where b.status in ('confirmed', 'checked_in')
  and p.guest_list_visible = true;

comment on view public.event_guest_lists is 'Security-definer view: lets any signed-in member see who else is booked on an occurrence, limited to people who left guest_list_visible on.';

grant select on public.event_guest_lists to authenticated;
revoke all on public.event_guest_lists from anon;
