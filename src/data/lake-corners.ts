// Lake corners turned by hand (supabase/lake-corners.sql): to land (her, 17 Dec 15:01), or to ice where 2 water tiles
// face each other across it (ice; her, 18 Dec 00:58). x and y are the corner: the bottom point of tile x, y. Without a
// row, the algorithm decides the corner.
import { database } from './database.ts';

export interface Corner { x: number; y: number; ice?: boolean; }

export async function readLakeCorners(stateNumber: number): Promise<Corner[]> {
  const { data, error } = await database().from('lake_corners').select('x, y, ice').eq('state_number', stateNumber);
  if (error) throw new Error(error.message);
  return ((data ?? []) as Record<string, unknown>[]).map(row => ({ x: Number(row.x), y: Number(row.y), ice: row.ice === true }));
}

export async function addLakeCorners(stateNumber: number, corners: Corner[]): Promise<void> {
  if (!corners.length) return;
  const { error } = await database().from('lake_corners')
    .upsert(corners.map(one => ({ state_number: stateNumber, x: one.x, y: one.y, ice: one.ice === true })), { onConflict: 'state_number,x,y' });
  if (error) throw new Error(error.message);
}

export async function removeLakeCorners(stateNumber: number, corners: Corner[]): Promise<void> {
  for (const one of corners) {
    const { error } = await database().from('lake_corners').delete().eq('state_number', stateNumber).eq('x', one.x).eq('y', one.y);
    if (error) throw new Error(error.message);
  }
}
