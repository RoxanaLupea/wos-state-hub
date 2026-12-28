-- A login request's notice follows the request (her, 28 Dec 23:34: "once a code was made why do I still have that button
-- active"): made and by whom once a code is made, closed once it is used or the request is gone. Asked again after the
-- code, the request is open again and its notices offer the code button again.
create or replace function public.login_help_noted() returns trigger
language plpgsql security definer set search_path to 'public' as $$
declare state jsonb := '{}'::jsonb;
begin
  if tg_op = 'DELETE' then
    update player_inbox set details = details || '{"closed": true}'::jsonb
      where kind = 'login-help' and details->>'request' = old.id::text;
    return old;
  end if;
  if new.code_made_at is not null and (new.code_made_at >= new.asked_at or new.closed_at is not null) then
    state := jsonb_strip_nulls(jsonb_build_object('made', new.code_made_at, 'by', public.notice_person(new.code_made_by)));
  end if;
  if new.closed_at is not null then state := state || '{"closed": true}'::jsonb; end if;
  update player_inbox set details = (details - 'made' - 'by' - 'closed') || state
    where kind = 'login-help' and details->>'request' = new.id::text;
  return new;
end $$;
drop trigger if exists login_help_noted on login_help_requests;
create trigger login_help_noted after update or delete on login_help_requests for each row execute function public.login_help_noted();
-- The notices whose request is already gone.
update player_inbox set details = details || '{"closed": true}'::jsonb
  where kind = 'login-help' and not exists (select 1 from login_help_requests where id::text = details->>'request');
