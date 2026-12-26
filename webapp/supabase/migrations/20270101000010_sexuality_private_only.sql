-- Sexuality stays private/matching-only, like religion and relationship
-- status — no public-visibility option after all.

-- Drop the view before the column it depends on, then recreate it.
drop view if exists public.public_profiles;

alter table public.profiles drop column if exists sexuality_visible;

comment on column public.profiles.sexuality is 'Optional, LGPD sensitive-category data. Private/matching-only — no public-visibility option.';

create view public.public_profiles
with (security_invoker = false) as
select
  id,
  first_name,
  photo_url,
  date_part('year', age(current_date, dob))::int as age,
  country,
  brings_to_rio,
  how_long_in_rio,
  interests,
  language_en,
  language_pt,
  bio,
  guest_list_visible,
  case when instagram_visible then instagram else null end as instagram
from public.profiles;

comment on view public.public_profiles is 'Security-definer view: bypasses profiles RLS by design so any signed-in member can browse this public subset of every member''s profile. Only ever add columns here that are safe to show to any other member. instagram is null unless the owner opted into showing it; sexuality, religion, relationship_status, dob, whatsapp, why_joined, hoping_to_meet are never exposed here.';

grant select on public.public_profiles to authenticated;
revoke all on public.public_profiles from anon;
