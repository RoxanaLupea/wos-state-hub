-- The battle roles for SvS Castle Battle planning (Roxanne, 3 Dec 2026).
-- Battle planners edit the plans and the battle map: the battle_manager role, given on the
-- Roles page (manages_battles() in access-by-role.sql).
-- The president edits the SvS rules. The president is never given by hand: it is whoever the
-- last Sunfire Castle result names as president ("It's the president after the last sunfire
-- castle"), matched by in-game ID to an account signed in on the site.

-- True when one of the signed-in person's accounts is the president of the last Sunfire
-- Castle that has a president recorded.
create or replace function public.is_president() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from game_accounts g
    where g.owner_id = auth.uid() and g.in_game_id = (
      select d.detail_value
      from results r join result_details d on d.result_id = r.id and d.detail_key = 'president_id'
      where r.event_type_id = 'sunfire' and r.alliance_id is null and coalesce(d.detail_value, '') <> ''
      order by r.event_date desc
      limit 1));
$$;

-- Who edits the SvS rules: the president, and admins (who can edit anything).
create or replace function public.edits_battle_rules() returns boolean language sql stable as $$
  select public.is_president() or public.is_admin();
$$;
