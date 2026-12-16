-- Frostdragon Tyrant's Attendance and Roster (Roxanne, 10 Dec; her yes to both changes). Safe to run again.

-- 1. Attendance answers for FDT in the SvS answers table. Its times are minutes from the battle window's start in
--    15-minute steps: SvS's castle 12:00-17:00 UTC (0 to 300), FDT's battlefield 11:00-18:00 UTC (0 to 420, the
--    catalog's step "Battlefield open", day 7). SvS keeps its 5 hours.
alter table battle_availability drop constraint if exists battle_availability_arrive_minute_check;
alter table battle_availability drop constraint if exists battle_availability_leave_minute_check;
alter table battle_availability drop constraint if exists battle_availability_window_check;
alter table battle_availability add constraint battle_availability_arrive_minute_check
  check (arrive_minute between 0 and 405 and arrive_minute % 15 = 0);
alter table battle_availability add constraint battle_availability_leave_minute_check
  check (leave_minute between 15 and 420 and leave_minute % 15 = 0);
alter table battle_availability add constraint battle_availability_window_check
  check (leave_minute is null or leave_minute <= case event_type_id when 'svs' then 300 else 420 end);

-- 2. Per run of an event: the alliances picked to play (ICE and another, say) and the power of the last alliance that
--    qualified, which the next run shows beside each alliance's total ("we qualify based on power and we need to
--    remember what the power was for the last alliance that qualified in the last event"). The players are on the
--    rosters (rosters, roster_members: combatant "joiner" or "filler").
create table if not exists event_run_alliances (
  id                      bigint generated always as identity primary key,
  event_type_id           text not null,
  event_date              date not null,
  alliance_ids            text[] not null default '{}',
  qualifying_power        bigint,
  updated_by              uuid default auth.uid(),
  updated_at              timestamptz not null default now(),
  unique (event_type_id, event_date)
);

alter table event_run_alliances enable row level security;
drop policy if exists "players read event_run_alliances" on event_run_alliances;
create policy "players read event_run_alliances" on event_run_alliances for select to authenticated
  using ((select public.is_state_member()));
-- The same as the rosters: battle managers (owner, admins, battle managers).
drop policy if exists "battle managers change event_run_alliances" on event_run_alliances;
create policy "battle managers change event_run_alliances" on event_run_alliances for all to authenticated
  using (public.manages_battles()) with check (public.manages_battles());

-- 16 Dec (her yes): an alliance's power on the game's Alliance Battle Roster once sign-up closes, shown on its line-up
-- card in place of the sum of its picked players' power.
alter table rosters add column if not exists game_power bigint;
comment on column rosters.game_power is 'The alliance''s power on the game''s Alliance Battle Roster once sign-up closes (Frostdragon Tyrant).';
