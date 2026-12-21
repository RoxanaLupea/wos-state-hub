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
  // Locked by a map keeper (supabase/map-locks.sql): only keepers and admins change it then.
  locked: boolean;
  // A tile of a locked lake or mountain kept whole (supabase/map-shapes.sql): the shape it belongs to.
  shapeId?: string;
  // On a plan: the alliance whose plan it is (supabase/map-plans.sql); none on the State map.
  planOf?: string;
}

function placedOf(row: Record<string, unknown>): PlacedElement {
  return {
    id: String(row.id), map: String(row.map ?? 'current'), kind: String(row.kind ?? ''), x: Number(row.x), y: Number(row.y),
    allianceId: row.alliance_id ? String(row.alliance_id) : null, createdAt: String(row.created_at ?? ''), locked: row.locked === true,
    planOf: row.plan_of ? String(row.plan_of) : undefined
  };
}

// Read in pages: the database gives at most 1000 rows a request, and the map has more (18 Dec: 1005, five of them
// unseen but still blocking their tiles; 19 Dec: about 6,800). The first page also says how many there are, and the
// rest are asked for all at once, not one after another (her, 19 Dec 05:26: resources took 10 to 20 seconds).
const PAGE_SIZE = 1000;
const ELEMENT_COLUMNS = 'id, map, kind, x, y, alliance_id, created_at, locked, plan_of';
async function readElementsPage(stateNumber: number, from: number, counted: boolean) {
  const { data, error, count } = await database().from('map_elements')
    .select(ELEMENT_COLUMNS, counted ? { count: 'exact' } : undefined).eq('state_number', stateNumber)
    .order('id').range(from, from + PAGE_SIZE - 1);
  if (error) throw new Error(error.message);
  return { rows: (data ?? []) as Record<string, unknown>[], count: count ?? 0 };
}
export async function readMapElements(stateNumber: number): Promise<PlacedElement[]> {
  const [first, shapes] = await Promise.all([readElementsPage(stateNumber, 0, true), readMapShapes(stateNumber)]);
  const starts: number[] = [];
  for (let from = PAGE_SIZE; from < first.count; from += PAGE_SIZE) starts.push(from);
  const rest = await Promise.all(starts.map(from => readElementsPage(stateNumber, from, false)));
  const rows = [...first.rows, ...rest.flatMap(page => page.rows)];
  return [...rows.map(placedOf), ...shapes];
}

// Lakes (and locked mountains), one row each with their tiles (x * 1200 + y), handed on as one item per tile so the
// map checks and draws them as it does every tile; their ids name the shape and the tile.
const TILE_KEY = 1200;
// Read in pages too: the database gives at most 1000 rows a request, and lakes and mountains are 2,467 (21 Dec).
async function readShapesPage(stateNumber: number, from: number, counted: boolean) {
  const { data, error, count } = await database().from('map_shapes')
    .select('id, kind, tiles, locked, locked_at', counted ? { count: 'exact' } : undefined).eq('state_number', stateNumber)
    .order('id').range(from, from + PAGE_SIZE - 1);
  if (error) throw new Error(error.message);
  return { rows: (data ?? []) as Record<string, unknown>[], count: count ?? 0 };
}
async function readMapShapes(stateNumber: number): Promise<PlacedElement[]> {
  const first = await readShapesPage(stateNumber, 0, true);
  const starts: number[] = [];
  for (let from = PAGE_SIZE; from < first.count; from += PAGE_SIZE) starts.push(from);
  const rest = await Promise.all(starts.map(from => readShapesPage(stateNumber, from, false)));
  const rows = [...first.rows, ...rest.flatMap(page => page.rows)];
  return rows.flatMap(row => ((row.tiles ?? []) as number[]).map(tile => {
    const x = Math.floor(tile / TILE_KEY), y = tile % TILE_KEY;
    return { id: `shape:${row.id}:${x},${y}`, map: 'both', kind: String(row.kind), x, y, allianceId: null,
      createdAt: String(row.locked_at ?? ''), locked: row.locked !== false, shapeId: String(row.id) };
  }));
}
// Locks a lake or mountain whole: its tiles' rows, and any locked shape it now joins, become one shape.
export async function lockShape(stateNumber: number, kind: string, ids: string[], joined: string[] = []): Promise<void> {
  const { error } = await database().rpc('lock_shape', { state: stateNumber, shape_kind: kind, ids, joined });
  if (error) throw new Error(error.message);
}
// Locks or unlocks a lake; it stays one shape either way (supabase/map-lakes.sql).
export async function setShapeLocked(shapeId: string, lock: boolean): Promise<void> {
  const { error } = await database().rpc('set_shape_locked', { shape: shapeId, lock });
  if (error) throw new Error(error.message);
}
// Unlocks a shape; it stays one shape.
export async function unlockShape(shapeId: string): Promise<void> {
  const { error } = await database().rpc('unlock_shape', { shape: shapeId });
  if (error) throw new Error(error.message);
}

export async function placeMapElement(stateNumber: number, item: { kind: string; x: number; y: number; allianceId: string | null; map: string; planOf?: string }): Promise<PlacedElement> {
  const { data, error } = await database().from('map_elements')
    .insert({ state_number: stateNumber, kind: item.kind, x: item.x, y: item.y, alliance_id: item.allianceId, map: item.map, plan_of: item.planOf ?? null })
    .select('id, map, kind, x, y, alliance_id, created_at, locked, plan_of').single();
  if (error) throw new Error(error.message);
  return placedOf(data as Record<string, unknown>);
}

// Many items at once, as the tiles of a mountain or a lake painted in one stroke (her, 16 Dec 18:37).
export async function placeMapElements(stateNumber: number, items: { kind: string; x: number; y: number; map: string }[]): Promise<PlacedElement[]> {
  const { data, error } = await database().from('map_elements')
    .insert(items.map(item => ({ state_number: stateNumber, kind: item.kind, x: item.x, y: item.y, alliance_id: null, map: item.map })))
    .select('id, map, kind, x, y, alliance_id, created_at, locked, plan_of');
  if (error) throw new Error(error.message);
  return ((data ?? []) as Record<string, unknown>[]).map(row => placedOf(row));
}

// Copies items of these kinds between the State map and an alliance's plan, only onto empty tiles; gives back those
// skipped (supabase/map-plans.sql).
export async function importMapItems(stateNumber: number, allianceId: string, toPlan: boolean, kinds: string[]): Promise<{ kind: string; x: number; y: number }[]> {
  const { data, error } = await database().rpc('import_map_items', { state: stateNumber, alliance: allianceId, to_plan: toPlan, kinds });
  if (error) throw new Error(error.message);
  return ((data ?? []) as Record<string, unknown>[]).map(row => ({ kind: String(row.kind), x: Number(row.x), y: Number(row.y) }));
}

export async function moveMapElement(id: string, x: number, y: number): Promise<void> {
  const { error } = await database().from('map_elements').update({ x, y }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function removeMapElement(id: string): Promise<void> {
  const { error } = await database().from('map_elements').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// Locks or unlocks items (a whole lake or mountain is all its tiles; her, 18 Dec 01:22), map keepers only.
export async function setMapElementsLocked(ids: string[], locked: boolean): Promise<void> {
  if (!ids.length) return;
  const { error } = await database().from('map_elements').update({ locked }).in('id', ids);
  if (error) throw new Error(error.message);
}

// Unlocks what a request names (an approved request): a lake or mountain whole, as it was locked; anything else, the
// item at that tile.
export async function unlockThingAt(stateNumber: number, thing: { x: number; y: number; kind: string }): Promise<void> {
  const items = await readMapElements(stateNumber);
  const start = items.find(one => one.x === thing.x && one.y === thing.y && one.kind.split(':')[0] === thing.kind);
  if (!start) return;
  if (start.shapeId) { await unlockShape(start.shapeId); return; }
  const group = new Map([[`${start.x},${start.y}`, start]]);
  if (start.kind === 'lake' || start.kind === 'mountain') {
    const byTile = new Map(items.filter(one => one.kind === start.kind).map(one => [`${one.x},${one.y}`, one] as [string, PlacedElement]));
    const todo = [start];
    while (todo.length) {
      const one = todo.pop()!;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const key = `${one.x + dx},${one.y + dy}`, next = byTile.get(key);
        if (next && !group.has(key)) { group.set(key, next); todo.push(next); }
      }
    }
  }
  await setMapElementsLocked(Array.from(group.values()).map(one => one.id), false);
}

// Asking a map keeper to unlock a locked thing, given by one of its tiles (supabase/map-locks.sql).
export interface UnlockRequest { id: string; x: number; y: number; kind: string; askedBy: string; askedAt: string; answer: string | null; }
export async function askToUnlock(stateNumber: number, thing: { x: number; y: number; kind: string }): Promise<void> {
  const { error } = await database().from('map_unlock_requests').insert({ state_number: stateNumber, x: thing.x, y: thing.y, kind: thing.kind });
  if (error) throw new Error(error.message);
}
export async function readUnlockRequests(stateNumber: number): Promise<UnlockRequest[]> {
  const { data, error } = await database().from('map_unlock_requests').select('id, x, y, kind, asked_by, asked_at, answer')
    .eq('state_number', stateNumber).order('asked_at', { ascending: false });
  if (error) throw new Error(error.message);
  return ((data ?? []) as Record<string, unknown>[]).map(row => ({ id: String(row.id), x: Number(row.x), y: Number(row.y), kind: String(row.kind),
    askedBy: String(row.asked_by), askedAt: String(row.asked_at), answer: row.answer ? String(row.answer) : null }));
}
export async function answerUnlockRequest(id: string, answer: 'approved' | 'declined', by: string): Promise<void> {
  const { error } = await database().from('map_unlock_requests').update({ answer, answered_by: by, answered_at: new Date().toISOString() }).eq('id', id);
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
  shapes: () => void;
}): () => void {
  const channel = database().channel('map-' + stateNumber);
  const filter = `state_number=eq.${stateNumber}`;
  channel.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'map_elements', filter },
    (payload: { new: Record<string, unknown> }) => changes.changed(placedOf(payload.new)));
  channel.on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'map_elements', filter },
    (payload: { new: Record<string, unknown> }) => changes.changed(placedOf(payload.new)));
  channel.on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'map_elements' },
    (payload: { old: Record<string, unknown> }) => changes.removed(String(payload.old.id)));
  channel.on('postgres_changes', { event: '*', schema: 'public', table: 'map_shapes' }, () => changes.shapes());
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
