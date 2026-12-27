-- The site's own store of players' pictures (Roxanne, 27 Dec 19:52: "Do we depend on what some other site is showing
-- instead of requesting it, getting it, storing it ourselves, and then only changing it when a new one shows up?
-- Players also can store 4 different photos and swap between them very fast"; 19:55: "Then add the player photos too").
-- A picture is fetched once, when its address first shows up in the game data, and kept for good: a new picture has a
-- new address, and a player going back to an earlier one finds it here already.
-- Applied 27 Dec as the migration player_pictures_store; the job player-pictures runs every minute.
create table if not exists public.player_pictures (
  address     text primary key,                 -- where the game or Whiteout Stats keeps it
  content     bytea not null,
  kind        text not null,                    -- image/png, image/jpeg, ...
  fetched_at  timestamptz not null default now()
);
alter table public.player_pictures enable row level security;   -- no rule: read only through photo()

-- Which player has had which picture, so that when a new one cannot be fetched the last one held is shown.
create table if not exists public.player_picture_seen (
  player_id   text not null,
  address     text not null,
  first_seen  timestamptz not null default now(),
  last_seen   timestamptz not null default now(),
  primary key (player_id, address)
);
alter table public.player_picture_seen enable row level security;
create index if not exists player_picture_seen_address on public.player_picture_seen (address);

-- An address that did not give a picture, so it is not asked again every minute.
create table if not exists public.player_picture_failures (
  address   text primary key,
  tried_at  timestamptz not null default now(),
  why       text
);
alter table public.player_picture_failures enable row level security;

-- A picture's whole address: the game's default pictures come as a path on Whiteout Stats' own site.
create or replace function admin_tools.picture_address(given text) returns text language sql immutable as $$
  select case when given is null or given = '' then null
              when given like '/assets/%' then 'https://api.whiteoutstats.com' || given
              else given end;
$$;

-- Every player's picture as the game data has it now: the players' own reads and the rosters.
create or replace function admin_tools.pictures_now() returns table (player_id text, address text) language sql stable as $$
  select p.player_id::text, admin_tools.picture_address(p.data->'player'->>'avatar_url')
    from public.game_players p where coalesce(p.data->'player'->>'avatar_url', '') <> ''
  union
  select m->>'fid', admin_tools.picture_address(m->>'avatar_url')
    from public.game_alliances a,
         jsonb_array_elements(case when jsonb_typeof(a.data->'members') = 'array' then a.data->'members' else '[]'::jsonb end) m
   where coalesce(m->>'avatar_url', '') <> '' and m->>'fid' is not null;
$$;

-- Notes who has which picture now, and fetches the pictures not held yet, a few at a time. Only the game's picture
-- server and Whiteout Stats' default pictures are asked. Returns how many were added.
create or replace function admin_tools.keep_pictures(how_many integer default 30) returns integer language plpgsql as $$
declare one record; answer admin_tools.http_response; kept integer := 0;
begin
  insert into public.player_picture_seen (player_id, address)
    select n.player_id, n.address from admin_tools.pictures_now() n where n.address is not null
  on conflict (player_id, address) do update set last_seen = now() where public.player_picture_seen.last_seen < now() - interval '1 hour';
  perform admin_tools.http_set_curlopt('CURLOPT_TIMEOUT_MS', '10000');
  for one in
    select distinct s.address from public.player_picture_seen s
     where s.last_seen > now() - interval '2 days'
       and (s.address ~ '^https://gof-formal-avatar\.akamaized\.net/avatar/[0-9]{4}/[0-9]{2}/[0-9]{2}/[A-Za-z0-9_-]+\.(png|jpg|jpeg|webp)$'
            or s.address ~ '^https://api\.whiteoutstats\.com/assets/icons/[A-Za-z0-9_-]+\.(png|jpg|jpeg|webp)$')
       and not exists (select 1 from public.player_pictures k where k.address = s.address)
       and not exists (select 1 from public.player_picture_failures f where f.address = s.address and f.tried_at > now() - interval '1 hour')
     limit how_many
  loop
    begin
      answer := admin_tools.http_get(one.address);
      if answer.status = 200 and answer.content_type like 'image/%' then
        insert into public.player_pictures (address, content, kind)
          values (one.address, admin_tools.text_to_bytea(answer.content), split_part(answer.content_type, ';', 1))
        on conflict (address) do nothing;
        kept := kept + 1;
      else
        insert into public.player_picture_failures (address, why) values (one.address, 'answered ' || answer.status || ' ' || coalesce(answer.content_type, ''))
        on conflict (address) do update set tried_at = now(), why = excluded.why;
      end if;
    exception when others then
      insert into public.player_picture_failures (address, why) values (one.address, left(sqlerrm, 200))
      on conflict (address) do update set tried_at = now(), why = excluded.why;
    end;
  end loop;
  return kept;
end $$;

-- A picture from the store, as a picture: what the pages and the export load (storedPictureAddress in
-- src/data/database.ts). The picture at that address when it is held; while a new one is not held yet, the last one held
-- of the player who has it now (her: "we use the last thing that we had that wasn't broken"). Anyone may read: these are
-- the pictures the game itself shows to everyone. The "*/*" type is how the database's web side hands a picture over as
-- a picture and not as text.
do $$ begin
  if not exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace where n.nspname = 'public' and t.typname = '*/*') then
    create domain public."*/*" as bytea;
  end if;
end $$;

create or replace function public.photo(address text) returns public."*/*"
language plpgsql stable security definer set search_path to 'public' as $$
declare held bytea; held_kind text; exact boolean := true;
begin
  select k.content, k.kind into held, held_kind from player_pictures k where k.address = photo.address;
  if held is null then
    exact := false;
    select k.content, k.kind into held, held_kind
      from player_picture_seen has_now
      join player_picture_seen before on before.player_id = has_now.player_id
      join player_pictures k on k.address = before.address
     where has_now.address = photo.address
     order by before.last_seen desc, before.first_seen desc limit 1;
  end if;
  if held is null then
    raise sqlstate 'PGRST' using message = '{"code":"404","message":"This picture is not held yet"}', detail = '{"status":404,"headers":{}}';
  end if;
  perform set_config('response.headers', json_build_array(
    json_build_object('Content-Type', held_kind),
    json_build_object('Cache-Control', case when exact then 'public, max-age=31536000, immutable' else 'public, max-age=300' end))::text, true);
  return held;
end $$;
grant execute on function public.photo(text) to anon, authenticated;
notify pgrst, 'reload schema';

-- Every minute: note who has which picture and fetch up to 30 new ones.
-- select cron.schedule('player-pictures', '* * * * *', 'select admin_tools.keep_pictures(30)');
