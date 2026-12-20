create table if not exists public.terms_sections (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.terms_sections enable row level security;

drop policy if exists "terms public read" on public.terms_sections;
create policy "terms public read" on public.terms_sections for select using (true);

drop policy if exists "terms admin insert" on public.terms_sections;
create policy "terms admin insert" on public.terms_sections for insert to authenticated with check (true);

drop policy if exists "terms admin update" on public.terms_sections;
create policy "terms admin update" on public.terms_sections for update to authenticated using (true) with check (true);

drop policy if exists "terms admin delete" on public.terms_sections;
create policy "terms admin delete" on public.terms_sections for delete to authenticated using (true);

insert into public.terms_sections (title, body, sort_order)
select * from (values
  ('Introduction', 'Welcome to Waveline Motors. By using this website you agree to these terms.', 1),
  ('Vehicle Listings', 'Listings are provided for information. Prices and availability may change without notice.', 2),
  ('Contact', 'For questions about these terms, contact us through the Contact page.', 3)
) as v(title, body, sort_order)
where not exists (select 1 from public.terms_sections);
