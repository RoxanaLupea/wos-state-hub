// The SvS preparation's points, saved from the game while it runs (supabase/svs-prep-live.sql) and read through
// supabase/svs-prep-page.sql.
import { database } from './database.ts';

// The points of one day and the alliance tag the game wrote beside them; day 0 is all days together.
export type PointsByDay = Record<string, [number, string | null]>;

export interface PrepPlayerRow {
  id: string;
  name: string;
  state: number;
  points: PointsByDay;
  picture: string | null;
  furnace: number | null;
  // Accounts of one person share this number; null when nobody added the account on the site.
  person: number | null;
  kind: string | null;
  // The alliance it is in now.
  tag: string | null;
}

export interface PrepAllianceRow { tag: string | null; name: string | null; state: number; points: PointsByDay }

export interface PrepView {
  ours: number;
  theirs: number;
  read_at: string;
  // The day that is running, null once the preparation is over.
  live: number | null;
  states: [number, number, number][];
  alliances: PrepAllianceRow[];
  players: PrepPlayerRow[];
}

// The SvS dates that have points.
export async function readPrepDates(): Promise<string[]> {
  const { data, error } = await database().rpc('svs_prep_dates');
  if (error) throw new Error(error.message);
  return ((data ?? []) as unknown[]).map(String);
}

export async function readPrepView(battleDate: string): Promise<PrepView | null> {
  const { data, error } = await database().rpc('svs_prep_view', { battle: battleDate });
  if (error) throw new Error(error.message);
  return (data ?? null) as PrepView | null;
}
