-- Bug reports as tickets (Roxanne, 25 Dec 2026: "Build the ticket too"): anyone signed in reports a bug from the top
-- bar; each report has a status and a thread where the admins ask for details and the sender answers. A sender sees
-- only their own. APPLIED 25 Dec 2026 (migration bug_reports_tickets).
create table if not exists public.bug_reports (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  created_by uuid not null default auth.uid(),
  player_id text,
  player_name text not null default '',
  page text not null default '',
  address text not null default '',
  screen text not null default '',
  words text not null check (char_length(words) between 1 and 4000),
  status text not null default 'new' check (status in ('new', 'progress', 'fixed')),
  updated_at timestamptz not null default now()
);
create table if not exists public.bug_report_messages (
  id bigint generated always as identity primary key,
  report_id bigint not null references public.bug_reports(id) on delete cascade,
  created_at timestamptz not null default now(),
  created_by uuid not null default auth.uid(),
  from_admin boolean not null default false,
  author_name text not null default '',
  words text not null check (char_length(words) between 1 and 4000)
);
create index if not exists bug_report_messages_report on public.bug_report_messages (report_id, created_at);
alter table public.bug_reports enable row level security;
alter table public.bug_report_messages enable row level security;

drop policy if exists "senders and admins read reports" on public.bug_reports;
create policy "senders and admins read reports" on public.bug_reports for select to authenticated
  using (created_by = auth.uid() or public.is_admin());
drop policy if exists "signed in send reports" on public.bug_reports;
create policy "signed in send reports" on public.bug_reports for insert to authenticated
  with check (created_by = auth.uid() and status = 'new');
drop policy if exists "admins set the status" on public.bug_reports;
create policy "admins set the status" on public.bug_reports for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "senders and admins read the thread" on public.bug_report_messages;
create policy "senders and admins read the thread" on public.bug_report_messages for select to authenticated
  using (public.is_admin() or exists (select 1 from public.bug_reports r where r.id = report_id and r.created_by = auth.uid()));
drop policy if exists "senders and admins write in the thread" on public.bug_report_messages;
create policy "senders and admins write in the thread" on public.bug_report_messages for insert to authenticated
  with check (created_by = auth.uid() and from_admin = public.is_admin()
    and (public.is_admin() or exists (select 1 from public.bug_reports r where r.id = report_id and r.created_by = auth.uid())));
-- The sender is told in player_inbox (kinds bug-reply, bug-fixed), written by the admin who answers ("admins write notices").
