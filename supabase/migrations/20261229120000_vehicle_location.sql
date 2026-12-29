-- The address of the showroom where the car stands, as written in site_settings.address. Empty means unknown.
alter table public.vehicles
  add column if not exists location text check (char_length(location) <= 300);
