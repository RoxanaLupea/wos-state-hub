-- The player's own details for the profile's Player section (Roxanne, 10 Dec: "Add them to the database").
-- Each person sets their own on their accounts (the game_accounts rules: readable by all, changed by the owner).
--   time_zone        the offset from UTC as the device gives it, e.g. 'UTC+2'
--   birthday         day and month as 'MM-DD', e.g. '03-14' (no year)
--   languages        the languages they speak, in their order
--   preferred_times  {"weekdays": {"can": [17, 23], "ideal": [19, 22]}, "weekend": {...}}: hours 0 to 24 in their time
alter table public.game_accounts add column if not exists time_zone text;
alter table public.game_accounts add column if not exists birthday text;
alter table public.game_accounts add column if not exists languages text[];
alter table public.game_accounts add column if not exists preferred_times jsonb;
