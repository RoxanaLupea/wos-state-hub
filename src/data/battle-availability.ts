// SvS availability (supabase/battle-availability.sql): each account says when it arrives at the
// castle and when it leaves, or that it cannot attend. Times are minutes from the castle's
// start, in 15-minute steps: 0 is 12:00 UTC, 300 is 17:00 UTC (the castle's 5 hours).
import { database } from './database.ts';
import type { Invite } from './invite-rules.ts';
import type { TroopKind } from '../ui/player-profile.ts';

export const CASTLE_START_MINUTE_UTC = 12 * 60;
export const CASTLE_LENGTH_MINUTES = 5 * 60;
export const CASTLE_STEP_MINUTES = 15;

export interface BattleAnswer {
  battleDate: string;
  playerId: string;
  cannotAttend: boolean;
  arrive: number | null;
  leave: number | null;
  answeredAt: string;
}

export function answerOf(row: Record<string, unknown>): BattleAnswer {
  const minute = (value: unknown) => value === null || value === undefined ? null : Number(value);
  return {
    battleDate: String(row.battle_date), playerId: String(row.player_id), cannotAttend: Boolean(row.cannot_attend),
    arrive: minute(row.arrive_minute), leave: minute(row.leave_minute), answeredAt: String(row.answered_at ?? '')
  };
}

// An answer is saved for one account: its times, or that it cannot attend.
export async function saveBattleAnswer(battleDate: string, playerId: string, answer: { cannotAttend: boolean; arrive: number; leave: number }): Promise<void> {
  const { error } = await database().from('battle_availability').upsert({
    event_type_id: 'svs', battle_date: battleDate, player_id: playerId, cannot_attend: answer.cannotAttend,
    arrive_minute: answer.cannotAttend ? null : answer.arrive, leave_minute: answer.cannotAttend ? null : answer.leave
  }, { onConflict: 'event_type_id,battle_date,player_id' });
  if (error) throw new Error(error.message);
}

// A time of the castle as "12:45", in UTC or shifted by the player's own offset (minutes east of UTC).
export function castleClock(minute: number, offsetMinutes = 0): string {
  const total = ((CASTLE_START_MINUTE_UTC + minute + offsetMinutes) % 1440 + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

// One line of Attendance: the answer and the game's copy of the player, shaped as the Invites
// page's players are, so the same row draws it.
export interface AttendanceLine { answer: BattleAnswer; player: Invite }

const TROOP_TYPES: Record<string, TroopKind> = { infantry: 'infantry', lancer: 'lancer', marksman: 'marksmen', marksmen: 'marksmen' };
const numberOrNull = (value: unknown) =>
  value === null || value === undefined || value === '' || Number.isNaN(Number(value)) ? null : Number(value);

export async function readAttendance(battleDate: string): Promise<AttendanceLine[]> {
  const { data, error } = await database().rpc('battle_attendance', { battle: battleDate });
  if (error) throw new Error(error.message);
  return ((data ?? []) as Record<string, unknown>[]).map((row, index) => {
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
  });
}
