-- SvS availability (Roxanne, 3 Dec 2026): from the first day of preparation until the fight,
-- every account (main and alts, each its own answer) says when it arrives at the castle and
-- when it leaves, or that it cannot attend. The castle starts at 12:00 UTC and lasts 5 hours;
-- times are kept as minutes from the castle's start, in 15-minute steps (0 = 12:00,
-- 300 = 17:00). Answers can change at any time; the last answer before a change is kept,
-- so the plan can show the old and the new times.
-- Replaces the Availability page's hours (availability, availability_times) for SvS.

create table if not exists battle_availability (
  id                      bigint generated always as identity primary key,
  event_type_id           text not null default 'svs',
  battle_date             date not null,                 -- the day of the castle battle (UTC)
  player_id               text not null,                 -- the in-game ID answering
  account_id              uuid not null default auth.uid() references accounts (id) on delete cascade,
  cannot_attend           boolean not null default false,
  arrive_minute           integer check (arrive_minute between 0 and 285 and arrive_minute % 15 = 0),
  leave_minute            integer check (leave_minute between 15 and 300 and leave_minute % 15 = 0),
  previous_cannot_attend  boolean,
  previous_arrive_minute  integer,
  previous_leave_minute   integer,
  changed_at              timestamptz,
  answered_at             timestamptz not null default now(),
  updated_at              timestamptz not null default now(),
  unique (event_type_id, battle_date, player_id),
  check (cannot_attend or (arrive_minute is not null and leave_minute is not null and leave_minute >= arrive_minute + 15))
);

-- A changed answer keeps the one before it.
create or replace function public.battle_availability_keep_previous() returns trigger language plpgsql as $$
begin
  if (new.cannot_attend, new.arrive_minute, new.leave_minute) is distinct from (old.cannot_attend, old.arrive_minute, old.leave_minute) then
    new.previous_cannot_attend := old.cannot_attend;
    new.previous_arrive_minute := old.arrive_minute;
    new.previous_leave_minute := old.leave_minute;
    new.changed_at := now();
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists battle_availability_keep_previous on battle_availability;
create trigger battle_availability_keep_previous before update on battle_availability
  for each row execute function public.battle_availability_keep_previous();

-- Whether the signed-in person has this in-game account on the site.
create or replace function public.owns_game_account(player text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from game_accounts where owner_id = auth.uid() and in_game_id = player);
$$;

alter table battle_availability enable row level security;
drop policy if exists "signed in see answers" on battle_availability;
create policy "signed in see answers" on battle_availability for select to authenticated using (true);
drop policy if exists "players answer for their accounts" on battle_availability;
create policy "players answer for their accounts" on battle_availability for insert to authenticated
  with check (account_id = auth.uid() and public.owns_game_account(player_id));
drop policy if exists "players change their answers" on battle_availability;
create policy "players change their answers" on battle_availability for update to authenticated
  using (public.owns_game_account(player_id)) with check (account_id = auth.uid() and public.owns_game_account(player_id));

-- Attendance: every answer of a battle, with the game's copy of the player as the Invites
-- page shows it (name, picture, power, furnace, troops with their FC, Exalted skill levels,
-- Labyrinth) and the alliance from the rosters.
create or replace function public.battle_attendance(battle date, event_type text default 'svs')
returns table (player_id text, cannot_attend boolean, arrive_minute integer, leave_minute integer,
  answered_at timestamptz, name text, avatar text, power numeric, furnace integer, labyrinth integer,
  troops jsonb, skills jsonb)
language sql stable security definer set search_path = public as $$
  select a.player_id, a.cannot_attend, a.arrive_minute, a.leave_minute, a.answered_at,
    g.data->'player'->>'nick_name', g.data->'player'->>'avatar_url',
    nullif(g.data->'player'->>'power', '')::numeric, nullif(g.data->'player'->>'furnace_level', '')::integer,
    nullif(g.data->'ranks'->>'labyrinth', '')::integer,
    (select jsonb_agg(jsonb_build_object('type', t->>'type', 'tier', (t->>'tier')::integer, 'fc', (t->>'fire_crystal_level')::integer))
       from jsonb_array_elements(case when jsonb_typeof(g.data->'troops') = 'array' then g.data->'troops' else '[]'::jsonb end) t),
    (select jsonb_build_object('infantry', s.infantry, 'lancer', s.lancer, 'marksmen', s.marksmen)
       from exalted_skill_levels s where s.player_id = a.player_id::bigint)
  from battle_availability a
  left join game_players g on g.player_id = a.player_id::bigint
  where a.battle_date = battle and a.event_type_id = event_type
    and auth.uid() is not null;
$$;
