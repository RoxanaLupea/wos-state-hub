-- Which alliances play as the state's alliance (Roxanne, 11 Dec: "First are state alliances. ICE is marked as a state
-- alliance"). Every alliance list starts with them, then the main alliances, then academies, then the rest.
alter table public.alliances add column if not exists is_state_alliance boolean not null default false;
update public.alliances set is_state_alliance = true where id = 'ice';
