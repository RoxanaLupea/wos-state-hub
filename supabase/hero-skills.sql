-- Heroes, their skills, the game's skill labels, the groups those labels fall into, and the tests that settle them
-- (Roxanne, 18 Dec 21:39: "make the tables fill in the data we have"; admins only: "This thing is just a setup for our
-- math"). Filled by tools/heroes/fill-skills.py from data/captures/hero-skills-wiki.json and skill-labels.json.

create table if not exists heroes (
  id            text primary key,                 -- the WOS Wiki's slug, e.g. 'seo-yoon'
  name          text not null,
  generation    integer,                          -- null for rare and epic heroes
  rarity        text not null check (rarity in ('Rare', 'Epic', 'Legendary')),
  troop_type    text not null check (troop_type in ('Infantry', 'Lancer', 'Marksman'))
);

create table if not exists hero_skills (
  id            bigint generated always as identity primary key,
  hero_id       text not null references heroes(id) on delete cascade,
  kind          text not null check (kind in ('exploration', 'expedition')),
  slot          integer not null check (slot between 1 and 3),
  name          text not null,
  wiki_text     text not null,                    -- as the WOS Wiki writes it (a guide)
  game_text     text,                             -- as the game writes it, where read and different
  game_read_on  date,
  unique (hero_id, kind, slot)
);

-- A group: skills whose bonuses add up with each other; different groups multiply. Confirmed by a test, or by label.
create table if not exists skill_groups (
  id            text primary key,
  name          text not null,
  sort_order    integer not null,
  note          text
);

-- One row per label an expedition skill shows in its Upgrade Preview.
create table if not exists skill_effects (
  id            bigint generated always as identity primary key,
  skill_id      bigint not null references hero_skills(id) on delete cascade,
  position      integer not null,
  label         text not null,                    -- the game's label, e.g. 'Damage Up'
  label_from    text not null check (label_from in ('game', 'wording')),
  wording_kind  text not null,                    -- what the wording does, e.g. 'one troop type deals extra damage'
  group_id      text references skill_groups(id),
  in_group      text not null check (in_group in ('confirmed', 'by label')),
  unique (skill_id, position)
);

create table if not exists skill_tests (
  id            bigint generated always as identity primary key,
  title         text not null,
  source        text not null,                    -- whose test and where it is recorded
  tested_on     date,
  setup         text not null,
  numbers       text not null,
  conclusion    text not null
);

create table if not exists skill_test_skills (
  test_id       bigint not null references skill_tests(id) on delete cascade,
  skill_id      bigint not null references hero_skills(id) on delete cascade,
  primary key (test_id, skill_id)
);

-- Admins only, to read and to write; the trial admin reads what admins read.
do $$
declare table_name text;
begin
  foreach table_name in array array['heroes', 'hero_skills', 'skill_groups', 'skill_effects', 'skill_tests', 'skill_test_skills'] loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('drop policy if exists "admins read %1$s" on public.%1$I', table_name);
    execute format('create policy "admins read %1$s" on public.%1$I for select using (public.is_admin() or public.is_trial_admin())', table_name);
    execute format('drop policy if exists "admins write %1$s" on public.%1$I', table_name);
    execute format('create policy "admins write %1$s" on public.%1$I for all using (public.is_admin()) with check (public.is_admin())', table_name);
  end loop;
end $$;
