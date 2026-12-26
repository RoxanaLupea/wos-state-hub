-- Signing in with an in-game ID (or a username) and a password, for players who do not want to use Discord or Google
-- (Roxanne, 26 Dec 2026). The server function supabase/functions/password-login does the signing in; these tables and
-- functions are its own: nothing here can be read or called from the site's page. Safe to run again.
--
-- * The password is kept by Supabase's own sign-in, scrambled, under a made-up address nobody is shown, so the only way
--   in is through the function, which counts the wrong tries (50 an hour for each account, her number).
-- * One recovery code per account, kept scrambled, used once.
-- * "Ask an admin": the admins get a notice, one of them makes a code on the site and sends it to the account in the
--   game's chat. Only the account's player can read it there, which is the proof it is his.

create table if not exists public.password_logins (
  account_id     uuid primary key references public.accounts (id) on delete cascade,
  in_game_id     text not null unique,                      -- the ID signed up with
  username       text,
  sign_in_email  text not null unique,                      -- made up, never shown
  recovery_hash  text not null,
  created_at     timestamptz not null default now()
);
create unique index if not exists password_logins_username on public.password_logins (lower(username));

-- Each try, kept for an hour: 'account:<id>' for signing in and codes, 'visitor:<scrambled address>' for the rest.
create table if not exists public.login_tries (
  id        bigint generated always as identity primary key,
  about     text not null,
  tried_at  timestamptz not null default now()
);
create index if not exists login_tries_about on public.login_tries (about, tried_at);

create table if not exists public.login_help_requests (
  id            bigint generated always as identity primary key,
  account_id    uuid not null references public.accounts (id) on delete cascade,
  in_game_id    text not null,
  asked_at      timestamptz not null default now(),
  code_hash     text,
  code_made_at  timestamptz,
  code_made_by  uuid references public.accounts (id) on delete set null,
  closed_at     timestamptz,
  kind          text not null default 'password' check (kind in ('password', 'link'))   -- a new password, or an ID moved to the asker
);
create unique index if not exists login_help_one_open on public.login_help_requests
  (account_id, kind, (case when kind = 'link' then in_game_id else '' end)) where closed_at is null;

alter table public.password_logins enable row level security;
alter table public.login_tries enable row level security;
alter table public.login_help_requests enable row level security;
revoke all on public.password_logins, public.login_tries, public.login_help_requests from anon, authenticated;
grant select, insert, update, delete on public.password_logins, public.login_tries, public.login_help_requests to service_role;

-- Counts a try; false once there were too many in the last hour. Counted before it is checked, so tries sent together
-- count too; login_try_was_right takes back one that was right.
create or replace function public.login_try(try_about text, most integer) returns bigint
language plpgsql security definer set search_path to 'public' as $$
declare made bigint;
begin
  perform pg_advisory_xact_lock(hashtext(try_about));
  delete from login_tries where tried_at < now() - interval '1 hour';
  if (select count(*) from login_tries where about = try_about) >= most then return null; end if;
  insert into login_tries (about) values (try_about) returning id into made;
  return made;
end $$;

create or replace function public.login_try_was_right(try_id bigint) returns void
language sql security definer set search_path to 'public' as $$ delete from login_tries where id = try_id $$;

-- The password account behind what was typed: a username, or the in-game ID of any of its accounts.
create or replace function public.login_find(typed text) returns table (account_id uuid, sign_in_email text, recovery_hash text)
language sql stable security definer set search_path to 'public' as $$
  select l.account_id, l.sign_in_email, l.recovery_hash from password_logins l
  where l.account_id = coalesce(
    (select g.owner_id from game_accounts g where g.in_game_id = typed),
    (select one.account_id from password_logins one where one.in_game_id = typed),
    (select one.account_id from password_logins one where lower(one.username) = lower(typed)));
$$;

-- What the site knows about an ID: 'free', 'password' (signs in with a password), or how its account signs in.
create or replace function public.login_id_state(player text) returns text
language sql stable security definer set search_path to 'public', 'auth' as $$
  select coalesce(
    (select case when exists (select 1 from password_logins l where l.account_id = g.owner_id) then
        case when g.kind = 'main' then 'password' else 'not-main' end
      else coalesce((select string_agg(distinct i.provider, ',') from auth.identities i where i.user_id = g.owner_id), 'other') end
      from game_accounts g where g.in_game_id = player),
    (select 'password' from password_logins where in_game_id = player),
    'free');
$$;

-- The name, picture and the rest of an ID, from the copy the site keeps, or asked from the API. Used by the site's own
-- search (signed in) and by Sign up (not signed in yet).
create or replace function admin_tools.look_up_player(player_number bigint) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare
  stored jsonb;
  answer jsonb;
begin
  select data->'player' into stored from game_players where player_id = player_number;
  if stored is null or stored->>'nick_name' is null then
    begin
      answer := admin_tools.api_get('/players/' || player_number || '?include=base', 6000);
    exception when others then
      return null;
    end;
    insert into game_players (player_id, state_number, alliance_tag, data, read_at, game_read_at, refresh_asked_at)
      values (player_number, (answer->'player'->>'kid')::integer, answer->'player'->'alliance'->>'abbr', answer,
        now() - interval '61 minutes', admin_tools.game_read_time(answer), now())
      on conflict (player_id) do update set data = excluded.data, game_read_at = excluded.game_read_at,
        read_at = least(game_players.read_at, excluded.read_at), refresh_asked_at = now();
    stored := answer->'player';
  end if;
  return jsonb_build_object('name', stored->>'nick_name', 'avatar', stored->>'avatar_url',
    'state', (stored->>'kid')::integer, 'alliance', stored->'alliance'->>'abbr', 'furnace', (stored->>'furnace_level')::integer,
    'power', nullif(stored->>'power', '')::numeric);
end $$;
revoke all on function admin_tools.look_up_player(bigint) from public, anon, authenticated;

create or replace function public.look_up_game_account(player_number bigint) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null then raise exception 'Sign in to look up an account.'; end if;
  return admin_tools.look_up_player(player_number);
end $$;

create or replace function public.login_look_up(player_number bigint) returns jsonb
language sql security definer set search_path to 'public' as $$ select admin_tools.look_up_player(player_number) $$;

-- A role waiting for an ID (give_waiting_roles) is given when the ID is linked. Signing up with a password proves
-- nothing about an ID, so its role keeps waiting until a code sent in the game has been used.
create or replace function public.give_waiting_roles() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  if new.owner_id is null or coalesce(current_setting('state_hub.unproven', true), '') = 'yes' then return new; end if;
  if exists (select 1 from password_logins where account_id = new.owner_id) then return new; end if;
  perform give_roles_waiting_for(new.owner_id, new.in_game_id);
  return new;
end $$;

create or replace function public.give_roles_waiting_for(owner uuid, player text) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  insert into account_roles (account_id, role, alliance_id, granted_by, granted_at)
  select owner, waiting.role, waiting.alliance_id, waiting.granted_by, now()
  from roles_waiting_for_sign_in waiting
  where waiting.in_game_id = player
    and not exists (
      select 1 from account_roles had
      where had.account_id = owner and had.role = waiting.role
        and coalesce(had.alliance_id, '') = coalesce(waiting.alliance_id, ''));
  delete from roles_waiting_for_sign_in where in_game_id = player;
end $$;

-- A new password account: its login, its row and its main, all or nothing.
create or replace function public.login_create(new_account uuid, player text, chosen_username text, made_email text, code_hash text) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  perform set_config('state_hub.unproven', 'yes', true);
  insert into accounts (id) values (new_account) on conflict (id) do nothing;
  insert into password_logins (account_id, in_game_id, username, sign_in_email, recovery_hash)
    values (new_account, player, nullif(trim(chosen_username), ''), made_email, code_hash);
  insert into game_accounts (owner_id, kind, in_game_id) values (new_account, 'main', player);
end $$;

-- Every admin told of a request in his inbox.
create or replace function public.login_tell_admins(request bigint) returns void
language sql security definer set search_path to 'public' as $$
  insert into player_inbox (player_id, kind, details, created_by)
  select distinct g.in_game_id, 'login-help', jsonb_build_object('request', asked.id, 'player', asked.in_game_id, 'about', asked.kind,
      'name', coalesce((select data->'player'->>'nick_name' from game_players where player_id = asked.in_game_id::bigint), asked.in_game_id)), null::uuid
  from login_help_requests asked, account_roles r join game_accounts g on g.owner_id = r.account_id and g.kind = 'main'
  where asked.id = request and r.role in ('owner', 'admin') and g.in_game_id is not null;
$$;

-- "Ask an admin": one open request for each account and reason, told again once a day at most.
create or replace function public.login_request(asker uuid, player text, about text) returns void
language plpgsql security definer set search_path to 'public' as $$
declare request bigint; told timestamptz;
begin
  select id, asked_at into request, told from login_help_requests
    where account_id = asker and closed_at is null and kind = about and (about = 'password' or in_game_id = player);
  if request is null then
    insert into login_help_requests (account_id, in_game_id, kind) values (asker, player, about) returning id into request;
  elsif told > now() - interval '1 day' then
    return;
  else
    update login_help_requests set asked_at = now(), in_game_id = player where id = request;
  end if;
  perform login_tell_admins(request);
end $$;

create or replace function public.login_ask_admin(player text) returns void
language plpgsql security definer set search_path to 'public' as $$
declare owner uuid;
begin
  select found.account_id into owner from login_find(player) found;
  if owner is not null then perform login_request(owner, player, 'password'); end if;
end $$;

-- Someone signed in adds an ID another login has (her, 26 Dec 04:39: "a request to link ... confirmed in game").
create or replace function public.login_ask_link(asker uuid, player text) returns text
language plpgsql security definer set search_path to 'public' as $$
declare holder uuid;
begin
  if exists (select 1 from account_roles where account_id = asker and role = 'trial_admin') then return 'failed'; end if;
  select owner_id into holder from game_accounts where in_game_id = player;
  if holder is null then return 'free'; end if;
  if holder = asker then return 'mine'; end if;
  perform login_request(asker, player, 'link');
  return 'asked';
end $$;

-- The code used: every account of the old login moves, one code for all (her, 26 Dec 04:54), with its roles except the
-- admins'; the old password stops working.
create or replace function public.login_link_used(asker uuid, player text, given_hash text) returns boolean
language plpgsql security definer set search_path to 'public', 'auth' as $$
declare request bigint; old uuid; has_main boolean;
begin
  perform pg_advisory_xact_lock(hashtext('login-link:' || player));
  select id into request from login_help_requests where account_id = asker and kind = 'link' and in_game_id = player
    and closed_at is null and code_hash = given_hash and code_made_at > now() - interval '3 days';
  if request is null then return false; end if;
  select owner_id into old from game_accounts where in_game_id = player for update;
  if old is distinct from asker then
    has_main := exists (select 1 from game_accounts mine where mine.owner_id = asker and mine.kind = 'main');
    update game_accounts set owner_id = asker, updated_at = now(),
      kind = case when has_main and game_accounts.kind = 'main' then 'alt' else game_accounts.kind end
      where owner_id = old;
    insert into account_roles (account_id, role, alliance_id, granted_by, granted_at)
      select asker, had.role, had.alliance_id, had.granted_by, now() from account_roles had
      where had.account_id = old and had.role not in ('owner', 'admin', 'trial_admin')
        and not exists (select 1 from account_roles mine where mine.account_id = asker and mine.role = had.role
          and coalesce(mine.alliance_id, '') = coalesce(had.alliance_id, ''));
    delete from account_roles where account_id = old and role not in ('owner', 'admin', 'trial_admin');
    delete from password_logins where account_id = old;
    delete from auth.sessions where user_id = old and exists (select 1 from auth.users one where one.id = old and one.email like '%@login.wos-state-hub.com');
  end if;
  perform give_roles_waiting_for(asker, player);
  update login_help_requests set closed_at = now() where id = request;
  return true;
end $$;

-- An admin makes the code for a request: only its scrambled form is kept. A new one replaces the one before.
create or replace function public.login_help_code(request bigint, admin_account uuid, new_hash text) returns text
language plpgsql security definer set search_path to 'public' as $$
declare player text;
begin
  if not exists (select 1 from account_roles where account_id = admin_account and role in ('owner', 'admin')) then
    raise exception 'not-admin';
  end if;
  update login_help_requests set code_hash = new_hash, code_made_at = now(), code_made_by = admin_account
    where id = request and closed_at is null returning in_game_id into player;
  return player;
end $$;

-- Whether a code opens an account: 'recovery' or 'game' (sent by an admin in the game, good for 3 days).
create or replace function public.login_code_opens(owner uuid, given_hash text) returns text
language sql stable security definer set search_path to 'public' as $$
  select case
    when exists (select 1 from password_logins where account_id = owner and recovery_hash = given_hash) then 'recovery'
    when exists (select 1 from login_help_requests where account_id = owner and kind = 'password' and closed_at is null and code_hash = given_hash
      and code_made_at > now() - interval '3 days') then 'game' end;
$$;

-- A code used: it stops working, a new recovery code takes its place, everyone signed in with the old password is
-- signed out, and after a code sent in the game the roles waiting for the ID are given.
create or replace function public.login_code_used(owner uuid, given_hash text, new_hash text) returns text
language plpgsql security definer set search_path to 'public', 'auth' as $$
declare opened text; player text;
begin
  perform pg_advisory_xact_lock(hashtext('login-code:' || owner));
  opened := login_code_opens(owner, given_hash);
  if opened is null then return null; end if;
  if opened = 'game' then
    update login_help_requests set closed_at = now() where account_id = owner and kind = 'password' and closed_at is null returning in_game_id into player;
    perform give_roles_waiting_for(owner, player);
  end if;
  update password_logins set recovery_hash = new_hash where account_id = owner;
  delete from auth.sessions where user_id = owner;
  return opened;
end $$;

-- Only the server function may call these.
do $$
declare one text;
begin
  foreach one in array array['login_try(text, integer)', 'login_try_was_right(bigint)', 'login_find(text)', 'login_id_state(text)',
    'login_look_up(bigint)', 'login_create(uuid, text, text, text, text)', 'login_ask_admin(text)', 'login_help_code(bigint, uuid, text)',
    'login_code_opens(uuid, text)', 'login_code_used(uuid, text, text)', 'login_tell_admins(bigint)', 'login_request(uuid, text, text)',
    'login_ask_link(uuid, text)', 'login_link_used(uuid, text, text)', 'give_roles_waiting_for(uuid, text)'] loop
    execute 'revoke all on function public.' || one || ' from public, anon, authenticated';
    execute 'grant execute on function public.' || one || ' to service_role';
  end loop;
end $$;
