-- SvS Preparation's title appointments (Roxanne, 23-24 Dec 2026; src/ui/svs-prep.ts). Per preparation week (its
-- Monday): the R4s' settings (the day of each buff, the Vice President on Training day), each account's application
-- (what it has, its calculator's plans, its comments, the spots it applied for per list) and the confirmed spots.
-- A list is a day and a title: 'mon|vp', 'tue|vp', 'thu|moe', 'thu|vp'. A spot is a half hour of the day, 0 to 47 (UTC).
-- Everyone signed in reads everything; a player changes only his own accounts' applications; admins change the settings
-- and the confirmed spots, and can change any application; a player can give up his own confirmed spot (her, 24 Dec:
-- "They can cancel by themselves after they were confirmed").

create table if not exists svs_prep_settings (
  prep_date         date primary key,                       -- the preparation's Monday
  construction_day  text not null default 'mon' check (construction_day in ('mon', 'tue')),
  research_day      text not null default 'mon' check (research_day in ('mon', 'tue')),
  vp_training       boolean not null default false,
  updated_by        uuid default auth.uid() references accounts (id) on delete set null,
  updated_at        timestamptz not null default now()
);

create table if not exists svs_prep_applications (
  id            bigint generated always as identity primary key,
  prep_date     date not null,
  player_id     text not null,                              -- the in-game ID applying
  player_name   text not null default '',
  alliance_tag  text not null default '',
  account_id    uuid not null default auth.uid() references accounts (id) on delete cascade,
  amounts       jsonb not null default '{}'::jsonb,         -- days of speedups, items, training speed, troops to promote
  plans         jsonb not null default '{}'::jsonb,         -- the calculator: per buff, whether it is open and its rows
  comments      jsonb not null default '{}'::jsonb,         -- per day: 'mon', 'tue', 'thu'
  spots         jsonb not null default '{}'::jsonb,         -- per list: { "mon|vp": [24, 25] }
  updated_at    timestamptz not null default now(),
  unique (prep_date, player_id)
);

create table if not exists svs_prep_confirmed (
  prep_date     date not null,
  list          text not null check (list in ('mon|vp', 'tue|vp', 'thu|moe', 'thu|vp')),
  spot          integer not null check (spot between 0 and 47),
  player_id     text not null,
  player_name   text not null default '',
  alliance_tag  text not null default '',
  confirmed_by  uuid default auth.uid() references accounts (id) on delete set null,
  confirmed_at  timestamptz not null default now(),
  primary key (prep_date, list, spot)
);

alter table svs_prep_settings enable row level security;
alter table svs_prep_applications enable row level security;
alter table svs_prep_confirmed enable row level security;

drop policy if exists "signed in read" on svs_prep_settings;
create policy "signed in read" on svs_prep_settings for select to authenticated using (true);
drop policy if exists "admins write" on svs_prep_settings;
create policy "admins write" on svs_prep_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "signed in read" on svs_prep_applications;
create policy "signed in read" on svs_prep_applications for select to authenticated using (true);
drop policy if exists "players apply for their accounts" on svs_prep_applications;
create policy "players apply for their accounts" on svs_prep_applications for insert to authenticated
  with check (public.is_admin() or public.owns_game_account(player_id));
drop policy if exists "players change their applications" on svs_prep_applications;
create policy "players change their applications" on svs_prep_applications for update to authenticated
  using (public.is_admin() or public.owns_game_account(player_id)) with check (public.is_admin() or public.owns_game_account(player_id));
drop policy if exists "players take back their applications" on svs_prep_applications;
create policy "players take back their applications" on svs_prep_applications for delete to authenticated
  using (public.is_admin() or public.owns_game_account(player_id));

drop policy if exists "signed in read" on svs_prep_confirmed;
create policy "signed in read" on svs_prep_confirmed for select to authenticated using (true);
drop policy if exists "admins confirm" on svs_prep_confirmed;
create policy "admins confirm" on svs_prep_confirmed for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "players give up their spots" on svs_prep_confirmed;
create policy "players give up their spots" on svs_prep_confirmed for delete to authenticated using (public.owns_game_account(player_id));

create or replace function public.svs_prep_touch() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists svs_prep_applications_touch on svs_prep_applications;
create trigger svs_prep_applications_touch before update on svs_prep_applications for each row execute function public.svs_prep_touch();
drop trigger if exists svs_prep_settings_touch on svs_prep_settings;
create trigger svs_prep_settings_touch before update on svs_prep_settings for each row execute function public.svs_prep_touch();

-- Applications an R4 turned down, per spot (her, 25 Dec 17:58: "Add the reject button"): the same shape as the confirmed
-- spots. The player's application stays; for that spot it no longer counts.
create table if not exists svs_prep_rejected (
  prep_date     date not null,
  list          text not null check (list in ('mon|vp', 'tue|vp', 'thu|moe', 'thu|vp')),
  spot          integer not null check (spot between 0 and 47),
  player_id     text not null,
  rejected_by   uuid default auth.uid() references accounts (id) on delete set null,
  rejected_at   timestamptz not null default now(),
  primary key (prep_date, list, spot, player_id)
);
-- What the R4 wrote for the player when turning the application down (her, 25 Dec 2026: "Keep the rejection comment").
alter table svs_prep_rejected add column if not exists reason text;
alter table svs_prep_rejected enable row level security;
drop policy if exists "signed in read" on svs_prep_rejected;
create policy "signed in read" on svs_prep_rejected for select to authenticated using (true);
drop policy if exists "admins reject" on svs_prep_rejected;
create policy "admins reject" on svs_prep_rejected for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Each player's inbox (her, 25 Dec 16:48: "each user will have like an inbox and they need to get the notifications
-- there. For now, no notifications from the app to their phone, but in the app"): one row per notice, for an in-game ID.
-- kind says what happened ('prep-confirmed', 'prep-removed', 'prep-rejected'); details holds what it is about.
create table if not exists player_inbox (
  id          bigint generated always as identity primary key,
  player_id   text not null,
  kind        text not null,
  details     jsonb not null default '{}'::jsonb,
  created_by  uuid default auth.uid() references accounts (id) on delete set null,
  created_at  timestamptz not null default now(),
  read_at     timestamptz
);
create index if not exists player_inbox_player on player_inbox (player_id, created_at desc);
alter table player_inbox enable row level security;
drop policy if exists "players read their notices" on player_inbox;
create policy "players read their notices" on player_inbox for select to authenticated using (public.owns_game_account(player_id) or public.is_admin());
drop policy if exists "admins write notices" on player_inbox;
create policy "admins write notices" on player_inbox for insert to authenticated with check (public.is_admin());
drop policy if exists "players mark their notices read" on player_inbox;
create policy "players mark their notices read" on player_inbox for update to authenticated using (public.owns_game_account(player_id)) with check (public.owns_game_account(player_id));

-- A player who gives up his own confirmed spot: every admin is told in his inbox (her, 25 Dec 22:41). Players cannot
-- write notices themselves ("admins write notices"), so the database writes them when the row is deleted by its own player.
create or replace function public.tell_admins_spot_cancelled() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  -- Everyone who runs Preparation is told, each once, on their main account (Roxanne, 27 Dec 18:28): admins, state and
  -- battle managers and the R4s, not only the owner and admins. The one who cancelled is not told. The name still says
  -- admins.
  if public.owns_game_account(old.player_id) then
    insert into player_inbox (player_id, kind, details, created_by)
    select g.in_game_id, 'prep-cancelled',
      jsonb_build_object('prep_date', old.prep_date, 'list', old.list, 'spot', old.spot, 'player', old.player_id, 'name', old.player_name),
      auth.uid()
    from game_accounts g
    where g.kind = 'main' and g.owner_id <> auth.uid()
      and exists (select 1 from account_roles r where r.account_id = g.owner_id and r.role in ('owner', 'admin', 'state_manager', 'battle_manager', 'alliance_manager'));
  end if;
  return old;
end $$;
drop trigger if exists svs_prep_confirmed_cancelled on public.svs_prep_confirmed;
create trigger svs_prep_confirmed_cancelled after delete on public.svs_prep_confirmed
  for each row execute function public.tell_admins_spot_cancelled();

-- 27 Dec: Preparation is run by the R4s too, not only admins. This replaces the "admins ..." rules above.
-- Who runs the SvS Preparation lists: confirm, reject, add an appointment, the buff settings and the notices that go
-- with them. Admins and every R4 of the state, whatever the alliance, with the state and battle managers (Roxanne,
-- 27 Dec 18:00: "All our R4s should be able to see that from all alliances"; 18:01: "all are for the R4s"). The same
-- people who plan the forts; the page checks it with managesPreparation().
create or replace function public.manages_preparation() returns boolean language sql stable as $$
  select public.plans_forts();
$$;

drop policy if exists "admins write" on svs_prep_settings;
drop policy if exists "preparation managers write" on svs_prep_settings;
create policy "preparation managers write" on svs_prep_settings for all to authenticated using (public.manages_preparation()) with check (public.manages_preparation());

drop policy if exists "players apply for their accounts" on svs_prep_applications;
create policy "players apply for their accounts" on svs_prep_applications for insert to authenticated
  with check (public.manages_preparation() or public.owns_game_account(player_id));
drop policy if exists "players change their applications" on svs_prep_applications;
create policy "players change their applications" on svs_prep_applications for update to authenticated
  using (public.manages_preparation() or public.owns_game_account(player_id)) with check (public.manages_preparation() or public.owns_game_account(player_id));
drop policy if exists "players take back their applications" on svs_prep_applications;
create policy "players take back their applications" on svs_prep_applications for delete to authenticated
  using (public.manages_preparation() or public.owns_game_account(player_id));

drop policy if exists "admins confirm" on svs_prep_confirmed;
drop policy if exists "preparation managers confirm" on svs_prep_confirmed;
create policy "preparation managers confirm" on svs_prep_confirmed for all to authenticated using (public.manages_preparation()) with check (public.manages_preparation());

drop policy if exists "admins reject" on svs_prep_rejected;
drop policy if exists "preparation managers reject" on svs_prep_rejected;
create policy "preparation managers reject" on svs_prep_rejected for all to authenticated using (public.manages_preparation()) with check (public.manages_preparation());

drop policy if exists "admins write notices" on player_inbox;
drop policy if exists "preparation managers write notices" on player_inbox;
create policy "preparation managers write notices" on player_inbox for insert to authenticated with check (public.manages_preparation());

-- A player's picture as the Preparation export can draw it (Roxanne, 27 Dec 19:19: "Why are the pictures from the export
-- not the actual pictures, only stand-ins?"). The game's picture server sends a picture without the permission a
-- browser needs to copy it into a downloadable image, so the database fetches it and hands it over as a data address.
-- Only for those who export (manages_preparation), and only addresses on the game's own picture server.
create or replace function public.player_picture(address text) returns text
language plpgsql security definer set search_path to 'public' as $$
declare answer admin_tools.http_response;
begin
  if not public.manages_preparation() then
    raise exception 'Only those who run the Preparation lists may fetch a picture';
  end if;
  -- The players' own pictures, and the game's default ones, which Whiteout Stats keeps on its own site.
  if address is null or (address !~ '^https://gof-formal-avatar\.akamaized\.net/avatar/[0-9]{4}/[0-9]{2}/[0-9]{2}/[A-Za-z0-9_-]+\.(png|jpg|jpeg|webp)$'
      and address !~ '^https://api\.whiteoutstats\.com/assets/icons/[A-Za-z0-9_-]+\.(png|jpg|jpeg|webp)$') then
    return null;
  end if;
  answer := admin_tools.http_get(address);
  if answer.status <> 200 or answer.content_type not like 'image/%' then
    return null;
  end if;
  return 'data:' || split_part(answer.content_type, ';', 1) || ';base64,' || translate(encode(admin_tools.text_to_bytea(answer.content), 'base64'), E'\n', '');
end $$;
