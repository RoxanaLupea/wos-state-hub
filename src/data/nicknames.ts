// Players' nicknames, one per in-game ID, used where a full name does not fit (the castle map first). Set by battle
// planners (supabase/player-nicknames.sql), read by everyone signed in. Read once, then kept here; a save reads them
// again.
import { database } from './database.ts';

const nicknames = new Map<string, string>();
let asked = false;

// A player's nickname, or undefined when none is set (or they are not read yet).
export function nicknameOf(playerId: string): string | undefined {
  return nicknames.get(playerId);
}

// Reads every nickname once; calls back when they arrive, so the page can draw them.
export function readNicknamesOnce(whenRead: () => void): void {
  if (asked) return;
  asked = true;
  void readNicknames().then(whenRead).catch(() => { asked = false; });
}

async function readNicknames(): Promise<void> {
  const { data, error } = await database().from('player_nicknames').select('player_id, nickname');
  if (error) throw error;
  nicknames.clear();
  for (const row of data ?? []) nicknames.set(String(row.player_id), String(row.nickname));
}

// Sets a player's nickname, or clears it when the text is empty, then reads them all again.
export async function saveNickname(playerId: string, text: string): Promise<void> {
  const { error } = await database().rpc('set_nickname', { player_number: Number(playerId), nickname: text.trim() });
  if (error) throw error;
  await readNicknames();
}
