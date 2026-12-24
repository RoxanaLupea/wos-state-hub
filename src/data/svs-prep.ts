// SvS Preparation's title appointments (supabase/svs-prep.sql): per preparation week, the R4s' settings, each account's
// application and the confirmed spots. A list is a day and a title ('mon|vp'); a spot a half hour of the day, 0 to 47.
import { database } from './database.ts';

export interface PrepSettingsRow { prep_date: string; construction_day: 'mon' | 'tue'; research_day: 'mon' | 'tue'; vp_training: boolean }
export interface PrepApplicationRow { prep_date: string; player_id: string; player_name: string; alliance_tag: string;
  amounts: Record<string, number>; plans: Record<string, unknown>; comments: Record<string, string>; spots: Record<string, number[]> }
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
