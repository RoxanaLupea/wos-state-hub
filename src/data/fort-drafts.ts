// Plans for Fortress seasons (supabase/fort-drafts.sql; Roxanne, 7 and 8 Dec): drafts, as the SvS drafts are, belonging
// to no season ("they can be the same season after season"). What everyone sees stays a season's fort assignments
// ("Published"); state managers make drafts, private to the maker until shared, and publish one for the season on
// screen: it is copied in for the phases still to come. A plan can hold places instead of alliances ("@1ST", "@1st",
// "@EXTRA 1"); its places say which of our alliances each one is.

import { refuseWhileSampleShown } from './preview-sample.ts';
import { database } from './database.ts';

// One building in one phase of a draft, under "F1|3": who holds it and who its reward counts for ('' the holder).
export interface FortDraftEntry { allianceId: string; creditedTo: string; }

export interface FortDraft {
  id: number;
  title: string;
  isShared: boolean;
  // The buildings, under "F1|3".
  content: Record<string, FortDraftEntry>;
  // Which of our alliances each place is, by the place's name ("1ST": "dvl"); empty for a plan of alliances.
  places: Record<string, string>;
  createdBy: string;
}

function draftOf(row: Record<string, any>): FortDraft {
  const content: Record<string, FortDraftEntry> = {};
  let places: Record<string, string> = {};
  for (const [key, value] of Object.entries((row.content ?? {}) as Record<string, any>)) {
    if (key === 'places') { places = { ...(value ?? {}) }; continue; }
    content[key] = { allianceId: String(value?.alliance_id ?? ''), creditedTo: String(value?.credited_to ?? '') };
  }
  return { id: Number(row.id), title: String(row.title ?? ''), isShared: Boolean(row.is_shared), content, places,
    createdBy: String(row.created_by) };
}

// The drafts the person may see (their own, and the shared ones).
export async function readFortDrafts(): Promise<FortDraft[]> {
  const { data, error } = await database().from('fort_drafts').select('*').order('created_at');
  if (error) throw new Error(error.message);
  return (data ?? []).map(draftOf);
}

// A new draft, private, starting from what is published for the season on screen. Returns its id.
export async function startFortDraft(season: number, title: string): Promise<number> {
  refuseWhileSampleShown();
  const { data, error } = await database().rpc('start_fort_draft', { for_season: season, draft_title: title });
  if (error) throw new Error(error.message);
  return Number(data);
}

// One building in one phase changed; null takes it off the draft.
export async function setFortDraftEntry(draftId: number, key: string, entry: FortDraftEntry | null): Promise<void> {
  refuseWhileSampleShown();
  const value = entry ? { alliance_id: entry.allianceId, credited_to: entry.creditedTo } : null;
  const { error } = await database().rpc('set_fort_draft_entry', { draft: draftId, entry: key, entry_value: value });
  if (error) throw new Error(error.message);
}

// Which of our alliances each place of the plan is.
export async function setFortDraftPlaces(draftId: number, places: Record<string, string>): Promise<void> {
  refuseWhileSampleShown();
  const { error } = await database().rpc('set_fort_draft_entry', { draft: draftId, entry: 'places', entry_value: places });
  if (error) throw new Error(error.message);
}

export async function shareFortDraft(draftId: number, isShared: boolean): Promise<void> {
  refuseWhileSampleShown();
  const { error } = await database().from('fort_drafts').update({ is_shared: isShared }).eq('id', draftId);
  if (error) throw new Error(error.message);
}

// A draft's name, typed in place while planning.
export async function renameFortDraft(draftId: number, title: string): Promise<void> {
  refuseWhileSampleShown();
  const { error } = await database().from('fort_drafts').update({ title }).eq('id', draftId);
  if (error) throw new Error(error.message);
}

export async function deleteFortDraft(draftId: number): Promise<void> {
  refuseWhileSampleShown();
  const { error } = await database().from('fort_drafts').delete().eq('id', draftId);
  if (error) throw new Error(error.message);
}

// The draft becomes what everyone sees for a season, from fromPhase on; the phases before it stay as they are.
export async function publishFortDraft(draftId: number, season: number, fromPhase: number): Promise<void> {
  refuseWhileSampleShown();
  const { error } = await database().rpc('publish_fort_draft', { draft: draftId, for_season: season, from_phase: fromPhase });
  if (error) throw new Error(error.message);
}
