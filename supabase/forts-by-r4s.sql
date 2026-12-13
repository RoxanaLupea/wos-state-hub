-- R4s plan the forts the same way admins do: every fort, and the Season drafts (Roxanne, 10 Dec: "every fort";
-- "they get to edit, in the same way everyone else does"). An R4 is an alliance manager. Safe to run again.

create or replace function public.plans_forts() returns boolean language sql stable as $$
  select public.has_any_role(array['owner', 'admin', 'state_manager', 'battle_manager', 'alliance_manager']);
$$;

drop policy if exists "state managers change fort_assignments" on fort_assignments;
drop policy if exists "fort planners change fort_assignments" on fort_assignments;
create policy "fort planners change fort_assignments" on fort_assignments for all to authenticated
  using (public.plans_forts()) with check (public.plans_forts());

drop policy if exists "state managers see fort drafts" on fort_drafts;
drop policy if exists "fort planners see fort drafts" on fort_drafts;
create policy "fort planners see fort drafts" on fort_drafts for select to authenticated
  using (created_by = auth.uid() or (is_shared and public.plans_forts()));

drop policy if exists "state managers start fort drafts" on fort_drafts;
drop policy if exists "fort planners start fort drafts" on fort_drafts;
create policy "fort planners start fort drafts" on fort_drafts for insert to authenticated
  with check (public.plans_forts() and created_by = auth.uid());

drop policy if exists "state managers edit fort drafts" on fort_drafts;
drop policy if exists "fort planners edit fort drafts" on fort_drafts;
create policy "fort planners edit fort drafts" on fort_drafts for update to authenticated
  using (public.plans_forts() and (is_shared or created_by = auth.uid()))
  with check (public.plans_forts() and (is_shared or created_by = auth.uid()));
