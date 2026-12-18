-- One plan per alliance (her yes, 18 Dec 23:20): the State map is the map as it is (map 'current' and 'both'), the same
-- for everyone; each alliance's Hive is its own plan (map 'plan', plan_of its alliance) over what both maps share.
-- An alliance's R4s and R5s, and admins, change their own plan.

alter table map_elements add column if not exists plan_of text references alliances(id) on delete cascade;
create index if not exists map_elements_plan_of on map_elements (plan_of) where plan_of is not null;

-- Who may change a row: its plan's leaders, or as before for the State map.
create or replace function public.may_change_map_item(item_alliance text, item_plan text) returns boolean
  language sql stable as $$
  select public.is_admin() or case
    when item_plan is not null then public.leads_schedule_alliances(item_plan)
    when item_alliance is null then public.leads_any_alliance()
    else public.leads_schedule_alliances(item_alliance) end;
$$;
drop policy if exists "leaders place items" on map_elements;
create policy "leaders place items" on map_elements for insert to authenticated with check (public.may_change_map_item(alliance_id, plan_of));
drop policy if exists "leaders move items" on map_elements;
create policy "leaders move items" on map_elements for update to authenticated
  using (public.may_change_map_item(alliance_id, plan_of)) with check (public.may_change_map_item(alliance_id, plan_of));
drop policy if exists "leaders remove items" on map_elements;
create policy "leaders remove items" on map_elements for delete to authenticated using (public.may_change_map_item(alliance_id, plan_of));

-- One item per tile, in each map: the State map, or one alliance's plan; what both share is in every one.
create or replace function public.map_elements_one_per_tile() returns trigger
language plpgsql as $$
declare
  size integer := public.map_element_size(new.kind);
begin
  perform pg_advisory_xact_lock(hashtext('map_elements'), new.state_number);
  if exists (
    select 1 from map_elements other
    where other.state_number = new.state_number and other.id <> new.id
      and ((other.map = new.map and other.plan_of is not distinct from new.plan_of) or other.map = 'both' or new.map = 'both')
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
drop trigger if exists map_elements_one_per_tile on map_elements;
create trigger map_elements_one_per_tile before insert or update of x, y, kind, map, plan_of on map_elements
  for each row execute function map_elements_one_per_tile();

-- Import between the State map and an alliance's plan, by kind (her, 18 Dec 23:19): from the State map into the plan,
-- or from the plan onto the State map; only the alliance's own (her, 18 Dec 23:50: "our banners"). Only onto empty tiles: what is taken is skipped and given back.
create or replace function public.import_map_items(state integer, alliance text, to_plan boolean, kinds text[])
  returns table (kind text, x integer, y integer)
  language plpgsql security definer set search_path to 'public' as $$
declare one map_elements;
begin
  if not (public.is_admin() or public.leads_schedule_alliances(alliance)) then
    raise exception 'Only this alliance''s R4s and R5s import into its plan.';
  end if;
  for one in select * from map_elements e
    where e.state_number = state and split_part(e.kind, ':', 1) = any(kinds) and e.alliance_id = alliance
      and (case when to_plan then e.map = 'current' else e.map = 'plan' and e.plan_of = alliance end)
    order by e.created_at
  loop
    begin
      insert into map_elements (state_number, map, plan_of, kind, x, y, alliance_id, locked)
        values (state, case when to_plan then 'plan' else 'current' end, case when to_plan then alliance end, one.kind, one.x, one.y, one.alliance_id, false);
    exception when unique_violation then
      kind := one.kind; x := one.x; y := one.y; return next;
    end;
  end loop;
end $$;
grant execute on function public.import_map_items(integer, text, boolean, text[]) to authenticated;
