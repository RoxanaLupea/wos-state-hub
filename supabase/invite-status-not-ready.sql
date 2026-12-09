-- One more status an invite can be set to by hand: not_ready, for someone who cannot transfer now on their side, like
-- not enough passes (Roxanne, 9 Dec 2026: "they don't meet the conditions ... so not ready on their side"). Someone
-- who could come and chose not to, postponing included, is rejected. Run on 9 Dec 2026, on her yes.
alter table public.transfer_invites drop constraint transfer_invites_status_check;
alter table public.transfer_invites add constraint transfer_invites_status_check
  check (status in ('sent', 'transferred', 'rejected', 'expired', 'not_ready'));
