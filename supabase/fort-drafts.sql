-- Plans for a Fortress season (Roxanne, 7 Dec 2026; her yes to the table, 8 Dec). Run after access-by-role.sql.
-- "On edit we will be able to save different distributions and chose which one we will use and display": a season's
-- plans are drafts, as the SvS drafts (battle-drafts.sql) are. What everyone sees stays the season's fort_assignments
-- ("Published"). State managers make drafts; a draft starts private to its maker until they share it. Publishing a
-- draft copies it into fort_assignments, but only for the phases still to come: "anything that already happened can't
-- be changed even if we load a new plan". The site asks before publishing.

create table if not exists fort_drafts (
  id            bigint generated always as identity primary key,
  season        integer not null,
  title         text not null default '',
  is_shared     boolean not null default false,
  -- One entry per building and phase, "F1|3" or "SH2|8": {"alliance_id": ..., "credited_to": ...}. Two people editing
  -- different buildings at once never overwrite each other: each change writes only its own entry.
  content       jsonb not null default '{}'::jsonb,
  created_by    uuid not null default auth.uid() references accounts (id),
  created_at    timestamptz not null default now(),
  updated_by    uuid references accounts (id),
  updated_at    timestamptz not null default now()
);
create index if not exists fort_drafts_by_season on fort_drafts (season);

alter table fort_drafts enable row level security;

drop policy if exists "state managers see fort drafts" on fort_drafts;
create policy "state managers see fort drafts" on fort_drafts for select to authenticated
  using (created_by = auth.uid() or (is_shared and public.manages_state()));
drop policy if exists "state managers start fort drafts" on fort_drafts;
create policy "state managers start fort drafts" on fort_drafts for insert to authenticated
  with check (public.manages_state() and created_by = auth.uid());
drop policy if exists "state managers edit fort drafts" on fort_drafts;
create policy "state managers edit fort drafts" on fort_drafts for update to authenticated
  using (public.manages_state() and (is_shared or created_by = auth.uid()))
  with check (public.manages_state() and (is_shared or created_by = auth.uid()));
drop policy if exists "makers delete fort drafts" on fort_drafts;
create policy "makers delete fort drafts" on fort_drafts for delete to authenticated
  using (created_by = auth.uid() or public.is_admin());

-- Only the maker shares a draft or makes it private again.
create or replace function public.fort_draft_sharing_by_maker() returns trigger language plpgsql as $$
begin
  if new.is_shared is distinct from old.is_shared and old.created_by <> auth.uid() then
    raise exception 'Only the person who started this draft can share it or make it private.';
  end if;
  return new;
end $$;
drop trigger if exists fort_draft_sharing_by_maker on fort_drafts;
create trigger fort_draft_sharing_by_maker before update on fort_drafts
  for each row execute function public.fort_draft_sharing_by_maker();

-- A new draft for a season, starting from what is published for it. Returns the new draft's id.
create or replace function public.start_fort_draft(for_season integer, draft_title text)
returns bigint language sql security invoker as $$
  insert into fort_drafts (season, title, content, created_by, updated_by)
  values (for_season, coalesce(draft_title, ''),
    coalesce((select jsonb_object_agg(a.fort || '|' || a.phase,
                jsonb_build_object('alliance_id', a.alliance_id, 'credited_to', coalesce(a.credited_to, '')))
              from fort_assignments a where a.season = for_season), '{}'::jsonb),
    auth.uid(), auth.uid())
  returning id;
$$;

-- One building in one phase changed: its entry is written, or removed when the value is null.
create or replace function public.set_fort_draft_entry(draft bigint, entry text, entry_value jsonb)
returns void language sql security invoker as $$
  update fort_drafts
  set content = case when entry_value is null or entry_value = 'null'::jsonb then content - entry
                     else content || jsonb_build_object(entry, entry_value) end,
      updated_by = auth.uid(), updated_at = now()
  where id = draft;
$$;

-- The draft picked becomes what everyone sees, from from_phase on; the phases before it stay as they are. A building
-- the draft leaves empty is taken off the plan; one it keeps keeps its battle time and the buffs kept for leads.
create or replace function public.publish_fort_draft(draft bigint, from_phase integer)
returns void language plpgsql security invoker as $$
declare
  picked fort_drafts;
begin
  select * into picked from fort_drafts where id = draft;
  if picked.id is null then raise exception 'That draft is not there any more.'; end if;
  insert into fort_plans (season, status, published_by, published_at, updated_by, updated_at)
  values (picked.season, 'published', auth.uid(), now(), auth.uid(), now())
  on conflict (season) do update set status = 'published', published_by = excluded.published_by,
    published_at = excluded.published_at, updated_by = excluded.updated_by, updated_at = excluded.updated_at;
  delete from fort_assignments a
  where a.season = picked.season and a.phase >= from_phase and not (picked.content ? (a.fort || '|' || a.phase));
  insert into fort_assignments (season, phase, fort, alliance_id, credited_to, updated_by, updated_at)
  select picked.season, split_part(e.key, '|', 2)::integer, split_part(e.key, '|', 1), e.value ->> 'alliance_id',
         nullif(e.value ->> 'credited_to', ''), auth.uid(), now()
  from jsonb_each(picked.content) e
  where split_part(e.key, '|', 2)::integer >= from_phase and coalesce(e.value ->> 'alliance_id', '') <> ''
  on conflict (season, phase, fort) do update set alliance_id = excluded.alliance_id, credited_to = excluded.credited_to,
    updated_by = excluded.updated_by, updated_at = excluded.updated_at;
end $$;
