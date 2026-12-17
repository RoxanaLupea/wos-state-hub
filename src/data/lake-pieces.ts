// Lake tiles' pieces picked by hand (supabase/lake-pieces.sql; her, 17 Dec 20:14). Without a row, the algorithm
// picks the tile's piece.
import { database } from './database.ts';

export interface PickedPiece { x: number; y: number; piece: string; }

export async function readLakePieces(stateNumber: number): Promise<PickedPiece[]> {
  const { data, error } = await database().from('lake_pieces').select('x, y, piece').eq('state_number', stateNumber);
  if (error) throw new Error(error.message);
  return ((data ?? []) as Record<string, unknown>[]).map(row => ({ x: Number(row.x), y: Number(row.y), piece: String(row.piece) }));
}

export async function saveLakePieces(stateNumber: number, picks: PickedPiece[]): Promise<void> {
  if (!picks.length) return;
  const { error } = await database().from('lake_pieces')
    .upsert(picks.map(one => ({ state_number: stateNumber, x: one.x, y: one.y, piece: one.piece })), { onConflict: 'state_number,x,y' });
  if (error) throw new Error(error.message);
}

export async function removeLakePiece(stateNumber: number, x: number, y: number): Promise<void> {
  const { error } = await database().from('lake_pieces').delete().eq('state_number', stateNumber).eq('x', x).eq('y', y);
  if (error) throw new Error(error.message);
}
