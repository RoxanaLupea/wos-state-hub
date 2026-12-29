-- R4s set the alliance a player belongs to (Roxanne, 29 Dec 2026 21:37: "I also want r4s to be able to set the alliance for
-- anyone"; 21:38: "We discussed not changing the alliance for people as soon as they leave cause it might be only for an
-- event"). Any R4 or admin, for any player of the state, to any of the state's alliances. What they set holds, with no
-- 24-hour count, until the game shows the player in that alliance again or an R4 sets another (her "Yes", 21:46). A player
-- who leaves the state is let go: their move counts as any other.
-- Run after accounts-from-game.sql. Safe to run again.

alter table public.game_player_alliances add column if not exists set_by uuid;
alter table public.game_player_alliances add column if not exists set_at timestamptz;
comment on column public.game_player_alliances.set_by is
  'Who set this alliance by hand; it holds until the game shows the player there again. Null: the site follows the game.';

create or replace function admin_tools.note_alliance(player_number bigint, seen_state integer, seen_tag text, seen_at timestamptz)
returns void language plpgsql set search_path = public as $$
declare
  kept record;
begin
  insert into game_player_alliances (player_id, state_number, alliance_tag, changed_at)
    values (player_number, seen_state, seen_tag, seen_at)
    on conflict (player_id) do nothing;
  if found then return; end if;
  select * into kept from game_player_alliances where player_id = player_number for update;
  if (kept.state_number, kept.alliance_tag) is not distinct from (seen_state, seen_tag) then
    -- Still (or back) in its alliance: no move, and one set by hand follows the game again.
    update game_player_alliances set moving_state = null, moving_tag = null, moving_since = null, dismissed_until = null,
      set_by = null, set_at = null
      where player_id = player_number and (moving_since is not null or set_by is not null);
  elsif kept.moving_since is not null and (kept.moving_state, kept.moving_tag) is not distinct from (seen_state, seen_tag) then
    -- Seen again where it moved to: 24 hours there make it its alliance, or, once the move was dismissed, the end of the
    -- 3 days. An alliance set by hand holds for as long as the player is in the state.
    if (kept.set_by is null or seen_state is distinct from kept.state_number)
        and ((kept.dismissed_until is null and seen_at - kept.moving_since >= interval '24 hours')
          or seen_at >= kept.dismissed_until) then
      update game_player_alliances set state_number = seen_state, alliance_tag = seen_tag,
        moving_state = null, moving_tag = null, moving_since = null, dismissed_until = null,
        changed_at = seen_at, confirmed_by = null, set_by = null, set_at = null
        where player_id = player_number;
    end if;
  else
    -- Somewhere new: the counter starts again from here.
    update game_player_alliances set moving_state = seen_state, moving_tag = seen_tag, moving_since = seen_at,
      dismissed_until = null
      where player_id = player_number;
  end if;
end $$;
revoke all on function admin_tools.note_alliance(bigint, integer, text, timestamptz) from public, anon, authenticated;

create or replace function public.set_player_alliance(player_number bigint, new_tag text) returns void
language plpgsql security definer set search_path = public as $$
declare
  home integer := (select setting_value::text::integer from settings where setting_key = 'stateNumber' and event_type_id is null limit 1);
  kept record;
  now_state integer;
  now_tag text;
begin
  if auth.uid() is null or not public.leads_any_alliance() then
    raise exception 'Only R4s and admins set a player''s alliance.';
  end if;
  if not exists (select 1 from alliances where tag = new_tag and status = 'approved' and left_on is null) then
    raise exception 'That alliance is not one of the state''s.';
  end if;
  select * into kept from game_player_alliances where player_id = player_number for update;
  if not found then raise exception 'The game data does not have this player yet.'; end if;
  -- Where the game shows the player now: where they are moving to, or, with no move, their alliance.
  if kept.moving_since is not null then now_state := kept.moving_state; now_tag := kept.moving_tag;
  else now_state := kept.state_number; now_tag := kept.alliance_tag; end if;
  if now_state is distinct from home then raise exception 'This player is not in the state.'; end if;
  if now_tag is not distinct from new_tag then
    -- Where the game has them: nothing to hold, the site follows the game.
    update game_player_alliances set state_number = home, alliance_tag = new_tag, moving_state = null, moving_tag = null,
      moving_since = null, dismissed_until = null, set_by = null, set_at = null, confirmed_by = auth.uid(), changed_at = now()
      where player_id = player_number;
  else
    update game_player_alliances set state_number = home, alliance_tag = new_tag, moving_state = now_state, moving_tag = now_tag,
      moving_since = coalesce(kept.moving_since, now()), dismissed_until = null, set_by = auth.uid(), set_at = now(), changed_at = now()
      where player_id = player_number;
  end if;
end $$;
revoke all on function public.set_player_alliance(bigint, text) from public, anon;
grant execute on function public.set_player_alliance(bigint, text) to authenticated;

-- Confirming a move ends what was set by hand too.
create or replace function public.confirm_alliance_move(player_number bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.may_settle_alliance_move(player_number) then
    raise exception 'Only the account''s owner, its R4s and admins can confirm its move.';
  end if;
  update game_player_alliances set state_number = moving_state, alliance_tag = moving_tag,
    moving_state = null, moving_tag = null, moving_since = null, dismissed_until = null, set_by = null, set_at = null,
    changed_at = now(), confirmed_by = auth.uid()
    where player_id = player_number and moving_since is not null;
end $$;
