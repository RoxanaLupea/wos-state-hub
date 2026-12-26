// Saving what is edited in place: an event's repeat, one date's change, a fort's holder
// and battle time. Who may do which is decided where the pencils are drawn; the
// database's own access rules are the real check.
import type { Schedule } from '../calendar/occurrences.ts';
import { database } from './database.ts';
import { refuseWhileSampleShown } from './preview-sample.ts';

// A time typed as "20:00" or "2000" is kept as "20:00"; an empty one is no time.
export function cleanTime(typed: string): string | null {
  const digits = typed.replace(/[^0-9]/g, '');
  if (!digits) return null;
  const padded = digits.length <= 2 ? digits.padStart(2, '0') + '00' : digits.padStart(4, '0');
  const hours = Number(padded.slice(0, 2));
  const minutes = Number(padded.slice(2, 4));
  if (hours > 23 || minutes > 59) throw new Error(`"${typed}" is not a time of day.`);
  return padded.slice(0, 2) + ':' + padded.slice(2, 4);
}

function failed(what: string, error: { message: string } | null): void {
  if (error) throw new Error(`Could not save ${what}: ${error.message}`);
}

export interface ScheduleRepeat {
  firstDate: string;
  repeatEveryDays: number | null;
  lengthDays: number | null;
  startTimeUtc: string | null;
  endTimeUtc: string | null;
  datesAreEstimated: boolean;
  yearlyRule: string | null;
}

// The owner sets an event's dates and how often it repeats.
export async function saveScheduleRepeat(scheduleId: string, repeat: ScheduleRepeat, userId: string): Promise<void> {
  const { error } = await database().from('schedules').update({
    first_date: repeat.firstDate,
    repeat_every_days: repeat.repeatEveryDays,
    length_days: repeat.lengthDays,
    start_time_utc: repeat.startTimeUtc,
    end_time_utc: repeat.endTimeUtc,
    dates_are_estimated: repeat.datesAreEstimated,
    yearly_rule: repeat.yearlyRule,
    updated_by: userId,
    updated_at: new Date().toISOString()
  }).eq('id', scheduleId);
  failed('the dates', error);
}

// An alliance's R4 or R5 sets their own alliance's time for the events where the
// alliance picks it.
export async function saveAllianceTime(
  scheduleId: string, times: { startTimeUtc: string | null; endTimeUtc: string | null }, userId: string
): Promise<void> {
  const { error } = await database().from('schedules').update({
    start_time_utc: times.startTimeUtc,
    end_time_utc: times.endTimeUtc,
    updated_by: userId,
    updated_at: new Date().toISOString()
  }).eq('id', scheduleId);
  failed('the time', error);
}

export interface DateChangeEdit {
  movedToDate: string | null;
  startTimeUtc: string | null;
  endTimeUtc: string | null;
  // For an event whose dates are estimated: this run's day is confirmed.
  isConfirmed: boolean;
  note: string | null;
}

// One run that differs from the pattern: moved, other times, confirmed, or a note for
// that date (the state's own rules for one Brothers in Arms, for example).
export async function saveDateChange(
  scheduleId: string, originalDate: string, change: DateChangeEdit, userId: string
): Promise<void> {
  const { error } = await database().from('event_occurrences').upsert({
    schedule_id: scheduleId,
    original_date: originalDate,
    moved_to_date: change.movedToDate,
    start_time_utc: change.startTimeUtc,
    end_time_utc: change.endTimeUtc,
    confirmed_date: change.isConfirmed ? (change.movedToDate ?? originalDate) : null,
    confirmed_by: change.isConfirmed ? userId : null,
    confirmed_at: change.isConfirmed ? new Date().toISOString() : null,
    note: change.note,
    updated_by: userId,
    updated_at: new Date().toISOString()
  }, { onConflict: 'schedule_id,original_date' });
  failed('the change', error);
}

// Who holds a fort in a phase, and when its battle starts.
export async function saveFortAssignment(
  place: { season: number; phase: number; fort: string },
  // creditedTo: who the reward counts for. Empty is the holder (an academy's main
  // alliance), 'shared' is the whole state, or an alliance's id.
  holding: { allianceId: string; creditedTo: string; battleAt: string | null },
  userId: string
): Promise<void> {
  refuseWhileSampleShown();
  const { error } = await database().from('fort_assignments').upsert({
    season: place.season,
    phase: place.phase,
    fort: place.fort,
    alliance_id: holding.allianceId,
    credited_to: holding.creditedTo || null,
    battle_time_utc: holding.battleAt,
    updated_by: userId,
    updated_at: new Date().toISOString()
  }, { onConflict: 'season,phase,fort' });
  failed('the fort', error);
}

// An alliance's new time for an event with set times (a Foundry or Canyon legion, a Bear trap),
// repeating with the event's runs from that day (Roxanne, 28 Nov: "once we set a time for one of
// them, the following events will still follow that time").
export interface NewAllianceTime {
  eventTypeId: string;
  allianceId: string;
  // Null for an event with one time per alliance (Mercenaries).
  group: number | null;
  firstDate: string;
  repeatEveryDays: number | null;
  startTimeUtc: string;
}

// The time an alliance already has for an event's slot, whatever days it is on. A slot is saved once: the calendar
// shows only the times on the open run's days, so it can miss one (Roxanne, 27 Dec: "random mercs on the calendar").
export function savedAllianceTime(schedules: Schedule[], eventTypeId: string, allianceId: string, group: number | null): Schedule | undefined {
  return schedules.find(one => one.eventTypeId === eventTypeId && (one.allianceIds ?? '').trim() === allianceId &&
    (one.groupNumber ?? 1) === (group ?? 1));
}

// Saves an alliance's time for a slot: the one it has is changed, and only a missing one is added. The calendar and
// the alliance page both save through here.
export async function setAllianceTime(time: NewAllianceTime, saved: Schedule | undefined, userId: string): Promise<void> {
  if (!saved) return addAllianceTime(time, userId);
  const { error } = await database().from('schedules').update({
    first_date: time.firstDate,
    repeat_every_days: time.repeatEveryDays,
    start_time_utc: time.startTimeUtc,
    end_time_utc: null,
    updated_by: userId,
    updated_at: new Date().toISOString()
  }).eq('id', saved.id);
  failed('the time', error);
}

async function addAllianceTime(time: NewAllianceTime, userId: string): Promise<void> {
  const { error } = await database().from('schedules').upsert({
    id: `d-${time.allianceId}-${time.eventTypeId}-${time.group ?? 1}`,
    event_type_id: time.eventTypeId,
    first_date: time.firstDate,
    repeat_every_days: time.repeatEveryDays,
    length_days: 1,
    start_time_utc: time.startTimeUtc,
    end_time_utc: null,
    alliance_ids: time.allianceId,
    group_number: time.group,
    updated_by: userId,
    updated_at: new Date().toISOString()
  });
  failed('the new time', error);
}

// An alliance's time taken away, after the pop-up asked.
export async function removeAllianceTime(scheduleId: string): Promise<void> {
  const { error } = await database().from('schedules').delete().eq('id', scheduleId);
  failed('the removal', error);
}
