-- Special events repeat by a yearly rule, the way Foundry repeats every 14 days (Roxanne, 2 Dec: "I want the rule
-- exactly like we have foundry every 2 weeks"; "build the yearly thingy and we'll confirm it as we move along").
-- yearly_rule: "on:<holiday>" or "tuesday-before:<holiday>" (src/calendar/holidays.ts, notes/standards/game-data.md).
-- One rule schedule per special event, from the first year not seen yet; the confirmed past years stay as they are and
-- the dates Claude estimated by hand go. Safe to run again.

alter table schedules add column if not exists yearly_rule text;

delete from schedules where id in ('sp-lny-2027', 'sp-val-2027', 'sp-lantern-2027', 'sp-anniv-2027', 'sp-easter-2027',
  'sp-moon-2027', 'sp-halloween-2027', 'sp-harvest-2027', 'sp-christmas-2026');

insert into schedules (id, event_type_id, first_date, repeat_every_days, length_days, note, dates_are_estimated,
  yearly_rule, updated_by, updated_at) values
  ('sp-lny-yearly', 'lunar-new-year', '2027-01-01', 0, 8, 'Yearly rule, length from 2026', true, 'tuesday-before:lunar-new-year', '1096141f-8fab-4476-9b28-f707e86731da', now()),
  ('sp-val-yearly', 'valentines', '2027-01-01', 0, 5, 'Yearly rule, length from 2026', true, 'tuesday-before:valentines', '1096141f-8fab-4476-9b28-f707e86731da', now()),
  ('sp-lantern-yearly', 'lantern-of-blessings', '2027-01-01', 0, 30, 'Yearly rule, length from 2026', true, 'on:ramadan', '1096141f-8fab-4476-9b28-f707e86731da', now()),
  ('sp-anniv-yearly', 'anniversary', '2027-01-01', 0, 7, 'Yearly rule, length from 2026', true, 'on:anniversary', '1096141f-8fab-4476-9b28-f707e86731da', now()),
  ('sp-easter-yearly', 'easter', '2027-01-01', 0, 7, 'Yearly rule, length from 2026', true, 'tuesday-before:easter', '1096141f-8fab-4476-9b28-f707e86731da', now()),
  ('sp-moon-yearly', 'moonlight-festival', '2027-01-01', 0, 7, 'Yearly rule, length from 2026', true, 'tuesday-before:mid-autumn', '1096141f-8fab-4476-9b28-f707e86731da', now()),
  ('sp-halloween-yearly', 'halloween', '2027-01-01', 0, 7, 'Yearly rule, length from 2026', true, 'tuesday-before:halloween', '1096141f-8fab-4476-9b28-f707e86731da', now()),
  ('sp-harvest-yearly', 'harvest-festival', '2027-01-01', 0, 9, 'Yearly rule, length from 2026 (seen in game)', true, 'tuesday-before:thanksgiving', '1096141f-8fab-4476-9b28-f707e86731da', now()),
  ('sp-christmas-yearly', 'christmas', '2026-01-01', 0, 8, 'Yearly rule, length from 2025', true, 'tuesday-before:christmas', '1096141f-8fab-4476-9b28-f707e86731da', now())
on conflict (id) do update set first_date = excluded.first_date, length_days = excluded.length_days,
  note = excluded.note, dates_are_estimated = excluded.dates_are_estimated, yearly_rule = excluded.yearly_rule,
  updated_at = now();
