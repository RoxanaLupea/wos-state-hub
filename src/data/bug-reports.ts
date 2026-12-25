import { database } from './database.ts';

// Bug reports as tickets (her, 25 Dec 2026: "a ticket system where I can also ask for more details and they can
// respond, so a thread"): anyone signed in sends one from the top bar, with the page it was sent from; it has a status
// and a thread. A sender reads only their own; admins read all (supabase/bug-reports.sql).
export type BugStatus = 'new' | 'progress' | 'fixed';
export interface BugReportRow { id: number; created_at: string; created_by: string; player_id: string | null; player_name: string; page: string; address: string; screen: string;
  words: string; status: BugStatus; updated_at: string }
export interface BugMessageRow { id: number; report_id: number; created_at: string; created_by: string; from_admin: boolean; author_name: string; words: string }
export const BUG_REPLY_KIND = 'bug-reply';
export const BUG_FIXED_KIND = 'bug-fixed';

export async function sendBugReport(report: { words: string; page: string; address: string; screen: string; player_id: string | null; player_name: string }): Promise<void> {
  const { error } = await database().from('bug_reports').insert(report);
  if (error) throw new Error(error.message);
}
// The sender is told, in their inbox, when an admin writes in their report's thread and when it is marked fixed.
const tellSender = async (report: BugReportRow, kind: string, words: string): Promise<void> => {
  if (!report.player_id) return;
  await database().from('player_inbox').insert({ player_id: report.player_id, kind, details: { report: report.id, words, page: report.page } });
};
export async function sendBugMessage(report: BugReportRow, words: string, fromAdmin: boolean, authorName: string): Promise<void> {
  const { error } = await database().from('bug_report_messages').insert({ report_id: report.id, words, from_admin: fromAdmin, author_name: authorName });
  if (error) throw new Error(error.message);
  if (fromAdmin) await tellSender(report, BUG_REPLY_KIND, words);
}
export async function setBugStatus(report: BugReportRow, status: BugStatus): Promise<void> {
  const { error } = await database().from('bug_reports').update({ status, updated_at: new Date().toISOString() }).eq('id', report.id);
  if (error) throw new Error(error.message);
  if (status === 'fixed' && report.status !== 'fixed') await tellSender(report, BUG_FIXED_KIND, report.words);
}
