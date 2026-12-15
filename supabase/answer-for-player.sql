-- A leader saves an answer for a player who answered in the game (her yes, 15 Dec 03:02; built 03:21).
-- Who may: battle planners, state managers and admins for any player; an alliance's R4s and R5s for their own
-- alliance's players. The answer shows "by" that leader. The player's own answer replaces it later; a leader
-- never changes an answer the player gave himself.

alter table battle_availability add column if not exists by_leader boolean not null default false;

-- Who saved: the signed-in person; a leader's answer when that person does not own the account. Set here so the
-- site never sends it, and a player's own save over a leader's answer clears the mark.
create or replace function public.battle_availability_who_saved() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null then
    new.account_id := auth.uid();
    new.by_leader := not public.owns_game_account(new.player_id);
  end if;
  return new;
end $$;
drop trigger if exists battle_availability_who_saved on battle_availability;
create trigger battle_availability_who_saved before insert or update on battle_availability
  for each row execute function public.battle_availability_who_saved();

-- Whether the signed-in person may answer for this player.
create or replace function public.answers_for_player(player text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.manages_battles() or exists (
    select 1 from game_players g join alliances a on lower(a.tag) = lower(g.alliance_tag)
    where g.player_id::text = player and public.leads_alliance(a.id));
$$;

-- The player's own answers: never marked as a leader's.
drop policy if exists "players answer for their accounts" on battle_availability;
create policy "players answer for their accounts" on battle_availability for insert to authenticated
  with check (account_id = auth.uid() and public.owns_game_account(player_id) and not by_leader);
drop policy if exists "players change their answers" on battle_availability;
create policy "players change their answers" on battle_availability for update to authenticated
  using (public.owns_game_account(player_id)) with check (account_id = auth.uid() and public.owns_game_account(player_id) and not by_leader);

-- A leader's answer: a new one, or one a leader saved before.
drop policy if exists "leaders answer for players" on battle_availability;
create policy "leaders answer for players" on battle_availability for insert to authenticated
  with check (account_id = auth.uid() and by_leader and public.answers_for_player(player_id));
drop policy if exists "leaders change answers they saved" on battle_availability;
create policy "leaders change answers they saved" on battle_availability for update to authenticated
  using (by_leader and public.answers_for_player(player_id))
  with check (account_id = auth.uid() and by_leader and public.answers_for_player(player_id));

-- Attendance with who saved a leader's answer (the leader's main account's name).
drop function if exists public.battle_attendance(date, text);
create or replace function public.battle_attendance(battle date, event_type text default 'svs')
returns table (player_id text, cannot_attend boolean, arrive_minute integer, leave_minute integer,
  answered_at timestamptz, name text, avatar text, power numeric, furnace integer, labyrinth integer,
  troops jsonb, skills jsonb, answered_by text)
language sql stable security definer set search_path = public as $$
  select a.player_id, a.cannot_attend, a.arrive_minute, a.leave_minute, a.answered_at,
    g.data->'player'->>'nick_name', g.data->'player'->>'avatar_url',
    nullif(g.data->'player'->>'power', '')::numeric, nullif(g.data->'player'->>'furnace_level', '')::integer,
    nullif(g.data->'ranks'->>'labyrinth', '')::integer,
    (select jsonb_agg(jsonb_build_object('type', t->>'type', 'tier', (t->>'tier')::integer, 'fc', (t->>'fire_crystal_level')::integer))
       from jsonb_array_elements(case when jsonb_typeof(g.data->'troops') = 'array' then g.data->'troops' else '[]'::jsonb end) t),
    (select jsonb_build_object('infantry', s.infantry, 'lancer', s.lancer, 'marksmen', s.marksmen) from exalted_skill_levels s where s.player_id = a.player_id::bigint),
    case when a.by_leader then coalesce((
      select lg.data->'player'->>'nick_name' from game_accounts ga join game_players lg on lg.player_id = ga.in_game_id::bigint
      where ga.owner_id = a.account_id order by (ga.kind = 'main') desc, ga.sort_order limit 1), 'a leader') end
  from battle_availability a left join game_players g on g.player_id = a.player_id::bigint
  where a.battle_date = battle and a.event_type_id = event_type and public.sees_planning();
$$;
grant execute on function public.battle_attendance(date, text) to authenticated;
