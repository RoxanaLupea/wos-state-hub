// The Hive map's placed items (supabase/map-elements.sql): banners, alliance resources, facilities, placed on the
// state map by admins and alliance leaders. x and y are the item's bottom tile, as the game gives coordinates.
import { database } from './database.ts';

export interface PlacedElement {
  id: string;
  map: string;
  kind: string;
  x: number;
  y: number;
  allianceId: string | null;
  createdAt: string;
}

function placedOf(row: Record<string, unknown>): PlacedElement {
  return {
    id: String(row.id), map: String(row.map ?? 'current'), kind: String(row.kind ?? ''), x: Number(row.x), y: Number(row.y),
    allianceId: row.alliance_id ? String(row.alliance_id) : null, createdAt: String(row.created_at ?? '')
  };
}

export async function readMapElements(stateNumber: number): Promise<PlacedElement[]> {
  const { data, error } = await database().from('map_elements')
    .select('id, map, kind, x, y, alliance_id, created_at').eq('state_number', stateNumber);
  if (error) throw new Error(error.message);
  return ((data ?? []) as Record<string, unknown>[]).map(placedOf);
}

export async function placeMapElement(stateNumber: number, item: { kind: string; x: number; y: number; allianceId: string | null; map: string }): Promise<PlacedElement> {
  const { data, error } = await database().from('map_elements')
    .insert({ state_number: stateNumber, kind: item.kind, x: item.x, y: item.y, alliance_id: item.allianceId, map: item.map })
    .select('id, map, kind, x, y, alliance_id, created_at').single();
  if (error) throw new Error(error.message);
  return placedOf(data as Record<string, unknown>);
}

// Many items at once, as the tiles of a mountain or a lake painted in one stroke (her, 16 Dec 18:37).
export async function placeMapElements(stateNumber: number, items: { kind: string; x: number; y: number; map: string }[]): Promise<PlacedElement[]> {
  const { data, error } = await database().from('map_elements')
    .insert(items.map(item => ({ state_number: stateNumber, kind: item.kind, x: item.x, y: item.y, alliance_id: null, map: item.map })))
    .select('id, map, kind, x, y, alliance_id, created_at');
  if (error) throw new Error(error.message);
  return ((data ?? []) as Record<string, unknown>[]).map(row => placedOf(row));
}

export async function moveMapElement(id: string, x: number, y: number): Promise<void> {
  const { error } = await database().from('map_elements').update({ x, y }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function removeMapElement(id: string): Promise<void> {
  const { error } = await database().from('map_elements').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// Gives a placed HQ or trap its alliance (picked after it is placed; her, 15 Dec 19:07).
export async function setMapElementAlliance(id: string, allianceId: string | null): Promise<void> {
  const { error } = await database().from('map_elements').update({ alliance_id: allianceId }).eq('id', id);
  if (error) throw new Error(error.message);
}

// Changes what a placed item is, as a fortress's number ('fortress:3'; her, 16 Dec 17:41).
export async function setMapElementKind(id: string, kind: string): Promise<void> {
  const { error } = await database().from('map_elements').update({ kind }).eq('id', id);
  if (error) throw new Error(error.message);
}

// Puts a banner or HQ on top: where its square overlaps another alliance's, the one placed first holds the tiles, so
// its placing time is moved before theirs (her yes, 16 Dec 18:32).
export async function setMapElementPlacedAt(id: string, createdAt: string): Promise<void> {
  const { error } = await database().from('map_elements').update({ created_at: createdAt }).eq('id', id);
  if (error) throw new Error(error.message);
}

// Live editing of the map (her, 18 Dec 00:13): every element placed, changed or removed in the state, and every lake
// piece or corner change, arrives as it is made. Deletes carry only the id. Returns the function that stops listening.
export function watchMapElements(stateNumber: number, changes: {
  changed: (element: PlacedElement) => void;
  removed: (id: string) => void;
  lakes: () => void;
}): () => void {
  const channel = database().channel('map-' + stateNumber);
  const filter = `state_number=eq.${stateNumber}`;
  channel.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'map_elements', filter },
    (payload: { new: Record<string, unknown> }) => changes.changed(placedOf(payload.new)));
  channel.on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'map_elements', filter },
    (payload: { new: Record<string, unknown> }) => changes.changed(placedOf(payload.new)));
  channel.on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'map_elements' },
    (payload: { old: Record<string, unknown> }) => changes.removed(String(payload.old.id)));
  channel.on('postgres_changes', { event: '*', schema: 'public', table: 'lake_pieces', filter }, () => changes.lakes());
  channel.on('postgres_changes', { event: '*', schema: 'public', table: 'lake_corners', filter }, () => changes.lakes());
  // deletes cannot be filtered
  channel.on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'lake_pieces' }, () => changes.lakes());
  channel.on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'lake_corners' }, () => changes.lakes());
  channel.subscribe();
  return () => { void database().removeChannel(channel); };
}

// Who is on the map and what each has selected (her, 18 Dec 00:21: "maybe show me even when someone selected a
// tile"): shared between open maps only, never saved. Returns how to share one's own selection, and how to stop.
export interface MapSelection { userId: string; name: string; x: number; y: number; size: number; }
export function shareMapSelections(stateNumber: number, me: { id: string; name: string }, others: (list: MapSelection[]) => void):
  { share: (selection: { x: number; y: number; size: number } | null) => void; stop: () => void } {
  const channel = database().channel('map-people-' + stateNumber, { config: { presence: { key: me.id } } });
  const read = () => {
    const state = (channel.presenceState?.() ?? {}) as Record<string, Record<string, unknown>[]>;
    others(Object.entries(state).filter(([key]) => key !== me.id).flatMap(([, list]) => list.slice(-1))
      .filter(one => typeof one.x === 'number').map(one => one as unknown as MapSelection));
  };
  channel.on?.('presence', { event: 'sync' }, read);
  let ready = false, waiting: Record<string, unknown> | null = null;
  channel.subscribe((status: string) => {
    if (status !== 'SUBSCRIBED') return;
    ready = true;
    if (waiting) void channel.track?.(waiting);
  });
  return {
    share: selection => {
      const payload = { userId: me.id, name: me.name, ...(selection ?? {}) };
      if (ready) void channel.track?.(payload); else waiting = payload;
    },
    stop: () => { void database().removeChannel(channel); }
  };
}
