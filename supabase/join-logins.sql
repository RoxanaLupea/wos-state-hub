-- NOT RUN YET (28 Dec 2026): waits for Roxanne's yes on this database change.
-- A person joins their second login (Google or Discord) to their account by themselves: the second login makes a secret
-- (offer_login), the account with the player confirms it in the prompt (join_login). Only a second account with no player,
-- no role and no password is joined; it is then deleted. A secret works once, for 30 minutes.
create table if not exists public.login_offers (
  secret_hash text primary key,
  account_id uuid not null unique references auth.users (id) on delete cascade,
  made_at timestamptz not null default now()
);
alter table public.login_offers enable row level security;
revoke all on public.login_offers from anon, authenticated;

create or replace function public.offer_login() returns text
language plpgsql security definer set search_path to 'public' as $$
declare secret text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  if auth.uid() is null then return null; end if;
  delete from login_offers where account_id = auth.uid() or made_at < now() - interval '30 minutes';
  insert into login_offers (secret_hash, account_id) values (encode(sha256(convert_to(secret, 'UTF8')), 'hex'), auth.uid());
  return secret;
end $$;

create or replace function public.join_login(secret text) returns text
language plpgsql security definer set search_path to 'public' as $$
declare mine uuid := auth.uid(); second uuid; added text[];
begin
  if mine is null then return 'failed'; end if;
  delete from login_offers where secret_hash = encode(sha256(convert_to(secret, 'UTF8')), 'hex')
    and made_at > now() - interval '30 minutes' returning account_id into second;
  if second is null then return 'late'; end if;
  if second = mine then return 'same'; end if;
  if not exists (select 1 from game_accounts where owner_id = mine) then return 'failed'; end if;
  if exists (select 1 from account_roles where account_id in (mine, second) and role = 'trial_admin') then return 'failed'; end if;
  if exists (select 1 from game_accounts where owner_id = second) or exists (select 1 from account_roles where account_id = second)
    or exists (select 1 from password_logins where account_id = second) then return 'has-player'; end if;
  select array_agg(provider) into added from auth.identities where user_id = second and provider in ('google', 'discord');
  if added is null then return 'failed'; end if;
  if exists (select 1 from auth.identities where user_id = mine and provider = any (added)) then return 'has-one'; end if;
  update auth.identities set user_id = mine, updated_at = now() where user_id = second and provider = any (added);
  update auth.users set updated_at = now(), raw_app_meta_data = jsonb_set(coalesce(raw_app_meta_data, '{}'), '{providers}',
    coalesce(raw_app_meta_data -> 'providers', '[]') || to_jsonb(added)) where id = mine;
  delete from auth.users where id = second;
  return 'joined';
end $$;

-- How the account that has an ID signs in, so the prompt can name it.
create or replace function public.login_ways_of(player text) returns text[]
language sql stable security definer set search_path to 'public' as $$
  select array_agg(distinct one.provider::text) from game_accounts g join auth.identities one on one.user_id = g.owner_id
  where g.in_game_id = player and auth.uid() is not null;
$$;
revoke all on function public.offer_login(), public.join_login(text), public.login_ways_of(text) from public, anon;
grant execute on function public.offer_login(), public.join_login(text), public.login_ways_of(text) to authenticated;
