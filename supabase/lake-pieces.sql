-- A lake tile's piece picked by hand (her yes, 17 Dec 20:14): where the game shows another of the shapes that fit the
-- tile's corners. x and y are the tile; piece is the name in src/data/lake-pieces.json. Removing a row gives the tile
-- back to the algorithm, which also ignores a row whose piece no longer fits the tile's corners.
create table if not exists lake_pieces (
  state_number integer not null,
  x            integer not null check (x between 0 and 1200),
  y            integer not null check (y between 0 and 1200),
  piece        text    not null check (piece ~ '^piece_[A-Za-z0-9_]+$'),
  created_by   uuid default auth.uid(),
  created_at   timestamptz not null default now(),
  primary key (state_number, x, y)
);
alter table lake_pieces enable row level security;

-- As lake_corners: everyone signed in sees it; admins and alliance leaders change it.
create policy "signed in read lake pieces" on lake_pieces for select to authenticated using (true);
create policy "leaders add lake pieces" on lake_pieces for insert to authenticated
  with check (public.is_admin() or public.leads_any_alliance());
create policy "leaders change lake pieces" on lake_pieces for update to authenticated
  using (public.is_admin() or public.leads_any_alliance()) with check (public.is_admin() or public.leads_any_alliance());
create policy "leaders remove lake pieces" on lake_pieces for delete to authenticated
  using (public.is_admin() or public.leads_any_alliance());
