-- Every lake of the map, from WOS Nerds (her yes, 18 Dec 22:30-23:20; data/captures/wos-nerds-map.md).
-- A lake is one shape with its tiles, locked or not. Tiles are never added or taken away: only its look (lake_pieces,
-- lake_corners) changes, and locking finishes it. Map keepers lock and unlock; admins and the owner too (never blocked).

alter table map_shapes add column if not exists locked boolean not null default true;
alter table map_shapes alter column locked_by drop default;

-- Only a locked shape's tiles count as locked.
create or replace function public.tile_locked(state integer, tile_x integer, tile_y integer) returns boolean
  language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from map_elements where state_number = state and locked and x = tile_x and y = tile_y and kind in ('lake', 'mountain'))
    or exists (select 1 from map_shapes where state_number = state and locked and tiles @> array[tile_x * 1200 + tile_y]);
$$;

-- Locks or unlocks a shape; it stays one shape either way.
create or replace function public.set_shape_locked(shape uuid, lock boolean) returns void
  language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.passes_map_locks() then raise exception 'Only map keepers lock and unlock lakes.'; end if;
  update map_shapes set locked = lock,
    locked_by = case when lock then auth.uid() else null end,
    locked_at = case when lock then now() else locked_at end
  where id = shape;
end $$;
grant execute on function public.set_shape_locked(uuid, boolean) to authenticated;

-- Unlocking keeps the shape whole now (was: back to one row per tile).
create or replace function public.unlock_shape(shape uuid) returns void
  language sql security definer set search_path to 'public' as $$
  select public.set_shape_locked(shape, false);
$$;
