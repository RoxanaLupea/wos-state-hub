-- Locks on the Hive map (her, 18 Dec 00:43-01:26): what all maps share - lakes, mountains, facilities, forts,
-- strongholds, resources - can be locked so a finished piece of work is not spoiled. A lake or mountain locks whole
-- (every tile joined to it). Map keepers (the owner and the map_keeper role: her and Tif, more as she adds them) lock
-- and unlock; admins are never blocked (the site gives them a warning); anyone else asks to unlock (map_unlock_requests).

-- The role, given in the Roles card.
alter table account_roles drop constraint if exists account_roles_role_check;
alter table account_roles add constraint account_roles_role_check check (role = any (array['member', 'alliance_manager',
  'state_manager', 'battle_manager', 'admin', 'owner', 'state_comparer', 'fort_planner', 'rules_editor', 'trial_admin', 'map_keeper']));

create or replace function public.is_map_keeper() returns boolean language sql stable as $$
  select public.has_any_role(array['owner', 'map_keeper']);
$$;
-- Who a lock does not stop: map keepers, and admins (never blocked, her 16 Dec 22:49).
create or replace function public.passes_map_locks() returns boolean language sql stable as $$
  select public.has_any_role(array['owner', 'admin', 'map_keeper']);
$$;

alter table map_elements add column if not exists locked boolean not null default false;

-- Map keepers may lock and unlock anything, leaders of an alliance or not.
drop policy if exists "map keepers lock items" on map_elements;
create policy "map keepers lock items" on map_elements for update to authenticated using (public.is_map_keeper()) with check (public.is_map_keeper());

-- Is tile x, y of a locked lake or mountain (or covered by a locked element)?
create or replace function public.tile_locked(state integer, tile_x integer, tile_y integer) returns boolean
  language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from map_elements where state_number = state and locked and x = tile_x and y = tile_y and kind in ('lake', 'mountain'));
$$;

create or replace function public.keep_map_locks() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if public.passes_map_locks() then return coalesce(new, old); end if;
  if tg_op = 'INSERT' then
    if new.locked then raise exception 'Only map keepers lock things on the map.'; end if;
    -- water or a mountain touching a locked one would change its shore
    if new.kind in ('lake', 'mountain') and (public.tile_locked(new.state_number, new.x + 1, new.y) or public.tile_locked(new.state_number, new.x - 1, new.y)
      or public.tile_locked(new.state_number, new.x, new.y + 1) or public.tile_locked(new.state_number, new.x, new.y - 1)) then
      raise exception 'This touches a locked %. Ask a map keeper to unlock it.', case when new.kind = 'lake' then 'lake' else 'mountain' end;
    end if;
    return new;
  end if;
  if old.locked then raise exception 'This is locked. Ask a map keeper to unlock it.'; end if;
  if tg_op = 'UPDATE' and new.locked then raise exception 'Only map keepers lock things on the map.'; end if;
  return coalesce(new, old);
end $$;
drop trigger if exists keep_map_locks on map_elements;
create trigger keep_map_locks before insert or update or delete on map_elements for each row execute function public.keep_map_locks();

-- A locked lake's pieces (lake_pieces: tile x, y) and corners (lake_corners: corner x, y, between tiles x-1..x, y-1..y).
create or replace function public.keep_lake_locks() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare one record := coalesce(new, old);
begin
  if public.passes_map_locks() then return coalesce(new, old); end if;
  if tg_table_name = 'lake_pieces' then
    if public.tile_locked(one.state_number, one.x, one.y) then raise exception 'This lake is locked. Ask a map keeper to unlock it.'; end if;
  elsif public.tile_locked(one.state_number, one.x, one.y) or public.tile_locked(one.state_number, one.x - 1, one.y)
    or public.tile_locked(one.state_number, one.x, one.y - 1) or public.tile_locked(one.state_number, one.x - 1, one.y - 1) then
    raise exception 'This lake is locked. Ask a map keeper to unlock it.';
  end if;
  return coalesce(new, old);
end $$;
drop trigger if exists keep_lake_locks on lake_pieces;
create trigger keep_lake_locks before insert or update or delete on lake_pieces for each row execute function public.keep_lake_locks();
drop trigger if exists keep_lake_locks on lake_corners;
create trigger keep_lake_locks before insert or update or delete on lake_corners for each row execute function public.keep_lake_locks();

-- Asking to unlock: anyone signed in asks for a locked thing (one of its tiles), map keepers see every request and
-- answer it; the one who asked sees their own.
create table if not exists map_unlock_requests (
  id uuid primary key default gen_random_uuid(),
  state_number integer not null,
  x integer not null,
  y integer not null,
  kind text not null,
  asked_by uuid not null default auth.uid(),
  asked_at timestamptz not null default now(),
  answer text check (answer in ('approved', 'declined')),
  answered_by uuid,
  answered_at timestamptz
);
alter table map_unlock_requests enable row level security;
drop policy if exists "ask to unlock" on map_unlock_requests;
create policy "ask to unlock" on map_unlock_requests for insert to authenticated with check (asked_by = auth.uid() and answer is null);
drop policy if exists "see unlock requests" on map_unlock_requests;
create policy "see unlock requests" on map_unlock_requests for select to authenticated using (asked_by = auth.uid() or public.is_map_keeper());
drop policy if exists "answer unlock requests" on map_unlock_requests;
create policy "answer unlock requests" on map_unlock_requests for update to authenticated using (public.is_map_keeper()) with check (public.is_map_keeper());

-- Her and Tif (Tif's account: the one that drew the lakes, 260ca978).
insert into account_roles (account_id, role) select '260ca978-26d5-44db-83da-a3447717c4cb', 'map_keeper'
  where not exists (select 1 from account_roles where account_id = '260ca978-26d5-44db-83da-a3447717c4cb' and role = 'map_keeper');
