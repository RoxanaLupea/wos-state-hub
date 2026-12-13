-- Winter Siege: the tier's level (I-III) and its gears, as the game shows them ("Exalted III", 3 gears). Her, 13 Dec.
alter table public.alliance_records add column if not exists winter_siege_level text, add column if not exists winter_siege_gears integer;
