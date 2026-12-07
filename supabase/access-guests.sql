-- What a guest may read. A guest is a visitor who has not signed in, or who signed in without a linked account in
-- this state (Roxanne, 7 Dec 2026: the site is public; "until then they're treated as guests"). A guest sees only the
-- event info and packs in the calendar, the Fortress week and season rewards, and the transfers timeline.
-- Everything else is read only by the state's players: public.is_state_member() (a linked account in this state,
-- an admin, or an exception set by an admin).
--
-- Each rule here replaces the "anyone" or "signed in" reading rule of the same table. Rules that let someone read
-- their own rows (their login, their game accounts, their availability) are kept, so a guest can still link an
-- account. The (select ...) around the check makes the database ask once per read, not once per row.
--
-- Run this after every other access file (access-by-role.sql and the rest), because those open these tables
-- again. Safe to run again.

-- ---------------------------------------------------------------------------
-- The state's players only
-- ---------------------------------------------------------------------------

do $$
declare
  table_and_old_rules text[];
  rules text[][] := array[
    -- table, its old "anyone" rule, its old "signed in" rule
    ['results', 'anyone can read results', 'signed in can read results'],
    ['result_details', 'anyone can read result_details', 'signed in can read result_details'],
    ['result_opponents', 'anyone can read result_opponents', 'signed in can read result_opponents'],
    ['alliance_records', 'anyone can read alliance_records', 'signed in can read alliance_records'],
    ['occurrence_state_alliances', 'anyone can read occurrence_state_alliances', 'signed in can read occurrence_state_alliances'],
    ['fort_plans', 'anyone can read fort_plans', 'signed in can read fort_plans'],
    ['fort_assignments', 'anyone can read fort_assignments', 'signed in can read fort_assignments'],
    ['rally_leads', 'anyone can read rally_leads', 'signed in can read rally_leads'],
    ['buff_allocations', 'anyone can read buff_allocations', 'signed in can read buff_allocations'],
    ['fort_incidents', 'anyone can read fort_incidents', 'signed in can read fort_incidents'],
    ['facilities', 'anyone can read facilities', 'signed in can read facilities'],
    ['facility_buffs', 'anyone can read facility_buffs', 'signed in can read facility_buffs'],
    ['map_objects', 'anyone can read map_objects', 'signed in can read map_objects'],
    ['terrain_marks', 'anyone can read terrain_marks', 'signed in can read terrain_marks'],
    ['map_removal_requests', 'anyone can read map_removal_requests', 'signed in can read map_removal_requests'],
    ['rosters', 'anyone can read rosters', 'signed in can read rosters'],
    ['roster_members', 'anyone can read roster_members', 'signed in can read roster_members'],
    ['plan_templates', 'anyone can read plan_templates', 'signed in can read plan_templates'],
    ['battle_published', 'everyone sees what is published', 'signed in sees what is published'],
    ['battle_availability', 'anyone sees answers', 'signed in see answers'],
    ['availability', 'anyone can read availability', 'signed in can read availability'],
    ['availability_times', 'anyone can read availability_times', 'signed in can read availability_times'],
    ['transfer_invites', 'anyone reads transfer_invites', 'signed in can read transfer_invites'],
    ['state_blacklist', 'anyone reads the blacklist', 'signed in can read state_blacklist'],
    ['alliances', 'anyone can read alliances', 'signed in can read alliances'],
    ['accounts', 'anyone can read accounts', 'signed in can read accounts'],
    ['account_roles', 'anyone can read account_roles', 'signed in can read account_roles'],
    ['game_accounts', 'anyone can read game_accounts', 'signed in can read game_accounts']
  ];
begin
  foreach table_and_old_rules slice 1 in array rules loop
    if exists (select 1 from pg_tables where schemaname = 'public' and tablename = table_and_old_rules[1]) then
      execute format('drop policy if exists %I on public.%I', table_and_old_rules[2], table_and_old_rules[1]);
      execute format('drop policy if exists %I on public.%I', table_and_old_rules[3], table_and_old_rules[1]);
      execute format('drop policy if exists %I on public.%I', 'players can read ' || table_and_old_rules[1], table_and_old_rules[1]);
      execute format('create policy %I on public.%I for select to authenticated using ((select public.is_state_member()))',
        'players can read ' || table_and_old_rules[1], table_and_old_rules[1]);
    end if;
  end loop;
end $$;

-- Plans: a published plan for the state's players, a draft only for those who plan.
drop policy if exists "anyone can read published plans" on plans;
drop policy if exists "signed in can read published plans" on plans;
drop policy if exists "players can read published plans" on plans;
create policy "players can read published plans" on plans for select to authenticated
  using ((status = 'published' and (select public.is_state_member())) or public.manages_battles());

-- ---------------------------------------------------------------------------
-- Half open: guests read only the events' own schedules and dates, not an alliance's times
-- (alliance times, legions, traps); the state's players read them all
-- ---------------------------------------------------------------------------

drop policy if exists "anyone can read schedules" on schedules;
drop policy if exists "signed in can read schedules" on schedules;
drop policy if exists "guests read schedules with no alliance" on schedules;
drop policy if exists "players can read schedules" on schedules;
create policy "guests read schedules with no alliance" on schedules for select to anon, authenticated
  using (alliance_ids is null or alliance_ids = '');
create policy "players can read schedules" on schedules for select to authenticated
  using ((select public.is_state_member()));

drop policy if exists "anyone can read event_occurrences" on event_occurrences;
drop policy if exists "signed in can read event_occurrences" on event_occurrences;
drop policy if exists "guests read dates of schedules with no alliance" on event_occurrences;
drop policy if exists "players can read event_occurrences" on event_occurrences;
create policy "guests read dates of schedules with no alliance" on event_occurrences for select to anon, authenticated
  using (exists (select 1 from schedules s where s.id = schedule_id and (s.alliance_ids is null or s.alliance_ids = '')));
create policy "players can read event_occurrences" on event_occurrences for select to authenticated
  using ((select public.is_state_member()));

-- Still open to everyone, because the guest calendar and the Fortress rewards are built from them:
-- event_preparation_blocks, event_preparation_actions, settings, transfer_windows, transfer_groups.
