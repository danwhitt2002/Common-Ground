-- Global on/off switch for members' early-access booking window. Off by
-- default (launching with zero members, there's no one to give an early
-- window to yet). When turned on, a non-member can't book an occurrence
-- until events.early_access_hours have passed since it was created
-- (event_occurrences.created_at already exists) — members can always
-- book right away.
alter table public.membership_tier_settings
  add column early_access_enabled boolean not null default false;
