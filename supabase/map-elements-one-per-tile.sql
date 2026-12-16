-- One item per tile on the Hive map (her yes, 16 Dec 18:54): no item may cover a tile another item already covers on
-- the same view ('both' items are on every view). A banner placed five times in one second (16 Dec, X:728 Y:478) got
-- past the page's own check; the database now refuses it, one writer at a time per state. A city's corner may share a
-- tile with a banner (her, 18:53): cities are not map_elements, so this does not touch them.
create or replace function public.map_element_size(kind text) returns integer
language sql immutable as $$
  select case
    when kind = 'banner' or kind in ('mountain', 'lake') then 1
    when kind like 'hq%' or kind like 'bear-trap%' or kind like 'facility-%' then 3
    when kind like 'alliance-%' then 2
    when kind like 'fortress%' or kind like 'stronghold%' then 6
    else 1 end
$$;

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
  ) then
    raise exception 'Another element is there.' using errcode = 'unique_violation';
  end if;
  return new;
end
$$;

drop trigger if exists map_elements_one_per_tile on map_elements;
create trigger map_elements_one_per_tile before insert or update of x, y, kind, map on map_elements
  for each row execute function public.map_elements_one_per_tile();
