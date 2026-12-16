-- Fortress › Leads (her, 16 Dec): each alliance picks which of its leads move for the buffs.
-- Waits on her yes (auto mode blocked it on 16 Dec); the site reads leads with select('*') so it works before and after.
alter table rally_leads add column if not exists moves_for_buffs boolean not null default false;
