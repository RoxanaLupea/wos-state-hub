-- Bug reports (Roxanne, 25 Dec 2026): anyone signed in sends one from the top bar's "Report a bug"; it is a row of
-- player_inbox with kind 'bug-report' and player_id 'owner', read by admins (the page shows it in the owner's inbox).
-- NOT APPLIED YET: waits for her yes.
drop policy if exists "signed in report bugs" on player_inbox;
create policy "signed in report bugs" on player_inbox for insert to authenticated
  with check (kind = 'bug-report' and player_id = 'owner');
drop policy if exists "admins mark bug reports read" on player_inbox;
create policy "admins mark bug reports read" on player_inbox for update
  using (kind = 'bug-report' and is_admin()) with check (kind = 'bug-report' and is_admin());
