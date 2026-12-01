-- Run this with the Supabase tool (execute_sql, project wos-state-hub) and save the one value
-- it returns as tools/render/data/dates-summary.json (never committed). inventory.py reads it.
-- One row per event type: how many schedules it has, how many are estimated, and how many say
-- in their note that the dates were seen in game. (event_occurrences.confirmed_date is not used
-- yet: a date seen in game is a schedule that is not estimated, with the source in its note.)
select json_agg(r order by r.event_type_id) from (
  select s.event_type_id,
    count(*) as schedules,
    count(*) filter (where s.dates_are_estimated) as estimated,
    count(*) filter (where s.note ilike '%game%') as seen_in_game
  from schedules s
  group by s.event_type_id) r;
