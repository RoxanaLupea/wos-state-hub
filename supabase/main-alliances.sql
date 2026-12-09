-- The state's main alliances (Roxanne, 9 Dec 2026: "Main are first 4"; "main alliances are always at the top"):
-- DVL, TOP, SKY and RUU. Their cards stand first on the State page and show every event time, a dash where none is
-- set yet. Nothing else told them apart from an alliance without a main of its own, such as JSV.
alter table alliances add column if not exists is_main boolean not null default false;

update alliances set is_main = true, updated_by = '1096141f-8fab-4476-9b28-f707e86731da', updated_at = now()
where id in ('dvl', 'top', 'sky', 'ruu');
