-- The trial admin (Roxanne, 12 Dec 14:56): "He should be able to see everything, edit everything like I can, but not
-- save anything." Applied 12 Dec. The site keeps his changes in his browser (src/data/trial-sandbox.ts); the database
-- lets him read everything an admin reads and never write: is_admin() stays false for him.
alter table public.account_roles drop constraint if exists account_roles_role_check;
alter table public.account_roles add constraint account_roles_role_check check (role in ('member', 'alliance_manager',
  'state_manager', 'battle_manager', 'admin', 'owner', 'state_comparer', 'fort_planner', 'rules_editor', 'trial_admin'));

-- The account signed in with Discord "ice2thecore", or anyone given the role 'trial_admin'.
create or replace function public.is_trial_admin() returns boolean language sql stable security definer set search_path to 'public' as $$
  select auth.uid() is not null and (
    auth.uid() = '970c7c16-dd33-44fd-a013-417c72b40134'::uuid
    or exists (select 1 from account_roles where account_id = auth.uid() and role = 'trial_admin'));
$$;
grant execute on function public.is_trial_admin() to authenticated, anon;

-- is_state_member() also answers yes for a trial admin (the rest as before).
create or replace function public.is_state_member() returns boolean language sql stable security definer set search_path to 'public' as $$
  select auth.uid() is not null and (
    public.is_admin()
    or public.is_trial_admin()
    or exists (select 1 from state_member_exceptions where account_id = auth.uid())
    or exists (
      select 1
      from game_players player
      where player.state_number = (select setting_value::text::integer from settings
                                   where setting_key = 'stateNumber' and event_type_id is null limit 1)
        and player.player_id::text in (
          select in_game_id from game_accounts where owner_id = auth.uid() and in_game_id is not null)));
$$;

-- What only admins or the people concerned read, read by him too.
create policy "trial admin reads battle_drafts" on public.battle_drafts for select using (public.is_trial_admin());
create policy "trial admin reads fort_drafts" on public.fort_drafts for select using (public.is_trial_admin());
create policy "trial admin reads roles_waiting_for_sign_in" on public.roles_waiting_for_sign_in for select using (public.is_trial_admin());
create policy "trial admin reads state_comparison" on public.state_comparison for select using (public.is_trial_admin());
create policy "trial admin reads state_member_exceptions" on public.state_member_exceptions for select using (public.is_trial_admin());
create policy "trial admin reads result_submissions" on public.result_submissions for select using (public.is_trial_admin());
create policy "trial admin reads plans" on public.plans for select using (public.is_trial_admin());
