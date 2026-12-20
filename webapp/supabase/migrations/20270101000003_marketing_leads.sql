-- Emails collected from the first-visit "join the tribe" popup, before
-- someone becomes a member. Write-only from the client: nobody can read
-- these back except via the Supabase dashboard / service role (admin export).

create table public.marketing_leads (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.marketing_leads enable row level security;

create policy "marketing_leads: anyone can subscribe"
  on public.marketing_leads for insert
  to anon, authenticated
  with check (true);
