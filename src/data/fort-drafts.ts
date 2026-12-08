// Plans for a Fortress season (supabase/fort-drafts.sql; Roxanne, 7 Dec): drafts, as the SvS drafts are. What everyone
// sees stays the season's fort assignments ("Published"); state managers make drafts, private to the maker until
// shared, and publish one: it is copied into the season for the phases still to come.

import { database } from './database.ts';

// One building in one phase of a draft, under "F1|3": who holds it and who its reward counts for ('' the holder).
export interface FortDraftEntry { allianceId: string; creditedTo: string; }

export interface FortDraft {
  id: number;
  season: number;
  title: string;
  isShared: boolean;
  content: Record<string, FortDraftEntry>;
  createdBy: string;
}

function draftOf(row: Record<string, any>): FortDraft {
  const content: Record<string, FortDraftEntry> = {};
  for (const [key, value] of Object.entries((row.content ?? {}) as Record<string, any>)) {
    content[key] = { allianceId: String(value?.alliance_id ?? ''), creditedTo: String(value?.credited_to ?? '') };
  }
  return { id: Number(row.id), season: Number(row.season), title: String(row.title ?? ''), isShared: Boolean(row.is_shared),
    content, createdBy: String(row.created_by) };
}

// A season's drafts the person may see (their own, and the shared ones).
export async function readFortDrafts(season: number): Promise<FortDraft[]> {
  const { data, error } = await database().from('fort_drafts').select('*').eq('season', season).order('created_at');
  if (error) throw new Error(error.message);
  return (data ?? []).map(draftOf);
}

// A new draft, private, starting from what is published for the season. Returns its id.
export async function startFortDraft(season: number, title: string): Promise<number> {
  const { data, error } = await database().rpc('start_fort_draft', { for_season: season, draft_title: title });
  if (error) throw new Error(error.message);
  return Number(data);
}

// One building in one phase changed; null takes it off the draft.
export async function setFortDraftEntry(draftId: number, key: string, entry: FortDraftEntry | null): Promise<void> {
  const value = entry ? { alliance_id: entry.allianceId, credited_to: entry.creditedTo } : null;
  const { error } = await database().rpc('set_fort_draft_entry', { draft: draftId, entry: key, entry_value: value });
  if (error) throw new Error(error.message);
}

export async function shareFortDraft(draftId: number, isShared: boolean): Promise<void> {
  const { error } = await database().from('fort_drafts').update({ is_shared: isShared }).eq('id', draftId);
  if (error) throw new Error(error.message);
}

export async function deleteFortDraft(draftId: number): Promise<void> {
  const { error } = await database().from('fort_drafts').delete().eq('id', draftId);
  if (error) throw new Error(error.message);
}

// The draft becomes what everyone sees, from fromPhase on; the phases before it stay as they are.
export async function publishFortDraft(draftId: number, fromPhase: number): Promise<void> {
  const { error } = await database().rpc('publish_fort_draft', { draft: draftId, from_phase: fromPhase });
  if (error) throw new Error(error.message);
}
