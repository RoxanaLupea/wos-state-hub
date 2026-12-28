-- Birthdays kept by player ID, also for players without a login (Roxanne, 28 Dec 2026: "add the birthdays we have for the
-- id's"). They come from the "Birthdays" sheet in xSK Alliance Records; the dates themselves are never in this repo.
--   birthday   day and month as 'MM-DD', as game_accounts.birthday
-- A birthday the person sets on their own profile (game_accounts.birthday) is used before this one.
create table if not exists public.player_birthdays (
  player_id bigint primary key,
  birthday text not null check (birthday ~ '^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'),
  source text
);
alter table public.player_birthdays enable row level security;
revoke all on public.player_birthdays from anon, authenticated;
grant select on public.player_birthdays to authenticated;
drop policy if exists "state members read" on public.player_birthdays;
create policy "state members read" on public.player_birthdays for select to authenticated using ((select is_state_member()));
