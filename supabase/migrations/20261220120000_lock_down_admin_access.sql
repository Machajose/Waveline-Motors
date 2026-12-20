-- Waveline Motors: restrict writes to real admins, hide drafts and chassis numbers from the public.
--
-- BEFORE RUNNING:
--   1. Supabase dashboard > Authentication > Users: make sure the ONLY users listed are real admins
--      (delete any you do not recognise). Everyone listed when this script runs becomes an admin.
--   2. Authentication > Sign In / Providers: turn OFF "Allow new users to sign up".
--
-- Safe to run more than once. Run the whole script in the SQL Editor.

-- ---------------------------------------------------------------------------
-- 1. Admin list + helper
-- ---------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admin_users enable row level security;  -- no policies: not reachable from the API

insert into public.admin_users (user_id)
select id from auth.users
on conflict do nothing;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Remove every existing policy on the app tables, then recreate them
-- ---------------------------------------------------------------------------
do $$
declare p record;
begin
  for p in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('manufacturers', 'vehicles', 'vehicle_images', 'articles', 'terms_sections', 'rate_limits')
  loop
    execute format('drop policy %I on %I.%I', p.policyname, p.schemaname, p.tablename);
  end loop;
end $$;

alter table public.manufacturers   enable row level security;
alter table public.vehicles        enable row level security;
alter table public.articles        enable row level security;
alter table public.terms_sections  enable row level security;
alter table public.rate_limits     enable row level security;  -- only the service role (Edge Functions) uses it

-- manufacturers: public read, admin write
create policy "manufacturers read"   on public.manufacturers for select using (true);
create policy "manufacturers insert" on public.manufacturers for insert to authenticated with check (public.is_admin());
create policy "manufacturers update" on public.manufacturers for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "manufacturers delete" on public.manufacturers for delete to authenticated using (public.is_admin());

-- vehicles: public sees published only, admin sees and writes everything
create policy "vehicles read"   on public.vehicles for select using (is_published = true or public.is_admin());
create policy "vehicles insert" on public.vehicles for insert to authenticated with check (public.is_admin());
create policy "vehicles update" on public.vehicles for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "vehicles delete" on public.vehicles for delete to authenticated using (public.is_admin());

-- articles: public sees published only
create policy "articles read"   on public.articles for select using (is_published = true or public.is_admin());
create policy "articles insert" on public.articles for insert to authenticated with check (public.is_admin());
create policy "articles update" on public.articles for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "articles delete" on public.articles for delete to authenticated using (public.is_admin());

-- terms_sections: public read, admin write
create policy "terms read"   on public.terms_sections for select using (true);
create policy "terms insert" on public.terms_sections for insert to authenticated with check (public.is_admin());
create policy "terms update" on public.terms_sections for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "terms delete" on public.terms_sections for delete to authenticated using (public.is_admin());

-- vehicle_images (only if the table exists)
do $$
begin
  if to_regclass('public.vehicle_images') is not null then
    execute 'alter table public.vehicle_images enable row level security';
    execute 'create policy "vehicle_images read"   on public.vehicle_images for select using (true)';
    execute 'create policy "vehicle_images insert" on public.vehicle_images for insert to authenticated with check (public.is_admin())';
    execute 'create policy "vehicle_images update" on public.vehicle_images for update to authenticated using (public.is_admin()) with check (public.is_admin())';
    execute 'create policy "vehicle_images delete" on public.vehicle_images for delete to authenticated using (public.is_admin())';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 3. Hide chassis_number from the public (anonymous) API
--    The website never reads it; the admin (logged in) still can.
--    NOTE: if you add new vehicle columns later, also run:
--      grant select (new_column) on public.vehicles to anon;
-- ---------------------------------------------------------------------------
revoke select on public.vehicles from anon;

do $$
declare cols text;
begin
  select string_agg(quote_ident(column_name), ', ' order by ordinal_position)
  into cols
  from information_schema.columns
  where table_schema = 'public' and table_name = 'vehicles' and column_name <> 'chassis_number';

  execute format('grant select (%s) on public.vehicles to anon', cols);
end $$;

-- ---------------------------------------------------------------------------
-- 4. Storage: anyone can view images, only admins can upload, change or delete
-- ---------------------------------------------------------------------------
do $$
declare p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and (coalesce(qual, '') ilike '%vehicle-images%' or coalesce(with_check, '') ilike '%vehicle-images%')
  loop
    execute format('drop policy %I on storage.objects', p.policyname);
  end loop;
end $$;

create policy "vehicle-images public read"
  on storage.objects for select
  using (bucket_id = 'vehicle-images');

create policy "vehicle-images admin insert"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'vehicle-images' and public.is_admin());

create policy "vehicle-images admin update"
  on storage.objects for update to authenticated
  using (bucket_id = 'vehicle-images' and public.is_admin())
  with check (bucket_id = 'vehicle-images' and public.is_admin());

create policy "vehicle-images admin delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'vehicle-images' and public.is_admin());

-- ---------------------------------------------------------------------------
-- 5. Check: these are the accounts that now have admin rights
-- ---------------------------------------------------------------------------
select u.email, u.created_at
from public.admin_users a
join auth.users u on u.id = a.user_id
order by u.created_at;
