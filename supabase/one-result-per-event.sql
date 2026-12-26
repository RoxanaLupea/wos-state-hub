-- One result per event, date and alliance (Roxanne, 26 Dec 2026: "it's one result per event, clearly"), after Sunfire's
-- 19 December was saved twice. An event recorded per legion (Foundry, Canyon, Tundra Arms League) has one per legion.
-- Safe to run again.

-- The legion a result is for, empty where the event has none. It follows the result's own detail 'legion'.
alter table public.results add column if not exists legion text;

create or replace function public.result_legion_from_detail() returns trigger
language plpgsql set search_path to 'public' as $$
begin
  if new.detail_key = 'legion' then
    update results set legion = nullif(new.detail_value::text, '')
      where id = new.result_id and legion is distinct from nullif(new.detail_value::text, '');
  end if;
  return new;
end $$;
drop trigger if exists result_legion_from_detail on public.result_details;
create trigger result_legion_from_detail after insert or update on public.result_details
  for each row execute function public.result_legion_from_detail();

update public.results r set legion = d.detail_value::text
  from public.result_details d
  where d.result_id = r.id and d.detail_key = 'legion' and r.legion is distinct from d.detail_value::text;

create unique index if not exists results_one_per_event
  on public.results (event_type_id, event_date, coalesce(alliance_id, ''), coalesce(legion, ''));
