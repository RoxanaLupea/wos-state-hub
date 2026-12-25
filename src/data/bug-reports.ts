import { database } from './database.ts';

// A bug report from anyone signed in: a message in the owner's inbox with what is not working, who sent it, and the
// page it was sent from (her, 25 Dec 2026: "it's gonna send me messages with everything they find, and it's gonna tell
// me in which page they sent the thing from").
// player: the sender's game account, the one told when the report is fixed. status: new (none), progress or fixed.
export interface BugReport { words: string; page: string; address: string; name: string; screen: string; player?: string; status?: string; told?: boolean }
export const BUG_FIXED_KIND = 'bug-fixed';
export const BUG_REPORT_KIND = 'bug-report';
export const BUG_REPORT_TO = 'owner';

export async function sendBugReport(report: BugReport): Promise<void> {
  const { error } = await database().from('player_inbox').insert({ player_id: BUG_REPORT_TO, kind: BUG_REPORT_KIND, details: report });
  if (error) throw new Error(error.message);
}

// The owner sets a report's status; when it becomes fixed the sender is told once, in their own inbox (her, 25 Dec
// 2026: "The bugs should also have a status thing and the players that submit them should be notified when it's fixed").
export async function setBugReportStatus(id: number, details: BugReport, status: string): Promise<void> {
  const tell = status === 'fixed' && !details.told && !!details.player;
  const { error } = await database().from('player_inbox').update({ details: { ...details, status, told: details.told || tell } }).eq('id', id);
  if (error) throw new Error(error.message);
  if (!tell) return;
  const sent = await database().from('player_inbox').insert({ player_id: details.player, kind: BUG_FIXED_KIND, details: { words: details.words, page: details.page } });
  if (sent.error) throw new Error(sent.error.message);
}
