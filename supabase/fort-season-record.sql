-- A season's record is made with its first fort (her yes, 26 Dec 10:30). Forts can be put in after each battle without
-- publishing a plan, and fort_assignments only takes a season that is in fort_plans; until now only Publish made that
-- row. It is marked draft: publishing later turns it to published. Whether the person may save the fort at all is still
-- decided by fort_assignments' own rules: a refused fort takes the season's row back with it.
create or replace function public.fort_season_record() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.fort_plans (season, status) values (new.season, 'draft') on conflict (season) do nothing;
  return new;
end $$;
revoke all on function public.fort_season_record() from public, anon, authenticated;
drop trigger if exists fort_season_record on public.fort_assignments;
create trigger fort_season_record before insert on public.fort_assignments
  for each row execute function public.fort_season_record();

insert into public.fort_plans (season, status) values (17, 'draft') on conflict (season) do nothing;
