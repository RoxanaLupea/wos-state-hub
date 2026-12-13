-- The event planning only for admins and for a player with a 1458 account of at least 100M power and furnace level 30
-- (Roxanne, 13 Dec 2026: "if they're not 100 million, then they cannot see any of the planning. And furnace 30";
-- her yes to the database part 13 Dec 17:21). Furnace levels run 1-30, then the Fire Crystal levels up to 80.
create or replace function public.sees_planning() returns boolean language sql stable security definer set search_path to 'public' as $$
  select auth.uid() is not null and (
    public.is_admin() or public.is_trial_admin()
    or exists (select 1 from state_member_exceptions where account_id = auth.uid())
    or exists (
      select 1 from game_players player
      where player.state_number = (select setting_value::text::integer from settings where setting_key = 'stateNumber' and event_type_id is null limit 1)
        and player.player_id::text in (select in_game_id from game_accounts where owner_id = auth.uid() and in_game_id is not null)
        and nullif(player.data->'player'->>'power', '')::numeric >= 100000000
        and nullif(player.data->'player'->>'furnace_level', '')::integer >= 30));
$$;

-- Reading the planning: the check above instead of "a state member". Each player still reads their own battle answers.
drop policy if exists "players can read battle_availability" on battle_availability;
create policy "players can read battle_availability" on battle_availability for select to authenticated
  using ((select public.sees_planning()) or account_id = auth.uid());
drop policy if exists "players can read battle_published" on battle_published;
create policy "players can read battle_published" on battle_published for select to authenticated using ((select public.sees_planning()));
drop policy if exists "players can read buff_allocations" on buff_allocations;
create policy "players can read buff_allocations" on buff_allocations for select to authenticated using ((select public.sees_planning()));
drop policy if exists "players read event_run_alliances" on event_run_alliances;
create policy "players read event_run_alliances" on event_run_alliances for select to authenticated using ((select public.sees_planning()));
drop policy if exists "players can read fort_assignments" on fort_assignments;
create policy "players can read fort_assignments" on fort_assignments for select to authenticated using ((select public.sees_planning()));
drop policy if exists "players can read fort_plans" on fort_plans;
create policy "players can read fort_plans" on fort_plans for select to authenticated using ((select public.sees_planning()));
drop policy if exists "players can read plan_templates" on plan_templates;
create policy "players can read plan_templates" on plan_templates for select to authenticated using ((select public.sees_planning()));
drop policy if exists "players can read published plans" on plans;
create policy "players can read published plans" on plans for select to authenticated
  using (((status = 'published') and (select public.sees_planning())) or public.manages_battles());
drop policy if exists "players can read rally_leads" on rally_leads;
create policy "players can read rally_leads" on rally_leads for select to authenticated using ((select public.sees_planning()));
drop policy if exists "players can read roster_members" on roster_members;
create policy "players can read roster_members" on roster_members for select to authenticated using ((select public.sees_planning()));
drop policy if exists "players can read rosters" on rosters;
create policy "players can read rosters" on rosters for select to authenticated using ((select public.sees_planning()));
drop policy if exists "players can read transfer_invites" on transfer_invites;
create policy "players can read transfer_invites" on transfer_invites for select to authenticated using ((select public.sees_planning()));

-- The battle attendance list: the same check (it only asked for someone signed in).
do $$ begin
  execute replace(pg_get_functiondef('public.battle_attendance(date, text)'::regprocedure),
    'and auth.uid() is not null;', 'and public.sees_planning();');
end $$;
