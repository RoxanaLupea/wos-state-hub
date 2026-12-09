import { database } from './database.ts';

export interface Alliance {
  id: string;
  name: string;
  tag: string;
  mainAllianceId: string | null;
  // One of the state's main alliances (Roxanne, 9 Dec: "Main are first 4"): its card shows every event time, a dash
  // where none is set yet.
  isMain: boolean;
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
    .select('id, name, tag, main_alliance_id, base_color, second_color, accent_color, logo_file, sort_order, left_on, is_main')
    .eq('status', 'approved')
    .order('sort_order');

  if (error) throw new Error('Could not read the alliances: ' + error.message);

  return (data ?? []).map(row => ({
    id: row.id,
    name: row.name,
    tag: row.tag,
    mainAllianceId: row.main_alliance_id,
    isMain: row.is_main === true,
    baseColor: row.base_color,
    secondColor: row.second_color,
    accentColor: row.accent_color,
    sortOrder: row.sort_order,
    logoFile: row.logo_file,
    leftOn: row.left_on
  }));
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
