// SvS Preparation's title appointments (supabase/svs-prep.sql): per preparation week, the R4s' settings, each account's
// application and the confirmed spots. A list is a day and a title ('mon|vp'); a spot a half hour of the day, 0 to 47.
import { database } from './database.ts';

export interface PrepSettingsRow { prep_date: string; construction_day: 'mon' | 'tue'; research_day: 'mon' | 'tue'; vp_training: boolean }
export interface PrepApplicationRow { prep_date: string; player_id: string; player_name: string; alliance_tag: string;
  amounts: Record<string, number>; plans: Record<string, unknown>; comments: Record<string, string>; spots: Record<string, number[]> }
export interface PrepRejectedRow { prep_date: string; list: string; spot: number; player_id: string; reason?: string | null }
// A notice in a player's inbox: what happened (kind) and what it is about (details).
export interface NoticeRow { id: number; player_id: string; kind: string; details: { prep_date?: string; list?: string; spot?: number; from?: number; words?: string; page?: string; report?: number; player?: string; name?: string; request?: number; about?: string;
  // A login request whose code was made (when), or that is over (supabase/login-help-state.sql).
  made?: string; closed?: boolean;
  // Who did it, written by the database (supabase/inbox-notices.sql), and what was published.
  by?: { player?: string; name?: string; avatar?: string; president?: boolean }; battle_date?: string; together?: string; last?: string; parts?: string[] }; created_at: string; read_at: string | null }
export interface PrepConfirmedRow { prep_date: string; list: string; spot: number; player_id: string; player_name: string; alliance_tag: string }

export async function savePrepSettings(row: PrepSettingsRow): Promise<void> {
  const { error } = await database().from('svs_prep_settings').upsert(row, { onConflict: 'prep_date' });
  if (error) throw new Error(error.message);
}

// The account's application, all of it at once: what it has, its calculators, its comments, the spots it applied for.
export async function savePrepApplication(row: PrepApplicationRow): Promise<void> {
  const { error } = await database().from('svs_prep_applications').upsert(row, { onConflict: 'prep_date,player_id' });
  if (error) throw new Error(error.message);
}

// A spot given to a player, or taken back (player null).
export async function savePrepConfirmed(prepDate: string, list: string, spot: number, player: { id: string; name: string; tag: string } | null): Promise<void> {
  const { error } = player
    ? await database().from('svs_prep_confirmed').upsert({ prep_date: prepDate, list, spot, player_id: player.id, player_name: player.name, alliance_tag: player.tag },
      { onConflict: 'prep_date,list,spot' })
    : await database().from('svs_prep_confirmed').delete().eq('prep_date', prepDate).eq('list', list).eq('spot', spot);
  if (error) throw new Error(error.message);
}

// An application turned down for a spot, with what the R4 wrote for the player (kept: her, 25 Dec 20:45 "Keep the
// rejection comment because that is needed"), or taken back in (on false).
export async function savePrepRejected(prepDate: string, list: string, spot: number, playerId: string, on: boolean, reason = ''): Promise<void> {
  const { error } = on
    ? await database().from('svs_prep_rejected').upsert({ prep_date: prepDate, list, spot, player_id: playerId, reason: reason || null }, { onConflict: 'prep_date,list,spot,player_id' })
    : await database().from('svs_prep_rejected').delete().eq('prep_date', prepDate).eq('list', list).eq('spot', spot).eq('player_id', playerId);
  if (error) throw new Error(error.message);
}

// A notice put in a player's inbox, and the notices he has opened marked as read.
export async function sendNotice(playerId: string, kind: string, details: NoticeRow['details']): Promise<void> {
  const { error } = await database().from('player_inbox').insert({ player_id: playerId, kind, details });
  if (error) throw new Error(error.message);
}
export async function markNoticesRead(ids: number[]): Promise<void> {
  if (!ids.length) return;
  const { error } = await database().from('player_inbox').update({ read_at: new Date().toISOString() }).in('id', ids);
  if (error) throw new Error(error.message);
}

// A player's picture as the export can draw it (her, 27 Dec 19:19: "Why are the pictures from the export not the actual
// pictures, only stand-ins?"). The game's picture server sends a picture without the permission a browser needs to copy
// it into a downloadable image, so the database fetches it (player_picture) and hands it over as a data address. One
// fetch for each address in a visit; one that fails is asked again the next time.
const fetchedPictures = new Map<string, Promise<string | null>>();
export function playerPictureForExport(address: string): Promise<string | null> {
  const kept = fetchedPictures.get(address);
  if (kept) return kept;
  const asked: Promise<string | null> = (async () => {
    try {
      const { data, error } = await database().rpc('player_picture', { address });
      return !error && typeof data === 'string' && data.startsWith('data:image/') ? data : null;
    } catch { return null; }
  })().then(picture => { if (!picture) fetchedPictures.delete(address); return picture; });
  fetchedPictures.set(address, asked);
  return asked;
}
