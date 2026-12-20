-- Multiple photos per vehicle: extra photo URLs are stored in gallery_urls (the cover stays in image_url).
alter table public.vehicles
  add column if not exists gallery_urls text[] not null default '{}';

-- The public API only reads columns it has been granted (chassis_number is deliberately excluded).
grant select (gallery_urls) on public.vehicles to anon;
