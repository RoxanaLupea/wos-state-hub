-- The inbox's notices (her, 28 Dec 2026): each says who did it ("it would be confirmed by not for"), and players are told
-- when a battle's rules, map or plan are published ("Notify players" in the Publish question).

-- The account's main character, as a notice shows it: its id, name and picture.
create or replace function public.notice_person(account uuid) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('player', g.in_game_id, 'name', coalesce(p.data->'player'->>'nick_name', g.in_game_id),
    'avatar', p.data->'player'->>'avatar_url')
  from game_accounts g left join game_players p on p.player_id::text = g.in_game_id
  where g.owner_id = account and g.in_game_id is not null
  order by (g.kind = 'main') desc, g.sort_order, g.id limit 1;
$$;
revoke all on function public.notice_person(uuid) from public, anon, authenticated;

-- Every new notice carries who wrote it: always the one signed in, never what the page sent. A notice written with no
-- one (a login request) stays without.
create or replace function public.notice_written_by() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  if new.created_by is not null and auth.uid() is not null then new.created_by := auth.uid(); end if;
  new.details := new.details - 'by';
  if new.created_by is not null then
    new.details := new.details || jsonb_strip_nulls(jsonb_build_object('by', public.notice_person(new.created_by)));
  end if;
  return new;
end $$;
drop trigger if exists notice_written_by on player_inbox;
create trigger notice_written_by before insert on player_inbox for each row execute function public.notice_written_by();

-- Those already in the inboxes get the same.
update player_inbox set details = details || jsonb_strip_nulls(jsonb_build_object('by', public.notice_person(created_by)))
  where created_by is not null and not details ? 'by';

-- Whether an account sees the planning: sees_planning() for someone else than the one signed in.
create or replace function public.account_sees_planning(account uuid) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from account_roles where account_id = account and role in ('owner', 'admin'))
    or exists (select 1 from state_member_exceptions where account_id = account)
    or exists (
      select 1 from game_players player
      where player.state_number = (select setting_value::text::integer from settings where setting_key = 'stateNumber' and event_type_id is null limit 1)
        and player.player_id::text in (select in_game_id from game_accounts where owner_id = account and in_game_id is not null)
        and nullif(player.data->'player'->>'power', '')::numeric >= 100000000
        and nullif(player.data->'player'->>'furnace_level', '')::integer >= 30);
$$;
revoke all on function public.account_sees_planning(uuid) from public, anon, authenticated;

-- Tells the players that a part is published. One notice per battle for what belongs together (the map and the plan; the
-- rules on their own, since the president signs them; Tyrant's two): another part joins it and it is new again.
create or replace function public.tell_players_published(battle date, which text) returns integer
language plpgsql security definer set search_path to 'public' as $$
declare
  together text := case when which = 'rules' then 'rules' when which in ('map', 'plan') then 'battle' else 'tyrant' end;
  writer jsonb := public.notice_person(auth.uid());
  told integer;
begin
  if auth.uid() is null or not public.edits_battle_part(which) then raise exception 'Not allowed'; end if;
  if not exists (select 1 from battle_published where battle_date = battle and part = which) then raise exception 'Not published'; end if;
  -- The president's mark goes with the president's own publishing only.
  if which = 'rules' and public.is_president() then writer := writer || '{"president": true}'::jsonb; end if;
  update player_inbox set read_at = null, created_at = now(), created_by = auth.uid(),
      details = details || jsonb_build_object('by', writer, 'last', which,
        'parts', (select jsonb_agg(distinct part) from jsonb_array_elements_text((details->'parts') || to_jsonb(which)) part))
    where kind = 'published' and details->>'battle_date' = battle::text and details->>'together' = together;
  insert into player_inbox (player_id, kind, details, created_by)
    select g.in_game_id, 'published', jsonb_build_object('battle_date', battle, 'together', together, 'last', which, 'parts', jsonb_build_array(which)), auth.uid()
    from (select distinct on (owner_id) owner_id, in_game_id from game_accounts
          where owner_id is not null and in_game_id is not null order by owner_id, (kind = 'main') desc, sort_order, id) g
    where public.account_sees_planning(g.owner_id)
      and not exists (select 1 from player_inbox had where had.player_id = g.in_game_id and had.kind = 'published'
        and had.details->>'battle_date' = battle::text and had.details->>'together' = together);
  if which = 'rules' and public.is_president() then
    update player_inbox set details = details || jsonb_build_object('by', writer)
      where kind = 'published' and details->>'battle_date' = battle::text and details->>'together' = together;
  end if;
  select count(*) into told from player_inbox where kind = 'published' and details->>'battle_date' = battle::text and details->>'together' = together;
  return told;
end $$;
revoke all on function public.tell_players_published(date, text) from public, anon;
grant execute on function public.tell_players_published(date, text) to authenticated;

-- What is unpublished leaves the notice; a notice with nothing left goes.
create or replace function public.notice_unpublished() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  update player_inbox set details = details || jsonb_build_object('parts', (details->'parts') - old.part)
    where kind = 'published' and details->>'battle_date' = old.battle_date::text and details->'parts' ? old.part;
  delete from player_inbox where kind = 'published' and details->>'battle_date' = old.battle_date::text and details->'parts' = '[]'::jsonb;
  return old;
end $$;
drop trigger if exists notice_unpublished on battle_published;
create trigger notice_unpublished after delete on battle_published for each row execute function public.notice_unpublished();
