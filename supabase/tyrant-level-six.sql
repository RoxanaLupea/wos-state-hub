-- Frostdragon Tyrant: "Level 6 reached" for each registered alliance (her, 18 Dec 13:39). Once an alliance's
-- Alliance Preparation Level is 6, its chests go to the other registered alliances; the timeline says so.
-- Only that alliance's R4s and R5s tick it (leads_alliance: alliance managers, and admins).

alter table public.rosters add column if not exists chest_level_six boolean not null default false;

create or replace function public.set_roster_level_six(roster bigint, reached boolean)
returns void
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  update rosters set chest_level_six = reached, updated_by = auth.uid(), updated_at = now()
  where id = roster and event_type_id = 'tyrant' and leads_alliance(alliance_id);
  if not found then
    raise exception 'Only the alliance''s R4s and R5s can set this.';
  end if;
end;
$$;

grant execute on function public.set_roster_level_six(bigint, boolean) to authenticated;
