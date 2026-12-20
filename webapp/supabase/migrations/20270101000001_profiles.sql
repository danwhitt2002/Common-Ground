-- Profiles: one row per member, 1:1 with auth.users.
-- Public/private split is enforced below with RLS + a security-definer
-- view, not just hidden in the UI (per LGPD: why_joined, hoping_to_meet,
-- and the optional sensitive_answer are matching-only and never shown on
-- a member's public profile).

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Public fields (visible to other signed-in members via public_profiles below).
  first_name text not null,
  photo_url text,
  brings_to_rio text[] not null default '{}',
  how_long_in_rio text,
  interests text[] not null default '{}',
  language_en text check (language_en in ('fluent', 'conversational', 'basic')),
  language_pt text check (language_pt in ('fluent', 'conversational', 'basic')),
  bio text,
  guest_list_visible boolean not null default true,

  -- Private fields: matching-only, never exposed to other members.
  dob date not null,
  whatsapp text,
  why_joined text[] not null default '{}',
  hoping_to_meet text[] not null default '{}',
  sensitive_answer text,
  sensitive_consent boolean not null default false,

  -- Account-level.
  marketing_opt_in boolean not null default false,
  is_admin boolean not null default false,

  constraint profiles_min_age check (dob <= (current_date - interval '18 years'))
);

comment on column public.profiles.dob is 'Full date of birth. Private — never selected directly by anyone but the owner; public_profiles exposes only the computed age.';
comment on column public.profiles.why_joined is 'Private, matching-only.';
comment on column public.profiles.hoping_to_meet is 'Private, matching-only.';
comment on column public.profiles.sensitive_answer is 'Optional, LGPD-consented (see sensitive_consent). Private, matching-only.';

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

alter table public.profiles enable row level security;

-- Owners can read and write their own full row (all fields, public and private).
create policy "profiles: owner select"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles: owner insert"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles: owner update"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- No delete policy: accounts are deactivated, not deleted, by admins (added in a later phase).

-- Other members never get direct table access to private columns — the
-- view below is the only way to read someone else's profile, and it
-- deliberately omits dob/whatsapp/why_joined/hoping_to_meet/sensitive_answer.
revoke all on public.profiles from authenticated, anon;
grant select, insert, update on public.profiles to authenticated;

create view public.public_profiles
with (security_invoker = false) as
select
  id,
  first_name,
  photo_url,
  date_part('year', age(current_date, dob))::int as age,
  brings_to_rio,
  how_long_in_rio,
  interests,
  language_en,
  language_pt,
  bio,
  guest_list_visible
from public.profiles;

comment on view public.public_profiles is 'Security-definer view: bypasses profiles RLS by design so any signed-in member can browse this public subset of every member''s profile. Only ever add columns here that are safe to show to any other member.';

grant select on public.public_profiles to authenticated;
revoke all on public.public_profiles from anon;
