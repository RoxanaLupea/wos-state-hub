// SvS availability (supabase/battle-availability.sql): each account says when it arrives at the
// castle and when it leaves, or that it cannot attend. Times are minutes from the castle's
// start, in 15-minute steps: 0 is 12:00 UTC, 300 is 17:00 UTC (the castle's 5 hours).
import { database } from './database.ts';
import type { Invite } from './invite-rules.ts';
import type { TroopKind } from '../ui/player-profile.ts';

export const CASTLE_START_MINUTE_UTC = 12 * 60;
export const CASTLE_LENGTH_MINUTES = 5 * 60;
export const CASTLE_STEP_MINUTES = 15;

// What an event's attendance asks about: its window in UTC and the words the question uses. SvS: the Sunfire Castle,
// 12:00-17:00. Frostdragon Tyrant: the battlefield on battle day, 11:00-18:00 (the catalog's "Battlefield open"; Roxanne,
// 10 Dec: "attendance for fdt in the same way we do it for svs").
export interface BattleWindowLook { eventTypeId: string; eventWord: string; menuWord: string; question: string; startUtc: number; length: number }
export const SVS_WINDOW: BattleWindowLook = { eventTypeId: 'svs', eventWord: 'SvS', menuWord: 'SvS', question: 'When are you at the castle?', startUtc: CASTLE_START_MINUTE_UTC, length: CASTLE_LENGTH_MINUTES };
export const TYRANT_WINDOW: BattleWindowLook = { eventTypeId: 'tyrant', eventWord: 'Frostdragon Tyrant', menuWord: 'Tyrant', question: 'When are you on the battlefield?', startUtc: 11 * 60, length: 7 * 60 };

export interface BattleAnswer {
  battleDate: string;
  playerId: string;
  cannotAttend: boolean;
  arrive: number | null;
  leave: number | null;
  answeredAt: string;
  // The leader who saved it for the player (answered in game); null for the player's own answer.
  answeredBy: string | null;
}

export function answerOf(row: Record<string, unknown>): BattleAnswer {
  const minute = (value: unknown) => value === null || value === undefined ? null : Number(value);
  return {
    battleDate: String(row.battle_date), playerId: String(row.player_id), cannotAttend: Boolean(row.cannot_attend),
    arrive: minute(row.arrive_minute), leave: minute(row.leave_minute), answeredAt: String(row.answered_at ?? ''),
    answeredBy: row.answered_by ? String(row.answered_by) : null
  };
}

// An answer is saved for one account: its times, or that it cannot attend. Who saved it (the player, or a leader for the
// player) is set by the database.
export async function saveBattleAnswer(eventTypeId: string, battleDate: string, playerId: string, answer: { cannotAttend: boolean; arrive: number; leave: number }): Promise<void> {
  const { error } = await database().from('battle_availability').upsert({
    event_type_id: eventTypeId, battle_date: battleDate, player_id: playerId, cannot_attend: answer.cannotAttend,
    arrive_minute: answer.cannotAttend ? null : answer.arrive, leave_minute: answer.cannotAttend ? null : answer.leave
  }, { onConflict: 'event_type_id,battle_date,player_id' });
  if (error) throw new Error(error.message);
}

// A time of the castle as "12:45", in UTC or shifted by the player's own offset (minutes east of UTC).
export function castleClock(minute: number, offsetMinutes = 0, startUtc = CASTLE_START_MINUTE_UTC): string {
  const total = ((startUtc + minute + offsetMinutes) % 1440 + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

// One line of Attendance: the answer and the game's copy of the player, shaped as the Invites
// page's players are, so the same row draws it.
// noReply: a player picked into an alliance's list who has not answered (her, 16 Dec 13:43: "add those who were added
// in an alliance in the answer list with no reply for time").
export interface AttendanceLine { answer: BattleAnswer; player: Invite; noReply?: boolean }

const TROOP_TYPES: Record<string, TroopKind> = { infantry: 'infantry', lancer: 'lancer', marksman: 'marksmen', marksmen: 'marksmen' };
const numberOrNull = (value: unknown) =>
  value === null || value === undefined || value === '' || Number.isNaN(Number(value)) ? null : Number(value);

export async function readAttendance(battleDate: string, eventTypeId = 'svs'): Promise<AttendanceLine[]> {
  const { data, error } = await database().rpc('battle_attendance', { battle: battleDate, event_type: eventTypeId });
  if (error) throw new Error(error.message);
  return ((data ?? []) as Record<string, unknown>[]).map((row, index) => lineOf(row, index, battleDate));
}

// Players picked into a list who have not answered (her, 16 Dec 13:45: "we have the power and the troops and labyrinth
// for them too"): what the game read of them, as the attendance reads it (supabase/answer-for-player.sql), with No reply.
export async function readUnanswered(ids: string[], battleDate: string): Promise<AttendanceLine[]> {
  const numbers = ids.filter(id => /^\d+$/.test(id)).map(Number);
  if (!numbers.length) return [];
  const [players, skills] = await Promise.all([
    database().from('game_players').select('player_id, data').in('player_id', numbers),
    database().from('exalted_skill_levels').select('player_id, infantry, lancer, marksmen').in('player_id', numbers)]);
  if (players.error) throw new Error(players.error.message);
  const skillsOf = new Map(((skills.data ?? []) as Record<string, unknown>[]).map(row => [String(row.player_id), row]));
  const readOf = new Map(((players.data ?? []) as Record<string, any>[]).map(row => [String(row.player_id), row.data ?? {}]));
  return ids.map((playerId, index) => {
    const data = readOf.get(playerId) ?? {};
    const row: Record<string, unknown> = { player_id: playerId, cannot_attend: false, arrive_minute: null, leave_minute: null, answered_at: '',
      name: data.player?.nick_name ?? '', avatar: data.player?.avatar_url ?? null, power: data.player?.power ?? null,
      furnace: data.player?.furnace_level ?? null, labyrinth: data.ranks?.labyrinth ?? null,
      troops: Array.isArray(data.troops) ? data.troops.map((troop: Record<string, unknown>) =>
        ({ type: troop.type, tier: troop.tier, fc: troop.fire_crystal_level })) : [],
      skills: skillsOf.get(playerId) ?? {}, answered_by: null };
    return { ...lineOf(row, -1 - index, battleDate), noReply: true };
  });
}

function lineOf(row: Record<string, unknown>, index: number, battleDate: string): AttendanceLine {
  {
    const troops: Invite['troops'] = {};
    for (const troop of Array.isArray(row.troops) ? row.troops as Record<string, unknown>[] : []) {
      const kind = TROOP_TYPES[String(troop.type)];
      if (kind && Number(troop.tier) > 0) troops[kind] = { tier: Number(troop.tier), fc: Number(troop.fc) || 0 };
    }
    const skillRow = (row.skills ?? {}) as Record<string, unknown>;
    const skills: Invite['skills'] = {};
    for (const kind of ['infantry', 'lancer', 'marksmen'] as TroopKind[]) skills[kind] = numberOrNull(skillRow[kind]);
    const playerId = String(row.player_id);
    const player: Invite = {
      id: index, windowId: 0, playerId, list: 'ordinary', position: index, setStatus: null, transferredAt: null, gameReadAt: null,
      groupNumber: null, contactTag: '', contactName: '', contactPlayerId: '',
      name: String(row.name ?? ''), avatar: row.avatar ? String(row.avatar) : null, power: numberOrNull(row.power), state: null,
      furnace: numberOrNull(row.furnace), kills: null, labyrinth: numberOrNull(row.labyrinth), migrantScore: null,
      troops, skills, onSite: false
    };
    return { answer: answerOf({ ...row, battle_date: battleDate }), player };
  }
}
