-- Guests see State's Alliances page with every alliance's times (Roxanne, 10 Dec: "I need you to let us see the
-- alliance page from the state"; her yes). Replaces the schedules part of access-guests.sql: anyone reads every
-- schedule. The dates of alliance schedules (event_occurrences) stay for the state's players, and the site keeps the
-- alliances' times off a guest's calendar (calendarOptions in main.ts). Safe to run again.

drop policy if exists "guests read schedules with no alliance" on schedules;
drop policy if exists "players can read schedules" on schedules;
drop policy if exists "anyone can read schedules" on schedules;
create policy "anyone can read schedules" on schedules for select to anon, authenticated using (true);
