-- Membership comes in two distinct products:
--   - "Founding Member": a one-time lifetime pass, already on sale under the
--     old static-site flow at a fixed R$699 — its price must never change
--     for people who already bought it (or future buyers while it's still
--     offered at that price).
--   - "Grounds Pass": the new recurring monthly membership — R$100/mo for
--     the first `max_early_members` signups (to reward early regulars),
--     R$130/mo after.
-- These are intentionally kept as separate tiers (not "founding" meaning
-- the same thing in both places) to avoid conflating a lifetime product
-- with a discounted-early-subscriber rate.
--
-- No real payment processor yet (no CNPJ) — checkout is manual-confirm:
-- the member sees Pix/Wise/Revolut details in the app, pays outside it,
-- taps "I've paid", and an admin confirms once the money actually lands.
-- This table tracks that lifecycle so it's a contained swap-in to real
-- automated billing later.

create table public.membership_tier_settings (
  id boolean primary key default true,
  constraint membership_tier_settings_singleton check (id),
  early_closing_at timestamptz,
  max_early_members integer not null default 20,
  early_price_cents integer not null default 10000,
  standard_price_cents integer not null default 13000,
  -- Fixed — do not change once any Founding Member has bought in at this price.
  founding_lifetime_price_cents integer not null default 69900
);

insert into public.membership_tier_settings (id) values (true) on conflict (id) do nothing;

alter table public.membership_tier_settings enable row level security;

create policy "membership_tier_settings: anyone can read"
  on public.membership_tier_settings for select
  to anon, authenticated
  using (true);

create policy "membership_tier_settings: admins can update"
  on public.membership_tier_settings for update
  to authenticated
  using (exists (select 1 from public.profiles where id = auth.uid() and is_admin))
  with check (exists (select 1 from public.profiles where id = auth.uid() and is_admin));

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  -- 'founding_lifetime' = one-time R$699 pass, never expires (current_period_end stays null).
  -- 'early' = first-20 monthly rate (R$100/mo). 'standard' = monthly rate after (R$130/mo).
  tier text not null check (tier in ('founding_lifetime', 'early', 'standard')),
  price_cents integer not null,
  status text not null default 'pending' check (status in ('pending', 'active', 'cancelled')),
  created_at timestamptz not null default now(),
  confirmed_at timestamptz,
  cancelled_at timestamptz,
  current_period_end date -- null for founding_lifetime (never renews)
);

create index memberships_user_id_idx on public.memberships (user_id);

alter table public.memberships enable row level security;

create policy "memberships: owner select"
  on public.memberships for select
  using (auth.uid() = user_id);

create policy "memberships: owner insert"
  on public.memberships for insert
  with check (auth.uid() = user_id);

create policy "memberships: owner update own cancellation"
  on public.memberships for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "memberships: admin all"
  on public.memberships for all
  to authenticated
  using (exists (select 1 from public.profiles where id = auth.uid() and is_admin))
  with check (exists (select 1 from public.profiles where id = auth.uid() and is_admin));

-- A booking awaiting manual payment confirmation still holds its spot
-- (counts toward capacity, like confirmed/checked_in) — see
-- amount_due_cents for how much the member was shown as owing.
alter table public.bookings add column if not exists amount_due_cents integer;

comment on column public.bookings.amount_due_cents is 'Set only for bookings under a paid access type; null for free bookings. Booking status is pending_payment until an admin confirms the money arrived.';
