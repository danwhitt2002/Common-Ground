-- Profile photos are required at sign-up — no blank-profile-photo members.

alter table public.profiles alter column photo_url set not null;
