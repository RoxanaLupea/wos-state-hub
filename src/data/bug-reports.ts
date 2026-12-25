import { database } from './database.ts';

// A bug report from anyone signed in: a message in the owner's inbox with what is not working, who sent it, and the
// page it was sent from (her, 25 Dec 2026: "it's gonna send me messages with everything they find, and it's gonna tell
// me in which page they sent the thing from").
export interface BugReport { words: string; page: string; address: string; name: string; screen: string }
export const BUG_REPORT_KIND = 'bug-report';
export const BUG_REPORT_TO = 'owner';

export async function sendBugReport(report: BugReport): Promise<void> {
  const { error } = await database().from('player_inbox').insert({ player_id: BUG_REPORT_TO, kind: BUG_REPORT_KIND, details: report });
  if (error) throw new Error(error.message);
}
