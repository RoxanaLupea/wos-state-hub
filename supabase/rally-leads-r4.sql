-- Fortress › Leads (her, 16 Dec): an R4 adds and removes the leads of their own main alliance.
-- Applied 16 Dec as migration rally_leads_r4_keep_own.
create policy "R4s change their alliance's rally_leads" on rally_leads for all to authenticated
  using (leads_alliance(alliance_id) and exists (select 1 from alliances a where a.id = alliance_id and a.is_main))
  with check (leads_alliance(alliance_id) and exists (select 1 from alliances a where a.id = alliance_id and a.is_main));
