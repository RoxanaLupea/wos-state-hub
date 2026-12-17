// Lake corners turned to land by hand (supabase/lake-corners.sql; her, 17 Dec 15:01). x and y are the corner: the
// bottom point of tile x, y. Without a row, the algorithm decides the corner.
import { database } from './database.ts';

export interface Corner { x: number; y: number; }

export async function readLakeCorners(stateNumber: number): Promise<Corner[]> {
  const { data, error } = await database().from('lake_corners').select('x, y').eq('state_number', stateNumber);
  if (error) throw new Error(error.message);
  return ((data ?? []) as Record<string, unknown>[]).map(row => ({ x: Number(row.x), y: Number(row.y) }));
}

export async function addLakeCorners(stateNumber: number, corners: Corner[]): Promise<void> {
  if (!corners.length) return;
  const { error } = await database().from('lake_corners')
    .upsert(corners.map(one => ({ state_number: stateNumber, x: one.x, y: one.y })), { onConflict: 'state_number,x,y' });
  if (error) throw new Error(error.message);
}

export async function removeLakeCorners(stateNumber: number, corners: Corner[]): Promise<void> {
  for (const one of corners) {
    const { error } = await database().from('lake_corners').delete().eq('state_number', stateNumber).eq('x', one.x).eq('y', one.y);
    if (error) throw new Error(error.message);
  }
}
