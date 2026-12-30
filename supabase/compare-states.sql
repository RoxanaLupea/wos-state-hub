-- Admin > Compare (Roxanne, 29 Nov: "I want a page that does a comparison between 2 states that I input, this will be a
-- feature that only admins can use or see, add it in an Admin tab at the end and let Tif see it", Tif "Just this", then
-- "I only want to fetch the info for the 2 states, i don't want to keep it, once someone requests 2 states they show for
-- everyone until other states are requested, we are not gonna store all these states or get updates on them, we manually
-- refresh them").
-- One pair for everyone: asking for two states replaces the pair and its boards; the boards are read once, within the
-- minute, and again only when Refresh is pressed. Nothing here touches game_states or the states read on their own.
-- Run after game-refresh.sql. Safe to run again.

-- The role that sees Compare and nothing else of the Admin tab.
alter table public.account_roles drop constraint if exists account_roles_role_check;
alter table public.account_roles add constraint account_roles_role_check check (role in ('member', 'alliance_manager',
  'state_manager', 'battle_manager', 'state_comparer', 'admin', 'owner'));

-- Tif's login (her main 135786444, "Lord Daddy Tif"), given by the owner.
insert into public.account_roles (account_id, role, alliance_id, granted_by)
  select '260ca978-26d5-44db-83da-a3447717c4cb', 'state_comparer', null, '1096141f-8fab-4476-9b28-f707e86731da'
  where not exists (select 1 from public.account_roles
    where account_id = '260ca978-26d5-44db-83da-a3447717c4cb' and role = 'state_comparer');

-- The one pair: its two states, their boards as last read, and whether a read is asked for.
create table if not exists public.state_comparison (
  id               integer primary key default 1 check (id = 1),
  left_state       integer check (left_state between 1 and 9999),
  right_state      integer check (right_state between 1 and 9999),
  left_boards      jsonb,
  right_boards     jsonb,
  -- The states the game had no boards for at the last read.
  missing          integer[] not null default '{}',
  read_at          timestamptz,
  refresh_asked_at timestamptz,
  asked_by         uuid
);

-- Who compares states: admins, every R4 of the state (Roxanne, 30 Dec 10:58) and those given the right to it alone.
create or replace function public.compares_states() returns boolean language sql stable set search_path = public as $$
  select public.is_admin() or public.has_any_role(array['state_comparer', 'alliance_manager']);
$$;

alter table public.state_comparison enable row level security;
grant select on public.state_comparison to authenticated;
drop policy if exists "comparers read" on public.state_comparison;
create policy "comparers read" on public.state_comparison for select to authenticated
  using (public.compares_states());

-- Two states asked for: they replace the pair (and its boards, when either state changed), read within the minute.
-- The same two states again are a refresh.
create or replace function public.compare_states(first_state integer, second_state integer)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.compares_states() then raise exception 'not allowed'; end if;
  if first_state is not null and (first_state < 1 or first_state > 9999)
    or second_state is not null and (second_state < 1 or second_state > 9999) then raise exception 'no such state'; end if;
  insert into state_comparison (id, left_state, right_state, refresh_asked_at, asked_by)
    values (1, first_state, second_state, now(), auth.uid())
    on conflict (id) do update set
      left_boards = case when state_comparison.left_state is distinct from excluded.left_state then null else state_comparison.left_boards end,
      right_boards = case when state_comparison.right_state is distinct from excluded.right_state then null else state_comparison.right_boards end,
      missing = case when state_comparison.left_state is distinct from excluded.left_state
        or state_comparison.right_state is distinct from excluded.right_state then '{}' else state_comparison.missing end,
      left_state = excluded.left_state, right_state = excluded.right_state,
      refresh_asked_at = now(), asked_by = auth.uid();
end $$;

revoke all on function public.compare_states(integer, integer) from public, anon;
grant execute on function public.compare_states(integer, integer) to authenticated;

-- Every minute: when a read is asked for, both states' boards are read from the game and kept in the pair only.
create or replace function admin_tools.read_comparison() returns void
language plpgsql set search_path = public, admin_tools as $$
declare
  pair state_comparison;
  first_answer jsonb;
  second_answer jsonb;
  not_found integer[] := '{}';
begin
  if not pg_try_advisory_lock(hashtext('read_comparison')) then return; end if;
  select * into pair from state_comparison where id = 1 and refresh_asked_at is not null;
  if found then
    if pair.left_state is not null then
      begin
        first_answer := admin_tools.api_get('/states/' || pair.left_state || '?include=boards&wait=50');
      exception when others then first_answer := null;
      end;
      if first_answer->'boards' is null or jsonb_array_length(first_answer->'boards') = 0 then not_found := not_found || pair.left_state; end if;
    end if;
    if pair.right_state is not null then
      begin
        second_answer := admin_tools.api_get('/states/' || pair.right_state || '?include=boards&wait=50');
      exception when others then second_answer := null;
      end;
      if second_answer->'boards' is null or jsonb_array_length(second_answer->'boards') = 0 then not_found := not_found || pair.right_state; end if;
    end if;
    -- Kept only if nobody asked for other states while these were being read.
    update state_comparison set left_boards = first_answer->'boards', right_boards = second_answer->'boards',
      missing = not_found, read_at = now(), refresh_asked_at = null
      where id = 1 and left_state is not distinct from pair.left_state and right_state is not distinct from pair.right_state
        and refresh_asked_at = pair.refresh_asked_at;
  end if;
  perform pg_advisory_unlock(hashtext('read_comparison'));
end $$;

select cron.unschedule('compare-states') where exists (select 1 from cron.job where jobname = 'compare-states');
select cron.schedule('compare-states', '* * * * *', 'select admin_tools.read_comparison()');
