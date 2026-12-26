import { database } from './database.ts';

export interface Alliance {
  id: string;
  name: string;
  tag: string;
  mainAllianceId: string | null;
  // The alliance this one takes forts for: its rewards count for that one (COW and KOT for TOP, GAL and FG1 for DVL).
  connectedToId?: string | null;
  // One of the state's main alliances (Roxanne, 9 Dec: "Main are first 4"): its card shows every event time, a dash
  // where none is set yet.
  isMain: boolean;
  // Plays as the state's alliance (Roxanne, 11 Dec: "ICE is marked as a state alliance"): first in every alliance list.
  isStateAlliance: boolean;
  baseColor: string | null;
  secondColor: string | null;
  // The colour only this alliance has, from its logo, or null until it is set.
  accentColor: string | null;
  sortOrder: number;
  // The alliance's logo, a picture in the images/alliances folder, or null until it has one.
  logoFile: string | null;
  // The day the alliance left the state, or null while it is still here.
  leftOn: string | null;
}

export async function loadAlliances(): Promise<Alliance[]> {
  const { data, error } = await database()
    .from('alliances')
    .select('id, name, tag, main_alliance_id, connected_to_id, base_color, second_color, accent_color, logo_file, sort_order, left_on, is_main, is_state_alliance')
    .eq('status', 'approved')
    .order('sort_order');

  if (error) throw new Error('Could not read the alliances: ' + error.message);

  return inAllianceOrder((data ?? []).map(row => ({
    id: row.id,
    name: row.name,
    tag: row.tag,
    mainAllianceId: row.main_alliance_id,
    connectedToId: row.connected_to_id ?? null,
    isMain: row.is_main === true,
    isStateAlliance: row.is_state_alliance === true,
    baseColor: row.base_color,
    secondColor: row.second_color,
    accentColor: row.accent_color,
    sortOrder: row.sort_order,
    logoFile: row.logo_file,
    leftOn: row.left_on
  })));
}

// The one order of every alliance list on the site (Roxanne, 11 Dec): "First are state alliances ... Then all the
// main alliances, then academies, then those who are not even academies. This is how we are going to prioritize every
// alliance list." Inside a group the alliances keep their sort order; academies follow their main alliances' order.
function groupOf(alliance: Alliance): number {
  if (alliance.isStateAlliance) return 0;
  if (alliance.isMain) return 1;
  if (alliance.mainAllianceId) return 2;
  return 3;
}

export function inAllianceOrder<T>(items: T[], allianceOf: (item: T) => Alliance = item => item as unknown as Alliance): T[] {
  const alliances = items.map(allianceOf);
  const sortOrderOf = (id: string) =>
    (alliances.find(one => one.id === id) ?? allianceById(id))?.sortOrder ?? Number.MAX_SAFE_INTEGER;
  const placeOf = (alliance: Alliance) => [
    groupOf(alliance),
    alliance.mainAllianceId ? sortOrderOf(alliance.mainAllianceId) : 0,
    alliance.sortOrder
  ];
  return items.slice().sort((left, right) => {
    const one = placeOf(allianceOf(left));
    const other = placeOf(allianceOf(right));
    for (let index = 0; index < one.length; index++) {
      if (one[index] !== other[index]) return one[index] - other[index];
    }
    return allianceOf(left).tag.localeCompare(allianceOf(right).tag);
  });
}

// The alliances still in the state. An alliance that left keeps its name on past
// records, such as the forts it held, but is no longer offered anywhere else.
export function alliancesStillHere(alliances: Alliance[]): Alliance[] {
  return alliances.filter(alliance => !alliance.leftOn);
}

// The alliances loaded for this page, so a tag can be looked up wherever a time is
// shown. Filled once the page has them.
let allianceList: Alliance[] = [];

export function rememberAlliances(alliances: Alliance[]): void {
  allianceList = alliances;
}

export function allianceById(id: string): Alliance | undefined {
  return allianceList.find(alliance => alliance.id === id) ?? placeList.find(alliance => alliance.id === id);
}

// The places of a generic Fortress plan ("1ST", "1st", "EXTRA 1"), drawn as alliances while a plan shows its places
// (Roxanne, 8 Dec), so the cells, the choices and the season totals draw them as they draw alliances.
let placeList: Alliance[] = [];
export function rememberPlaceAlliances(places: Alliance[]): void {
  placeList = places;
}

// One of our alliances by its tag, written exactly as the game does (DVL and dvl differ).
export function allianceByTag(tag: string): Alliance | undefined {
  return allianceList.find(alliance => alliance.tag === tag);
}

export function allianceTag(id: string): string {
  return allianceById(id)?.tag ?? id;
}

// An alliance and its academies count as one: a player in an academy wants to see
// the main alliance's times too.
export function allianceFamilyOf(allianceId: string | null): string[] {
  const mine = allianceId ? allianceById(allianceId) : undefined;
  if (!mine) return [];
  const mainId = mine.mainAllianceId ?? mine.id;
  return [mainId].concat(
    allianceList.filter(alliance => alliance.mainAllianceId === mainId).map(alliance => alliance.id));
}

// The groups every alliance picker shows, a row each in the site's order: the state alliances, the main alliances, the
// academies, the other alliances, then the extras (a plan's EX places).
export function allianceGroups(sorted: Alliance[]): Alliance[][];
export function allianceGroups(sorted: Alliance[], keepEmpty: true): [Alliance[], Alliance[], Alliance[], Alliance[], Alliance[]];
// The groups in order: state alliances, the mains, the academies, the others, the made-up places. Empty ones are left
// out unless asked to keep each in its place.
export function allianceGroups(sorted: Alliance[], keepEmpty = false): Alliance[][] {
  const isExtra = (alliance: Alliance) => alliance.id.startsWith('@EXTRA');
  const states = sorted.filter(alliance => alliance.isStateAlliance);
  const mains = sorted.filter(alliance => !states.includes(alliance) && alliance.isMain);
  const academies = sorted.filter(alliance => !states.includes(alliance) && !alliance.isMain && alliance.mainAllianceId);
  const others = sorted.filter(alliance =>
    !states.includes(alliance) && !mains.includes(alliance) && !academies.includes(alliance) && !isExtra(alliance));
  const groups = [states, mains, academies, others, sorted.filter(isExtra)];
  return keepEmpty ? groups : groups.filter(list => list.length);
}

// An alliance added by its tag (admins, from the Hive map): approved at once, after the others; its id is the tag in
// small letters, as the seeded ones ('dvl', 'gal').
// takenIds: the ids already used, as two tags can differ only in their capitals (TOP and top).
export async function addAllianceByTag(tag: string, sortOrder: number, userId: string | undefined, takenIds: string[] = []): Promise<string> {
  const plainId = tag.toLowerCase().replace(/[^a-z0-9]/g, '') || tag;
  let id = plainId;
  for (let number = 2; takenIds.includes(id); number += 1) id = plainId + '-' + number;
  const { error } = await database().from('alliances').insert({ id, name: tag, tag, status: 'approved', sort_order: sortOrder,
    requested_by: userId ?? null, approved_by: userId ?? null, approved_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
  return id;
}
