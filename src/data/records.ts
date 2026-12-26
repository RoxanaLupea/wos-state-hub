// Reading and writing the tables behind the working pages (availability, rosters,
// plans, members, the map, settings, roles, results, notes). Each page reads whole rows
// and shows them; a form writes one row back.
import { database } from './database.ts';
import { readEveryRow } from './read-every-row.ts';

export type Row = Record<string, unknown>;

// Said when a second result is saved for the same event, date and alliance.
export const RESULT_ALREADY_SAVED = 'A result is already saved for this date.';

// Frostdragon Tyrant: an alliance's "Level 6 reached", set by its R4s and R5s (supabase/tyrant-level-six.sql).
export async function setRosterLevelSix(rosterId: number, reached: boolean): Promise<void> {
  const { error } = await database().rpc('set_roster_level_six', { roster: rosterId, reached });
  if (error) throw new Error(error.message);
}

// The columns that put a table's rows in a fixed order, for reading it in pages: its key.
const KEY_COLUMNS: Record<string, string[]> = {
  result_details: ['result_id', 'detail_key'],
  result_opponents: ['result_id', 'slot']
};

// Every row of a table, optionally only those whose column equals a value. A table longer
// than one read (ROWS_PER_READ) is read again in pages, in the order of its key.
export async function loadRows(table: string, filters: [string, unknown][] = []): Promise<Row[]> {
  const select = () => {
    let query = database().from(table).select('*', { count: 'exact' });
    for (const [column, value] of filters) query = query.eq(column, value);
    return query;
  };
  const { data, error, count } = await select();
  if (error) throw new Error(`Could not read ${table}: ${error.message}`);
  const rows = (data ?? []) as Row[];
  if (count === null || count === undefined || count <= rows.length) return rows;
  return readEveryRow((first, last) => {
    let query = select();
    for (const column of KEY_COLUMNS[table] ?? ['id']) query = query.order(column);
    return query.range(first, last);
  }).catch(pageError => { throw new Error(`Could not read ${table}: ${pageError.message}`); }) as Promise<Row[]>;
}

// Writes one row. With an id it changes that row; with the columns that make a row
// unique it adds or replaces; otherwise it adds a new one. Returns the row as saved.
export async function saveRow(table: string, row: Row, uniqueColumns = ''): Promise<Row> {
  const id = row.id;
  const result = id !== undefined && id !== null && id !== ''
    ? await database().from(table).update(withoutId(row)).eq('id', id).select().single()
    : uniqueColumns
      ? await database().from(table).upsert(withoutId(row), { onConflict: uniqueColumns }).select().single()
      : await database().from(table).insert(withoutId(row)).select().single();
  if (result.error && table === 'results' && result.error.code === '23505') throw new Error(RESULT_ALREADY_SAVED);
  if (result.error) throw new Error(`Could not save: ${result.error.message}`);
  return (result.data ?? row) as Row;
}

export async function deleteRow(table: string, column: string, value: unknown): Promise<void> {
  const { error } = await database().from(table).delete().eq(column, value);
  if (error) throw new Error(`Could not remove it: ${error.message}`);
}

function withoutId(row: Row): Row {
  const copy = { ...row };
  delete copy.id;
  return copy;
}
