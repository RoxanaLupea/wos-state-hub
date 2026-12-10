-- Roles given to a game ID before its player has signed in (Roxanne, 10 Dec: Ace made admin before he signs in).
-- When someone links that game ID to their sign-in, the role moves to account_roles and the waiting row goes.
-- Safe to run again.

create table if not exists roles_waiting_for_sign_in (
  id bigint generated always as identity primary key,
  in_game_id text not null,
  role text not null,
  alliance_id text,
  granted_by uuid,
  granted_at timestamptz not null default now()
);

-- A wrong alliance would stop the player from linking their account, so it is checked here already.
alter table roles_waiting_for_sign_in drop constraint if exists roles_waiting_alliance_fkey;
alter table roles_waiting_for_sign_in add constraint roles_waiting_alliance_fkey
  foreign key (alliance_id) references alliances(id);

alter table roles_waiting_for_sign_in enable row level security;

-- The same rule as account_roles: the owner gives any role, an admin any role but owner and admin.
drop policy if exists "admins change waiting roles" on roles_waiting_for_sign_in;
create policy "admins change waiting roles" on roles_waiting_for_sign_in for all to authenticated
  using (public.is_owner() or (public.is_admin() and role <> all (array['owner', 'admin'])))
  with check (public.is_owner() or (public.is_admin() and role <> all (array['owner', 'admin'])));

-- When a game account gets its owner, give that owner the roles waiting on its game ID.
create or replace function public.give_waiting_roles() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.owner_id is null then return new; end if;
  insert into account_roles (account_id, role, alliance_id, granted_by, granted_at)
  select new.owner_id, waiting.role, waiting.alliance_id, waiting.granted_by, now()
  from roles_waiting_for_sign_in waiting
  where waiting.in_game_id = new.in_game_id
    and not exists (
      select 1 from account_roles had
      where had.account_id = new.owner_id and had.role = waiting.role
        and coalesce(had.alliance_id, '') = coalesce(waiting.alliance_id, ''));
  delete from roles_waiting_for_sign_in where in_game_id = new.in_game_id;
  return new;
end;
$$;

drop trigger if exists give_waiting_roles on game_accounts;
create trigger give_waiting_roles after insert or update of owner_id on game_accounts
  for each row execute function public.give_waiting_roles();

-- Ace, admin (Roxanne, 10 Dec), given by the owner.
insert into roles_waiting_for_sign_in (in_game_id, role, granted_by)
select '178408442', 'admin', '1096141f-8fab-4476-9b28-f707e86731da'
where not exists (select 1 from roles_waiting_for_sign_in where in_game_id = '178408442' and role = 'admin');
