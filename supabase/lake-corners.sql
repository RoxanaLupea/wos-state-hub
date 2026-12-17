-- Lake corners turned to land by hand (her yes, 17 Dec 15:01). A lake's pieces come from its tiles' corners: a corner
-- is ice when the 4 tiles round it are water. Where the game has more land than that, she picks a fitting piece for a
-- tile and its corners that the piece shows as land are saved here; the tiles sharing them follow. x and y are the
-- corner: the bottom point of tile x, y. Removing a row gives the corner back to the algorithm.
create table if not exists lake_corners (
  state_number integer not null,
  x            integer not null check (x between 0 and 1200),
  y            integer not null check (y between 0 and 1200),
  created_by   uuid default auth.uid(),
  created_at   timestamptz not null default now(),
  primary key (state_number, x, y)
);
alter table lake_corners enable row level security;

-- As water itself (map_elements): everyone signed in sees it; admins and alliance leaders change it.
create policy "signed in read lake corners" on lake_corners for select to authenticated using (true);
create policy "leaders add lake corners" on lake_corners for insert to authenticated
  with check (public.is_admin() or public.leads_any_alliance());
create policy "leaders remove lake corners" on lake_corners for delete to authenticated
  using (public.is_admin() or public.leads_any_alliance());

-- A corner can also be turned to ice by hand (her, 18 Dec 00:58): where it sits between 2 water tiles across it, as the
-- game's neck between 759:547 and 760:548. ice false: turned to land (every row before this); true: turned to ice.
alter table lake_corners add column if not exists ice boolean not null default false;
