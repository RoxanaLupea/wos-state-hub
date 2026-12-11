-- A short name for a player, kept per in-game ID, used where the full name does not fit (the castle map first).
-- Set by whoever plans battles and puts people on the map (Roxanne, 11 Dec: "Whomever can do the planning and put
-- people on the map, those can edit"); read by everyone signed in. Kept per ID, not on a site account, so it stays
-- when the player links an account, changes name or transfers.
-- Run after access-by-role.sql. Safe to run again.

create table if not exists public.player_nicknames (
  player_id bigint primary key,
  nickname text not null check (char_length(btrim(nickname)) between 1 and 24),
  updated_by uuid default auth.uid(),
  updated_at timestamptz not null default now()
);

alter table public.player_nicknames enable row level security;
revoke all on public.player_nicknames from anon, authenticated;
grant select on public.player_nicknames to authenticated;

drop policy if exists "signed in read" on public.player_nicknames;
create policy "signed in read" on public.player_nicknames for select to authenticated using (true);

-- Sets a player's nickname, or clears it when it is empty, if the person plans battles.
create or replace function public.set_nickname(player_number bigint, nickname text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.manages_battles() then
    raise exception 'Only battle planners can set nicknames.';
  end if;
  if nickname is null or btrim(nickname) = '' then
    delete from player_nicknames where player_id = player_number;
    return;
  end if;
  if char_length(btrim(nickname)) > 24 then raise exception 'A nickname is at most 24 letters.'; end if;
  insert into player_nicknames (player_id, nickname, updated_by, updated_at)
    values (player_number, btrim(nickname), auth.uid(), now())
  on conflict (player_id) do update set nickname = excluded.nickname, updated_by = auth.uid(), updated_at = now();
end $$;

revoke all on function public.set_nickname(bigint, text) from public, anon;
grant execute on function public.set_nickname(bigint, text) to authenticated;
