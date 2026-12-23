-- Replaces the single free-text "anything else for matching" field with
-- structured, individually-optional fields, plus a required public
-- "country" field (the other things people most want to see on a profile
-- at a glance: name, age, photo, country).

alter table public.profiles drop column if exists sensitive_answer;

alter table public.profiles add column if not exists country text not null;
alter table public.profiles add column if not exists sexuality text;
alter table public.profiles add column if not exists sexuality_visible boolean not null default false;
alter table public.profiles add column if not exists religion text;
alter table public.profiles add column if not exists relationship_status text;

comment on column public.profiles.sexuality is 'Optional, LGPD sensitive-category data. Private/matching-only unless sexuality_visible is true.';
comment on column public.profiles.religion is 'Optional, LGPD sensitive-category data. Always private/matching-only — no public-visibility option.';
comment on column public.profiles.relationship_status is 'Optional. Private/matching-only — no public-visibility option.';

-- Recreate the view to add country (public) and the opt-in sexuality
-- column (views can't be altered column-by-column in Postgres).
drop view if exists public.public_profiles;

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
  case when instagram_visible then instagram else null end as instagram,
  case when sexuality_visible then sexuality else null end as sexuality
from public.profiles;

comment on view public.public_profiles is 'Security-definer view: bypasses profiles RLS by design so any signed-in member can browse this public subset of every member''s profile. Only ever add columns here that are safe to show to any other member. instagram/sexuality are null unless the owner opted into showing them; religion, relationship_status, dob, whatsapp, why_joined, hoping_to_meet are never exposed here.';

grant select on public.public_profiles to authenticated;
revoke all on public.public_profiles from anon;
