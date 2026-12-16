-- The Hive map's placed items (her yes, 15 Dec 15:32): one row per item placed on the state map. The kind is the
-- picture's name (banner-dvl-yellow, alliance-coal-mine, facility-3, fortress, ...); x and y are its bottom tile, as
-- the game gives coordinates. A banner belongs to an alliance; its territory is worked out on the page, first placed
-- first served. The map is 'current' (where things are now) or 'plan'; water, mountains, mills, facilities and forts
-- are the same on every map ('both').
create table if not exists map_elements (
  id           uuid primary key default gen_random_uuid(),
  state_number integer not null,
  map          text not null default 'current' check (map in ('current', 'plan', 'both')),
  kind         text not null,
  x            integer not null check (x between 0 and 1199),
  y            integer not null check (y between 0 and 1199),
  alliance_id  text references alliances (id) on delete set null,
  created_by   uuid default auth.uid(),
  created_at   timestamptz not null default now()
);
create index if not exists map_elements_state on map_elements (state_number);
alter table map_elements enable row level security;

-- Everyone signed in sees the map; admins and alliance leaders place, move and remove. An alliance's items only its
-- own leaders (or those of its main alliance, for an academy or a connected alliance).
create policy "signed in read the map" on map_elements for select to authenticated using (true);
create policy "leaders place items" on map_elements for insert to authenticated
  with check (public.is_admin() or (case when alliance_id is null then public.leads_any_alliance() else public.leads_schedule_alliances(alliance_id) end));
create policy "leaders move items" on map_elements for update to authenticated
  using (public.is_admin() or (case when alliance_id is null then public.leads_any_alliance() else public.leads_schedule_alliances(alliance_id) end))
  with check (public.is_admin() or (case when alliance_id is null then public.leads_any_alliance() else public.leads_schedule_alliances(alliance_id) end));
create policy "leaders remove items" on map_elements for delete to authenticated
  using (public.is_admin() or (case when alliance_id is null then public.leads_any_alliance() else public.leads_schedule_alliances(alliance_id) end));
