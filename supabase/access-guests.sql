-- What a guest (a visitor who has not signed in) may read. Her list, 7 Dec 2026: the site is public, so a
-- guest sees only the event info and packs in the calendar, the Fortress week and season rewards, and the
-- transfers timeline. Everything else is read only by signed-in people.
--
-- Signed-in people keep reading exactly what they read before: each guest-readable rule is replaced by the
-- same rule for signed-in people only.
--
-- Run this after every other access file (access-by-role.sql and the rest), because those open these tables
-- to anyone again. Safe to run again.

-- ---------------------------------------------------------------------------
-- Closed to guests: results, alliance records, which alliances play for the state, forts, the map,
-- battles (SvS, Tyrant, TAL), transfer invites, the blacklist, alliances and people
-- ---------------------------------------------------------------------------

do $$
declare
  table_name_and_old_rule text[];
  old_rules text[][] := array[
    ['results', 'anyone can read results'],
    ['result_details', 'anyone can read result_details'],
    ['result_opponents', 'anyone can read result_opponents'],
    ['alliance_records', 'anyone can read alliance_records'],
    ['occurrence_state_alliances', 'anyone can read occurrence_state_alliances'],
    ['fort_plans', 'anyone can read fort_plans'],
    ['fort_assignments', 'anyone can read fort_assignments'],
    ['rally_leads', 'anyone can read rally_leads'],
    ['buff_allocations', 'anyone can read buff_allocations'],
    ['facilities', 'anyone can read facilities'],
    ['facility_buffs', 'anyone can read facility_buffs'],
    ['map_objects', 'anyone can read map_objects'],
    ['terrain_marks', 'anyone can read terrain_marks'],
    ['rosters', 'anyone can read rosters'],
    ['roster_members', 'anyone can read roster_members'],
    ['plan_templates', 'anyone can read plan_templates'],
    ['transfer_invites', 'anyone reads transfer_invites'],
    ['state_blacklist', 'anyone reads the blacklist'],
    ['alliances', 'anyone can read alliances'],
    ['account_roles', 'anyone can read account_roles'],
    ['game_accounts', 'anyone can read game_accounts']
  ];
begin
  foreach table_name_and_old_rule slice 1 in array old_rules loop
    if exists (select 1 from pg_tables where schemaname = 'public' and tablename = table_name_and_old_rule[1]) then
      execute format('drop policy if exists %I on public.%I', table_name_and_old_rule[2], table_name_and_old_rule[1]);
      execute format('drop policy if exists %I on public.%I',
        'signed in can read ' || table_name_and_old_rule[1], table_name_and_old_rule[1]);
      execute format('create policy %I on public.%I for select to authenticated using (true)',
        'signed in can read ' || table_name_and_old_rule[1], table_name_and_old_rule[1]);
    end if;
  end loop;
end $$;

-- Published battle plans: signed-in people only.
drop policy if exists "everyone sees what is published" on battle_published;
drop policy if exists "signed in sees what is published" on battle_published;
create policy "signed in sees what is published" on battle_published for select to authenticated using (true);

-- Plans: a published plan for signed-in people, a draft only for those who plan.
drop policy if exists "anyone can read published plans" on plans;
drop policy if exists "signed in can read published plans" on plans;
create policy "signed in can read published plans" on plans for select to authenticated
  using (status = 'published' or public.manages_battles());

-- ---------------------------------------------------------------------------
-- Half open: guests read only the events' own schedules and dates, not an alliance's times
-- (alliance times, legions, traps)
-- ---------------------------------------------------------------------------

drop policy if exists "anyone can read schedules" on schedules;
drop policy if exists "guests read schedules with no alliance" on schedules;
drop policy if exists "signed in can read schedules" on schedules;
create policy "guests read schedules with no alliance" on schedules for select to anon
  using (alliance_ids is null or alliance_ids = '');
create policy "signed in can read schedules" on schedules for select to authenticated using (true);

drop policy if exists "anyone can read event_occurrences" on event_occurrences;
drop policy if exists "guests read dates of schedules with no alliance" on event_occurrences;
drop policy if exists "signed in can read event_occurrences" on event_occurrences;
create policy "guests read dates of schedules with no alliance" on event_occurrences for select to anon
  using (exists (select 1 from schedules s where s.id = schedule_id and (s.alliance_ids is null or s.alliance_ids = '')));
create policy "signed in can read event_occurrences" on event_occurrences for select to authenticated using (true);

-- Still open to guests, because the guest calendar and the Fortress rewards are built from them:
-- event_preparation_blocks, event_preparation_actions, settings, transfer_windows, transfer_groups.
