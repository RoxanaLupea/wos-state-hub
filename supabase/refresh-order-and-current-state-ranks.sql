-- Two changes of 10 Dec, on Roxanne's yes. Safe to run again.
--
-- 1. The minute job reads mains first, then alts, then everyone else, then farms (her: "prioritize mains, and then we
--    get the farms. And if one fails, we move to the next and try later"). In each group: who asked for a refresh
--    first, then who waited longest. The transfer list's new players and stale reads still come before all of them,
--    and a failed read still goes to the back of the line and is tried again later. Only the order changes: the live
--    function is rewritten in place, so nothing else in it is touched.
do $$
declare
  body text := pg_get_functiondef('admin_tools.refresh_players()'::regprocedure);
  old_order text := E'        player.refresh_asked_at nulls last, player.read_at\n';
  new_order text := E'        -- Then mains, alts, everyone else, farms (Roxanne, 10 Dec); in each, who asked first, then who waited longest.\n'
    || E'        coalesce((select min(case account.kind when ''main'' then 0 when ''alt'' then 1 when ''farm'' then 3 else 2 end)\n'
    || E'          from game_accounts account where account.in_game_id = player.player_id::text), 2),\n'
    || old_order;
begin
  if position('account.kind when' in body) > 0 then return; end if;   -- already changed
  if position(old_order in body) = 0 then raise exception 'refresh_players: the order line was not found'; end if;
  execute replace(body, old_order, new_order);
end $$;

-- 2. A player's state ranks come only from the state they are in now: after a transfer the old state's boards still
--    hold them (her 1252 ranks showed beside the 1458 ones, 10 Dec). A player the game data has not placed yet keeps
--    every state's ranks, as before.
create or replace function public.game_state_ranks(player_ids bigint[])
returns table (player_id bigint, board text, score numeric, label text, rank integer)
language sql stable security definer set search_path = public as $$
  select (entry->>'chief_id')::bigint, one_board->>'name', (entry->>'score')::numeric, entry->>'score_label', (entry->>'rank')::integer
  from game_states, jsonb_array_elements(data->'boards') one_board, jsonb_array_elements(one_board->'rows') entry
  where entry->>'chief_id' ~ '^[0-9]+$' and (entry->>'chief_id')::bigint = any(player_ids)
    and game_states.state_number = coalesce(
      (select player.state_number from game_players player where player.player_id = (entry->>'chief_id')::bigint),
      game_states.state_number)
    and (public.is_state_member()
      or entry->>'chief_id' in (select in_game_id from game_accounts where owner_id = auth.uid()))
$$;

revoke all on function public.game_state_ranks(bigint[]) from public, anon;
grant execute on function public.game_state_ranks(bigint[]) to authenticated;
