-- NOT RUN YET (9 Dec 2026): it waits for Roxanne's clear yes.
-- One more status an invite can be set to by hand: not_ready, for someone who cannot transfer now on their side, like
-- not enough passes (Roxanne, 9 Dec 2026: "they don't meet the conditions ... so not ready on their side"). The site
-- on the preview already offers it; until this runs, setting it is refused by the database.
alter table public.transfer_invites drop constraint transfer_invites_status_check;
alter table public.transfer_invites add constraint transfer_invites_status_check
  check (status in ('sent', 'transferred', 'rejected', 'expired', 'not_ready'));
