-- Drafts and publishing for SvS Castle Battle planning (Roxanne, 3 Dec 2026).
-- Run after battle-roles.sql.
-- "Players never see the changes live, only what is published." The battle roles work on
-- drafts. A draft starts private: only its maker sees it, until they choose to share it; a
-- shared draft is seen and edited by every battle role at once ("so we decide if we work by
-- ourselves or collaborate", her, 3 Dec). Only the maker shares it or makes it private again.
-- So there can be two maps or two plans to pick from. The one picked is
-- published: a copy is made, and everyone sees that copy. Editing the draft afterwards
-- changes nothing for players until it is published again.
-- Each battle has three parts, drafted and published on their own: the plan, the battle
-- map and the SvS rules. Battle planners edit the plan and the map; the president edits
-- the rules; admins edit everything.
-- Every battle's published parts are kept, to look back at what was used. A new draft
-- starts from the last published one of the same part.

-- 'tyrant-map': Frostdragon Tyrant's map, the alliances placed on it, drafted and published like the SvS map
-- (her, 12 Dec: "do it like SvS"); battle_date is the Tyrant battle's day. Added on the live database with:
--   alter table battle_drafts drop constraint battle_drafts_part_check; ... add constraint ... check (part in (..., 'tyrant-map'));
create table if not exists battle_drafts (
-- 'tyrant-plan': Frostdragon Tyrant's instructions (the SvS plan's code), drafted and published like the SvS plan (12 Dec)
  id            bigint generated always as identity primary key,
  battle_date   date not null,                 -- the day of the castle battle (UTC)
  part          text not null check (part in ('plan', 'map', 'rules', 'tyrant-map')),
  title         text not null default '',
  is_shared     boolean not null default false,
  -- The draft's content, one entry per element (a section, a rally row, a note, a spot on
  -- the map), each under its own key. Two people editing different elements at once never
  -- overwrite each other: each change writes only its own entry.
  content       jsonb not null default '{}'::jsonb,
  created_by    uuid not null default auth.uid() references accounts (id),
  created_at    timestamptz not null default now(),
  updated_by    uuid references accounts (id),
  updated_at    timestamptz not null default now()
);
create index if not exists battle_drafts_by_battle on battle_drafts (battle_date, part);

create table if not exists battle_published (
  battle_date   date not null,
  part          text not null check (part in ('plan', 'map', 'rules', 'tyrant-map')),
  draft_id      bigint references battle_drafts (id) on delete set null,
  content       jsonb not null,
  published_by  uuid references accounts (id),
  published_at  timestamptz not null default now(),
  primary key (battle_date, part)
);

-- Who edits a part: the plan and the map, battle planners; the rules, the president.
create or replace function public.edits_battle_part(which text) returns boolean language sql stable as $$
  select case when which = 'rules' then public.edits_battle_rules() else public.manages_battles() end;
$$;


alter table battle_drafts enable row level security;
alter table battle_published enable row level security;

drop policy if exists "battle roles see drafts" on battle_drafts;
create policy "battle roles see drafts" on battle_drafts for select to authenticated
  using (created_by = auth.uid() or (is_shared and (public.manages_battles() or public.edits_battle_rules())));
drop policy if exists "battle roles start drafts" on battle_drafts;
create policy "battle roles start drafts" on battle_drafts for insert to authenticated
  with check (public.edits_battle_part(part) and created_by = auth.uid());
drop policy if exists "battle roles edit drafts" on battle_drafts;
create policy "battle roles edit drafts" on battle_drafts for update to authenticated
  using (public.edits_battle_part(part) and (is_shared or created_by = auth.uid()))
  with check (public.edits_battle_part(part) and (is_shared or created_by = auth.uid()));

-- Only the maker shares a draft or makes it private again.
create or replace function public.battle_draft_sharing_by_maker() returns trigger language plpgsql as $$
begin
  if new.is_shared is distinct from old.is_shared and old.created_by <> auth.uid() then
    raise exception 'Only the person who started this draft can share it or make it private.';
  end if;
  return new;
end $$;
drop trigger if exists battle_draft_sharing_by_maker on battle_drafts;
create trigger battle_draft_sharing_by_maker before update on battle_drafts
  for each row execute function public.battle_draft_sharing_by_maker();
drop policy if exists "makers delete drafts" on battle_drafts;
create policy "makers delete drafts" on battle_drafts for delete to authenticated
  using (created_by = auth.uid() or public.is_admin());

drop policy if exists "everyone sees what is published" on battle_published;
create policy "everyone sees what is published" on battle_published for select to anon, authenticated
  using (true);
drop policy if exists "battle roles publish" on battle_published;
create policy "battle roles publish" on battle_published for all to authenticated
  using (public.edits_battle_part(part)) with check (public.edits_battle_part(part));

-- A new draft for a battle's part, starting from the last part published before that battle
-- (or empty). Returns the new draft's id.
create or replace function public.start_battle_draft(battle date, which text, draft_title text, shared boolean)
returns bigint language sql security invoker as $$
  insert into battle_drafts (battle_date, part, title, is_shared, content, created_by, updated_by)
  values (battle, which, coalesce(draft_title, ''), coalesce(shared, false),
    coalesce((select p.content from battle_published p
              where p.part = which and p.battle_date < battle order by p.battle_date desc limit 1), '{}'::jsonb),
    auth.uid(), auth.uid())
  returning id;
$$;

-- One element of a draft changed: its entry is written, or removed when the value is null.
create or replace function public.set_battle_draft_entry(draft bigint, entry text, entry_value jsonb)
returns void language sql security invoker as $$
  update battle_drafts
  set content = case when entry_value is null or entry_value = 'null'::jsonb then content - entry
                     else content || jsonb_build_object(entry, entry_value) end,
      updated_by = auth.uid(), updated_at = now()
  where id = draft;
$$;

-- The draft picked is published: its content is copied for everyone to see.
create or replace function public.publish_battle_draft(draft bigint)
returns void language sql security invoker as $$
  insert into battle_published (battle_date, part, draft_id, content, published_by, published_at)
  select battle_date, part, id, content, auth.uid(), now() from battle_drafts where id = draft
  on conflict (battle_date, part) do update
    set draft_id = excluded.draft_id, content = excluded.content,
        published_by = excluded.published_by, published_at = excluded.published_at;
$$;

-- For players, who cannot see drafts: whether work has started on a battle's part. Until
-- that part is published, they are told it is a work in progress.
create or replace function public.battle_work_started(battle date, which text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from battle_drafts where battle_date = battle and part = which);
$$;

-- Live editing: the site hears every change to a draft (and to what is published) at once.
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'battle_drafts') then
    alter publication supabase_realtime add table battle_drafts;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'battle_published') then
    alter publication supabase_realtime add table battle_published;
  end if;
end $$;
