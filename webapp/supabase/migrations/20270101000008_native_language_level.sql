-- Adds "native" as its own language level, distinct from "fluent".

alter table public.profiles drop constraint if exists profiles_language_en_check;
alter table public.profiles add constraint profiles_language_en_check
  check (language_en in ('native', 'fluent', 'conversational', 'basic'));

alter table public.profiles drop constraint if exists profiles_language_pt_check;
alter table public.profiles add constraint profiles_language_pt_check
  check (language_pt in ('native', 'fluent', 'conversational', 'basic'));
