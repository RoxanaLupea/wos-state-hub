-- Run this with the Supabase tool (execute_sql, project wos-state-hub) and save the one value
-- it returns as tools/render/data/dates-summary.json (never committed). inventory.py reads it.
-- Per event type: its schedules (how many are estimated, how many say in their note that the
-- dates were seen in game) and its saved results. event_occurrences.confirmed_date is not used
-- yet: a date seen in game is a schedule that is not estimated, with the source in its note.
select json_build_object(
  'schedules', (select json_agg(r order by r.event_type_id) from (
    select s.event_type_id,
      count(*) as schedules,
      count(*) filter (where s.dates_are_estimated) as estimated,
      count(*) filter (where s.note ilike '%game%') as seen_in_game
    from schedules s group by s.event_type_id) r),
  'results', (select json_agg(r order by r.event_type_id) from (
    select event_type_id, count(*) as results from results group by event_type_id) r)
) as summary;
