-- Castle skins picked on the Hive map (her, 19 Dec 05:23: saved once set). One row per player: the skin's name as in
-- PICTURES (castle-skin-<name>), 'plain' or 'fc' to force those castles; no row: the plain castle or, above furnace 30,
-- the FC castle. A player sets their own castles' skins; admins and map keepers set anyone's (her, 19 Dec 03:36).
create table if not exists public.castle_skins (
  player_id bigint primary key,
  skin text not null,
  set_by uuid not null default auth.uid(),
  set_at timestamptz not null default now()
);
alter table public.castle_skins enable row level security;

create or replace function public.may_set_castle_skin(player bigint) returns boolean language sql stable security definer set search_path to 'public' as $$
  -- anyone with a role on the site (admins, R4s, map keepers, any role), or the castle's own player (her, 19 Dec 06:05)
  select exists (select 1 from account_roles where account_id = auth.uid())
    or exists (select 1 from game_accounts where owner_id = auth.uid() and in_game_id = player::text);
$$;

drop policy if exists "state members read castle skins" on public.castle_skins;
create policy "state members read castle skins" on public.castle_skins for select to authenticated using (public.is_state_member());
drop policy if exists "set castle skins" on public.castle_skins;
create policy "set castle skins" on public.castle_skins for insert to authenticated with check (public.may_set_castle_skin(player_id));
drop policy if exists "change castle skins" on public.castle_skins;
create policy "change castle skins" on public.castle_skins for update to authenticated
  using (public.may_set_castle_skin(player_id)) with check (public.may_set_castle_skin(player_id));
drop policy if exists "remove castle skins" on public.castle_skins;
create policy "remove castle skins" on public.castle_skins for delete to authenticated using (public.may_set_castle_skin(player_id));
