-- An alliance in a main alliance's family that is not its academy (her, 15 Dec 14:11: GAL, connected to DVL,
-- "not the main academy"). Its leaders are the main alliance's leaders, as for an academy.
alter table alliances add column if not exists connected_to_id text references alliances (id);

create or replace function public.leads_schedule_alliances(alliance_list text)
returns boolean language sql stable as $$
  select public.is_admin() or exists (
    select 1 from unnest(string_to_array(coalesce(alliance_list, ''), ',')) as one
    left join alliances a on a.id = trim(one)
    where length(trim(one)) > 0 and (public.leads_alliance(trim(one))
      or (a.main_alliance_id is not null and public.leads_alliance(a.main_alliance_id))
      or (a.connected_to_id is not null and public.leads_alliance(a.connected_to_id))));
$$;

drop policy if exists "leaders link academies" on alliances;
create policy "leaders link academies" on alliances for update to authenticated
  using (public.leads_any_alliance())
  with check ((main_alliance_id is null or public.leads_alliance(main_alliance_id))
          and (connected_to_id is null or public.leads_alliance(connected_to_id)));

-- GAL: her words; the name is the tag until she gives it, no colour yet.
insert into alliances (id, name, tag, connected_to_id, in_nap, status, sort_order)
values ('gal', 'GAL', 'GAL', 'dvl', false, 'approved', 1)
on conflict (id) do update set connected_to_id = excluded.connected_to_id;
