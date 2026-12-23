-- Its own migration: Postgres can't always use a new enum value in the
-- same transaction that adds it, so this stays isolated from anything
-- that might reference 'pending_payment'.

alter type public.booking_status add value if not exists 'pending_payment';
