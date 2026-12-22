-- Lets admins list/manage every member's profile for the admin panel
-- (assigning membership, setting admin status, etc). The public/private
-- split still holds for everyone else — this only widens access for
-- is_admin accounts.

create policy "profiles: admin select"
  on public.profiles for select
  to authenticated
  using (exists (select 1 from public.profiles self where self.id = auth.uid() and self.is_admin));

create policy "profiles: admin update"
  on public.profiles for update
  to authenticated
  using (exists (select 1 from public.profiles self where self.id = auth.uid() and self.is_admin))
  with check (exists (select 1 from public.profiles self where self.id = auth.uid() and self.is_admin));
