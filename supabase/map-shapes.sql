-- Locked lakes and mountains kept whole (her yes, 18 Dec 05:33-05:34): locking a lake or mountain saves it as one
-- row with its tiles, in place of one row per tile, and the map draws it as one picture. Unlocking turns it back into
-- one row per tile, to be edited. The database read 1000 rows a request and the map had grown past that, mostly water.
-- Its pieces (lake_pieces) and ice or land corners (lake_corners) stay as they are.

create table if not exists map_shapes (
  id           uuid primary key default gen_random_uuid(),
  state_number integer not null,
  kind         text not null check (kind in ('lake', 'mountain')),
  -- each tile as x * 1200 + y
  tiles        integer[] not null,
  locked_by    uuid default auth.uid(),
  locked_at    timestamptz not null default now()
);
create index if not exists map_shapes_state on map_shapes (state_number);
create index if not exists map_shapes_tiles on map_shapes using gin (tiles);
alter table map_shapes enable row level security;
-- Everyone signed in sees them; they change only through lock_shape and unlock_shape below.
drop policy if exists "signed in read the map shapes" on map_shapes;
create policy "signed in read the map shapes" on map_shapes for select to authenticated using (true);

-- A tile of a locked lake or mountain, kept whole or row by row.
create or replace function public.tile_locked(state integer, tile_x integer, tile_y integer) returns boolean
  language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from map_elements where state_number = state and locked and x = tile_x and y = tile_y and kind in ('lake', 'mountain'))
    or exists (select 1 from map_shapes where state_number = state and tiles @> array[tile_x * 1200 + tile_y]);
$$;

-- One item per tile: a locked shape's tiles are taken too.
create or replace function public.map_elements_one_per_tile() returns trigger
language plpgsql as $$
declare
  size integer := public.map_element_size(new.kind);
begin
  perform pg_advisory_xact_lock(hashtext('map_elements'), new.state_number);
  if exists (
    select 1 from map_elements other
    where other.state_number = new.state_number and other.id <> new.id
      and (other.map = new.map or other.map = 'both' or new.map = 'both')
      and other.x < new.x + size and new.x < other.x + public.map_element_size(other.kind)
      and other.y < new.y + size and new.y < other.y + public.map_element_size(other.kind)
  ) or exists (
    select 1 from map_shapes shape
    where shape.state_number = new.state_number
      and shape.tiles && array(select (new.x + dx) * 1200 + new.y + dy from generate_series(0, size - 1) dx, generate_series(0, size - 1) dy)
  ) then
    raise exception 'Another element is there.' using errcode = 'unique_violation';
  end if;
  return new;
end
$$;

-- Locks a lake or mountain whole: its rows (given by id, all of one kind), and any locked shapes it now joins, become
-- one shape. Map keepers only.
create or replace function public.lock_shape(state integer, shape_kind text, ids uuid[], joined uuid[] default '{}') returns uuid
  language plpgsql security definer set search_path to 'public' as $$
declare made uuid; found integer; all_tiles integer[];
begin
  if not public.is_map_keeper() then raise exception 'Only map keepers lock things on the map.'; end if;
  perform pg_advisory_xact_lock(hashtext('map_elements'), state);
  select count(*) into found from map_elements where id = any(ids) and state_number = state and kind = shape_kind;
  if found <> cardinality(ids) then raise exception 'These are not all % tiles of this state.', shape_kind; end if;
  select coalesce(array_agg(tile), '{}') into all_tiles from (
    select x * 1200 + y as tile from map_elements where id = any(ids)
    union select unnest(tiles) from map_shapes where id = any(joined) and state_number = state and kind = shape_kind) tiles;
  if cardinality(all_tiles) = 0 then raise exception 'Nothing to lock.'; end if;
  delete from map_shapes where id = any(joined) and state_number = state;
  delete from map_elements where id = any(ids);
  insert into map_shapes (state_number, kind, tiles) values (state, shape_kind, all_tiles) returning id into made;
  return made;
end $$;

-- Unlocks a shape: its tiles become rows again, unlocked. Map keepers, and admins (never blocked).
create or replace function public.unlock_shape(shape uuid) returns void
  language plpgsql security definer set search_path to 'public' as $$
declare one map_shapes;
begin
  if not public.passes_map_locks() then raise exception 'Only map keepers unlock things on the map.'; end if;
  delete from map_shapes where id = shape returning * into one;
  if one.id is null then return; end if;
  insert into map_elements (state_number, map, kind, x, y, locked)
    select one.state_number, 'both', one.kind, tile / 1200, tile % 1200, false from unnest(one.tiles) tile;
end $$;

grant execute on function public.lock_shape(integer, text, uuid[], uuid[]) to authenticated;
grant execute on function public.unlock_shape(uuid) to authenticated;

-- Live: shapes locked and unlocked reach every open map.
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'map_shapes') then
    alter publication supabase_realtime add table map_shapes;
  end if;
end $$;
alter table map_shapes replica identity full;
