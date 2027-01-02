-- State > Results > SvS preparation (her, 2 Jan 2027): the page reads the saved preparation points through these two
-- functions; the tables of svs-prep-live.sql stay closed. State members only, as the other results.

-- The players' picture addresses, kept with the points: the only place #1550's players have one.
create table if not exists public.svs_prep_pictures (
  item bigint primary key,            -- the game's hidden player number, as in svs_prep_points
  address text not null,
  seen_at timestamptz not null default now()
);
alter table public.svs_prep_pictures enable row level security;
revoke all on public.svs_prep_pictures from public, anon, authenticated;

-- As in svs-prep-live.sql, and the pictures kept too.
create or replace function admin_tools.keep_prep_points(season_number integer, what text, day_number integer, rows jsonb)
returns integer language plpgsql set search_path = public, admin_tools as $$
declare added integer;
begin
  if what = 'player' then
    insert into svs_prep_pictures (item, address)
    select distinct on ((one->>'uid')::bigint) (one->>'uid')::bigint, one->>'avatar_url'
    from jsonb_array_elements(rows) one where coalesce(one->>'avatar_url', '') <> '' and one->>'uid' is not null
    on conflict (item) do update set address = excluded.address, seen_at = now() where svs_prep_pictures.address <> excluded.address;
  end if;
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
revoke all on function admin_tools.keep_prep_points(integer, text, integer, jsonb) from public, anon, authenticated;

-- The SvS dates that have preparation points.
create or replace function public.svs_prep_dates() returns setof date
language sql stable security definer set search_path = public as $$
  select battle_date from svs_prep_seasons where public.is_state_member() order by battle_date desc
$$;

-- One SvS's preparation: both states' points, every alliance and every account, per day (0: all days together), the
-- newest line of each. Accounts of one person share a group number; who the person is stays out of it.
create or replace function public.svs_prep_view(battle date) returns jsonb
language sql stable security definer set search_path = public as $$
  with this as (select * from svs_prep_seasons where battle_date = battle and public.is_state_member()),
  last as (select distinct on (point.kind, point.phase, point.item) point.* from svs_prep_points point join this using (season)
    order by point.kind, point.phase, point.item, point.id desc),
  owned as (select in_game_id, kind, dense_rank() over (order by owner_id) person from game_accounts where in_game_id ~ '^[0-9]+$'),
  accounts as (select last.item, max(last.chief_id) chief, max(last.state_number) state,
      (array_agg(last.name order by last.id desc))[1] name, jsonb_object_agg(last.phase, jsonb_build_array(last.score, last.alliance_tag)) points
    from last where last.kind = 'player' group by last.item),
  -- A main with no saved points, for its farms to stand under.
  mains as (select null::bigint item, owned.in_game_id::bigint chief, this.state_number state, null::text name, '{}'::jsonb points
    from owned, this where owned.kind = 'main' and owned.in_game_id not in (select chief::text from accounts where chief is not null)
      and owned.person in (select one.person from owned one join accounts on accounts.chief::text = one.in_game_id)),
  listed as (select * from accounts union all select * from mains),
  groups as (select last.item, max(last.state_number) state, max(last.alliance_tag) tag, (array_agg(last.name order by last.id desc))[1] name,
      jsonb_object_agg(last.phase, jsonb_build_array(last.score, last.alliance_tag)) points
    from last where last.kind = 'alliance' group by last.item)
  select jsonb_build_object(
    'ours', this.state_number, 'theirs', this.opponent_state, 'read_at', this.read_at,
    'live', (select max(phase) from svs_prep_reads reads where reads.season = this.season and reads.kind = 'player' and phase > 0 and not is_final),
    'states', (select jsonb_agg(jsonb_build_array(phase, state_number, score)) from last where kind = 'state'),
    'alliances', (select jsonb_agg(jsonb_build_object('tag', tag, 'name', name, 'state', state, 'points', points)) from groups),
    'players', (select jsonb_agg(jsonb_build_object('id', listed.chief::text, 'name', coalesce(player.data->'player'->>'nick_name', listed.name),
        'state', listed.state, 'points', listed.points, 'tag', player.data->'player'->'alliance'->>'abbr', 'picture', coalesce(player.data->'player'->>'avatar_url', picture.address),
        'furnace', (player.data->'player'->>'furnace_level')::integer, 'person', owned.person, 'kind', owned.kind))
      from listed left join game_players player on player.player_id = listed.chief
        left join svs_prep_pictures picture on picture.item = listed.item
        left join owned on owned.in_game_id = listed.chief::text))
  from this
$$;
revoke all on function public.svs_prep_dates() from public, anon;
revoke all on function public.svs_prep_view(date) from public, anon;
grant execute on function public.svs_prep_dates() to authenticated;
grant execute on function public.svs_prep_view(date) to authenticated;
