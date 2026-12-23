-- Instagram handle: collected at sign-up, but only shown on a member's
-- public profile if they opt in via instagram_visible (defaults off, since
-- "not everyone wants to put it publicly").

alter table public.profiles add column if not exists instagram text;
alter table public.profiles add column if not exists instagram_visible boolean not null default false;

-- Recreate the view to add the opt-in instagram column (views can't be
-- altered column-by-column in Postgres).
drop view if exists public.public_profiles;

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
  guest_list_visible,
  case when instagram_visible then instagram else null end as instagram
from public.profiles;

comment on view public.public_profiles is 'Security-definer view: bypasses profiles RLS by design so any signed-in member can browse this public subset of every member''s profile. Only ever add columns here that are safe to show to any other member. instagram is null unless the owner opted in via instagram_visible.';

grant select on public.public_profiles to authenticated;
revoke all on public.public_profiles from anon;
