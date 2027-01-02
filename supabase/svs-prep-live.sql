-- SvS preparation points, saved while the preparation runs (Roxanne, 1 Jan 2027: "we need to have all the points
-- recorded, for players, their farms, alliances"). From Whiteout Stats' SvS calls, which need a Frosty key: both states'
-- scores, and the top 200 players and the alliances of both states, for each day and for all days together.
-- A line is kept only when something changed (the points or the alliance), so the lines of a player in time say where he
-- was when his points went up. The alliance shown beside a player is not proof that his points went there (her, 1 Jan).
-- Run once; safe to run again. The API key is in the database's Vault, never here: the repo is public.

create table if not exists public.svs_prep_seasons (
  season integer primary key,
  battle_date date not null,          -- the day the preparation ends, the date of the SvS result
  state_number integer not null,
  opponent_state integer not null,
  read_at timestamptz not null,
  next_read_at timestamptz not null   -- not read again before this
);

create table if not exists public.svs_prep_reads (
  season integer not null references public.svs_prep_seasons (season) on delete cascade,
  kind text not null check (kind in ('player', 'alliance')),
  phase integer not null check (phase between 0 and 5),   -- 0: all days together
  is_final boolean not null default false,
  read_at timestamptz not null,
  primary key (season, kind, phase)
);

create table if not exists public.svs_prep_points (
  id bigint generated always as identity primary key,
  season integer not null references public.svs_prep_seasons (season) on delete cascade,
  kind text not null check (kind in ('state', 'player', 'alliance')),
  phase integer not null check (phase between 0 and 5),
  item bigint not null,               -- state number, the game's hidden player number (uid), or the alliance's number (aid)
  chief_id bigint,                    -- the in-game ID of a player, when known
  state_number integer not null,
  alliance_tag text,
  name text,
  score bigint not null,
  power bigint,
  seen_at timestamptz not null        -- when the change was read
);
create index if not exists svs_prep_points_latest on public.svs_prep_points (season, kind, phase, item, id desc);

alter table public.svs_prep_seasons enable row level security;
alter table public.svs_prep_reads enable row level security;
alter table public.svs_prep_points enable row level security;
-- No page reads them yet: closed to everyone until the page is decided.
revoke all on public.svs_prep_seasons, public.svs_prep_reads, public.svs_prep_points from public, anon, authenticated;

-- One line per thing that changed since its last line.
create or replace function admin_tools.keep_prep_points(season_number integer, what text, day_number integer, rows jsonb)
returns integer language plpgsql set search_path = public, admin_tools as $$
declare added integer;
begin
  insert into svs_prep_points (season, kind, phase, item, chief_id, state_number, alliance_tag, name, score, power, seen_at)
  select season_number, what, day_number, fresh.item, fresh.chief_id, fresh.kid, fresh.tag, fresh.name, fresh.score, fresh.power, clock_timestamp()
  from (select coalesce(one->>'uid', one->>'aid', one->>'kid')::bigint item, (one->>'chief_id')::bigint chief_id, (one->>'kid')::integer kid,
      coalesce(one->>'alliance_abbr', one->>'abbr') tag, coalesce(one->>'nick_name', one->>'name') name,
      (one->>'score')::bigint score, (one->>'power')::bigint power
    from jsonb_array_elements(rows) one) fresh
  left join lateral (select score, alliance_tag from svs_prep_points kept where kept.season = season_number and kept.kind = what
    and kept.phase = day_number and kept.item = fresh.item order by kept.id desc limit 1) last on true
  where last.score is null or last.score <> fresh.score or last.alliance_tag is distinct from fresh.tag;
  get diagnostics added = row_count;
  return added;
end $$;

-- Every 2 minutes. Reads the scores, then every list not final yet. Between preparations it looks every 15 minutes.
create or replace function admin_tools.read_svs_prep() returns text
language plpgsql set search_path = public, admin_tools as $$
declare
  home integer := admin_tools.home_state();
  scores jsonb; answer jsonb; one_day jsonb;
  season_number integer; day_number integer; what text; path text;
  added integer := 0; failed text := ''; running boolean := false;
begin
  if not pg_try_advisory_xact_lock(hashtext('read_svs_prep')) then return 'already running'; end if;
  if exists (select 1 from svs_prep_seasons where season = (select max(season) from svs_prep_seasons) and next_read_at > now()) then
    return 'not yet';
  end if;
  begin
    scores := admin_tools.api_get('/states/' || home || '/svs/scores', 20000);
  exception when others then
    if sqlerrm like '%answered 404%' then update svs_prep_seasons set next_read_at = now() + interval '15 minutes' where season = (select max(season) from svs_prep_seasons); end if;
    return 'scores: ' || left(sqlerrm, 200);
  end;
  season_number := (scores->>'season')::integer;
  insert into svs_prep_seasons (season, battle_date, state_number, opponent_state, read_at, next_read_at)
  values (season_number, (select to_timestamp(max((day->>'end_ts')::bigint)) at time zone 'UTC' from jsonb_array_elements(scores->'days') day)::date,
    (scores->>'state')::integer, (scores->>'opponent')::integer, now(), now())
  on conflict (season) do update set battle_date = excluded.battle_date, opponent_state = excluded.opponent_state, read_at = now();

  added := added + admin_tools.keep_prep_points(season_number, 'state', 0, jsonb_build_array(
    jsonb_build_object('kid', scores->'state', 'score', scores->'score'), jsonb_build_object('kid', scores->'opponent', 'score', scores->'opponent_score')));
  for one_day in select * from jsonb_array_elements(scores->'days') loop
    if (one_day->>'begin_ts')::bigint > extract(epoch from now()) then continue; end if;
    added := added + admin_tools.keep_prep_points(season_number, 'state', (one_day->>'day')::integer, jsonb_build_array(
      jsonb_build_object('kid', scores->'state', 'score', coalesce(one_day->'state_score', '0')),
      jsonb_build_object('kid', scores->'opponent', 'score', coalesce(one_day->'opponent_score', '0'))));
  end loop;

  for what, day_number in
      select list.kind, phase from (values ('player'), ('alliance')) list (kind), generate_series(0, 5) phase
      where phase = 0 or exists (select 1 from jsonb_array_elements(scores->'days') day
        where (day->>'day')::integer = phase and (day->>'begin_ts')::bigint <= extract(epoch from now()))
      order by phase desc, list.kind desc loop
    if exists (select 1 from svs_prep_reads done where done.season = season_number and done.kind = what and done.phase = day_number and done.is_final) then continue; end if;
    path := '/states/' || home || '/svs/ranks?scope=pair&limit=200&type=' || what || 's&phase=' || case day_number when 0 then 'overall' else 'day_' || day_number end;
    begin
      answer := admin_tools.api_get(path, 20000);
      added := added + admin_tools.keep_prep_points(season_number, what, day_number, answer->'rows');
      insert into svs_prep_reads (season, kind, phase, is_final, read_at) values (season_number, what, day_number, coalesce((answer->>'final')::boolean, false), now())
      on conflict (season, kind, phase) do update set is_final = excluded.is_final, read_at = now();
      if not coalesce((answer->>'final')::boolean, false) then running := true; end if;
    exception when others then
      running := true;
      failed := failed || ' ' || what || ' ' || day_number || ': ' || left(sqlerrm, 120);
    end;
  end loop;
  update svs_prep_seasons set next_read_at = case when running then now() else now() + interval '15 minutes' end where season = season_number;
  return added || ' lines' || failed;
end $$;
revoke all on function admin_tools.keep_prep_points(integer, text, integer, jsonb) from public, anon, authenticated;
revoke all on function admin_tools.read_svs_prep() from public, anon, authenticated;

select cron.schedule('svs-prep-live', '*/2 * * * *', 'select admin_tools.read_svs_prep()');
