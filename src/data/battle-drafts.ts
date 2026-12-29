// Drafts and publishing for SvS Castle Battle planning (supabase/battle-drafts.sql).
// Each battle has three parts, drafted and published on their own: the plan, the battle map
// and the SvS rules. Each part has one version its editors work on together, each seeing the others' changes as they
// happen; players see only what is published, and "work in progress" until then. The Plan and Battle map pages read and write through this file only.

import { database } from './database.ts';

export type BattlePart = 'plan' | 'map' | 'rules' | 'tyrant-map' | 'tyrant-plan';

// A draft's content: one entry per element (a section, a rally row, a note, a spot), each
// under its own key, so two people editing different elements never overwrite each other.
export type DraftContent = Record<string, unknown>;

export interface BattleDraft {
  id: number;
  battleDate: string;
  part: BattlePart;
  title: string;
  isShared: boolean;
  content: DraftContent;
  createdBy: string;
  updatedBy: string | null;
  updatedAt: string;
}

export interface PublishedPart {
  battleDate: string;
  part: BattlePart;
  draftId: number | null;
  content: DraftContent;
  publishedBy: string | null;
  publishedAt: string;
}

function draftOf(row: Record<string, any>): BattleDraft {
  return {
    id: Number(row.id), battleDate: String(row.battle_date), part: row.part as BattlePart, title: String(row.title ?? ''),
    isShared: Boolean(row.is_shared), content: (row.content ?? {}) as DraftContent, createdBy: String(row.created_by),
    updatedBy: row.updated_by ? String(row.updated_by) : null, updatedAt: String(row.updated_at)
  };
}

function publishedOf(row: Record<string, any>): PublishedPart {
  return {
    battleDate: String(row.battle_date), part: row.part as BattlePart, draftId: row.draft_id === null ? null : Number(row.draft_id),
    content: (row.content ?? {}) as DraftContent, publishedBy: row.published_by ? String(row.published_by) : null,
    publishedAt: String(row.published_at)
  };
}

// The drafts of a battle (only the battle roles can read them).
export async function readBattleDrafts(battleDate: string): Promise<BattleDraft[]> {
  const { data, error } = await database().from('battle_drafts').select('*').eq('battle_date', battleDate).order('created_at');
  if (error) throw new Error(error.message);
  return (data ?? []).map(draftOf);
}

// What is published for a battle: what everyone sees.
export async function readPublishedParts(battleDate: string): Promise<PublishedPart[]> {
  const { data, error } = await database().from('battle_published').select('*').eq('battle_date', battleDate);
  if (error) throw new Error(error.message);
  return (data ?? []).map(publishedOf);
}

// Every battle whose part was published, newest first: the planners look back at what was used.
export async function readPastParts(part: BattlePart): Promise<PublishedPart[]> {
  const { data, error } = await database().from('battle_published').select('*').eq('part', part).order('battle_date', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(publishedOf);
}

// For players: whether work has started on a part not yet published ("work in progress").
export async function battleWorkStarted(battleDate: string, part: BattlePart): Promise<boolean> {
  const { data, error } = await database().rpc('battle_work_started', { battle: battleDate, which: part });
  if (error) throw new Error(error.message);
  return Boolean(data);
}

// A new draft, private unless shared, starting from the last one published of the same part.
// Returns its id.
export async function startBattleDraft(battleDate: string, part: BattlePart, title: string, isShared: boolean): Promise<number> {
  const { data, error } = await database().rpc('start_battle_draft', { battle: battleDate, which: part, draft_title: title, shared: isShared });
  if (error) throw new Error(error.message);
  return Number(data);
}

// One element of a draft changed; null removes it.
export async function setDraftEntry(draftId: number, key: string, value: unknown): Promise<void> {
  const { error } = await database().rpc('set_battle_draft_entry', { draft: draftId, entry: key, entry_value: value ?? null });
  if (error) throw new Error(error.message);
}

// The draft picked becomes what everyone sees.
export async function publishDraft(draftId: number): Promise<void> {
  const { error } = await database().rpc('publish_battle_draft', { draft: draftId });
  if (error) throw new Error(error.message);
}

// Private: only its maker sees it. Shared: everyone who edits this part does. The time it changed goes with it, so the
// version shared last is the one all of them open.
export async function shareDraft(draftId: number, isShared: boolean): Promise<void> {
  const { error } = await database().from('battle_drafts').update({ is_shared: isShared, updated_at: new Date().toISOString() }).eq('id', draftId);
  if (error) throw new Error(error.message);
}

// The players' inboxes told that a part is published (supabase/inbox-notices.sql).
export async function notifyPlayers(battleDate: string, part: BattlePart): Promise<void> {
  const { error } = await database().rpc('tell_players_published', { battle: battleDate, which: part });
  if (error) throw new Error(error.message);
}

// Taken from the players again; the version its editors work on stays.
export async function unpublishPart(battleDate: string, part: BattlePart): Promise<void> {
  const { error } = await database().from('battle_published').delete().eq('battle_date', battleDate).eq('part', part);
  if (error) throw new Error(error.message);
}

// Live editing: every change to a battle's drafts and to what is published arrives as it is
// made. Returns the function that stops listening (when the page is left).
export function watchBattle(battleDate: string, changes: {
  draft?: (draft: BattleDraft | null, removedId?: number) => void;
  published?: (part: PublishedPart) => void;
  unpublished?: (part: BattlePart) => void;
}): () => void {
  const channel = database().channel('battle-' + battleDate);
  if (changes.draft) {
    channel.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'battle_drafts', filter: `battle_date=eq.${battleDate}` },
      (payload: { new: Record<string, any> }) => changes.draft?.(draftOf(payload.new)));
    channel.on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'battle_drafts', filter: `battle_date=eq.${battleDate}` },
      (payload: { new: Record<string, any> }) => changes.draft?.(draftOf(payload.new)));
    // Deletes cannot be filtered and carry only the id: a page ignores ids it does not hold.
    channel.on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'battle_drafts' },
      (payload: { old: Record<string, any> }) => changes.draft?.(null, Number(payload.old.id)));
  }
  if (changes.published) {
    channel.on('postgres_changes', { event: '*', schema: 'public', table: 'battle_published', filter: `battle_date=eq.${battleDate}` },
      (payload: { new: Record<string, any> }) => { if (payload.new && 'part' in payload.new) changes.published?.(publishedOf(payload.new)); });
  }
  if (changes.unpublished) {
    // Not filtered by battle either: the row's own date and part are all it carries.
    channel.on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'battle_published' },
      (payload: { old: Record<string, any> }) => { if (String(payload.old.battle_date) === battleDate) changes.unpublished?.(payload.old.part as BattlePart); });
  }
  channel.subscribe();
  return () => { void database().removeChannel(channel); };
}
