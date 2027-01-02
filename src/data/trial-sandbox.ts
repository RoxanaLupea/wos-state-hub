// The trial admin's sandbox (Roxanne, 12 Dec 14:56): "He should be able to see everything, edit everything like I can,
// but not save anything." While he is signed in, every change the site would save is kept in this browser instead,
// for the page's life, and laid over what the database answers, so he sees edits work; a reload forgets them.
// The database refuses him any writing anyway (is_admin() is false for him): this only makes the site behave.
import type { SupabaseClient } from '@supabase/supabase-js';

type Row = Record<string, any>;
type Filters = [string, unknown][];
// A change kept in the browser: rows it applies to (by their filters) and what it does to each.
interface Change { table: string; filters: Filters; apply: (row: Row) => Row | null }

const added = new Map<string, Row[]>();
const changes: Change[] = [];
let nextId = 900000000;

const matches = (row: Row, filters: Filters) => filters.every(([column, value]) => String(row[column]) === String(value));

function laidOver(table: string, rows: Row[], filters: Filters): Row[] {
  const all = [...rows, ...(added.get(table) ?? []).filter(row => matches(row, filters))];
  return all.map(row => changes.filter(change => change.table === table && matches(row, change.filters))
    .reduce<Row | null>((now, change) => (now ? change.apply(now) : null), { ...row })).filter((row): row is Row => row !== null);
}

// The rows of a table as last answered, laid over: what a draft is when it is published.
const seen = new Map<string, Map<string, Row>>();
function remember(table: string, rows: Row[]): void {
  const kept = seen.get(table) ?? new Map<string, Row>();
  for (const row of rows) if (row.id !== undefined) kept.set(String(row.id), row);
  seen.set(table, kept);
}
function rowOf(table: string, id: unknown): Row | undefined {
  const row = seen.get(table)?.get(String(id)) ?? (added.get(table) ?? []).find(one => String(one.id) === String(id));
  return row ? laidOver(table, [row], [])[0] : undefined;
}

// A write that never leaves the browser: it answers as the database would, and keeps the change.
function keptWrite(table: string, action: 'insert' | 'update' | 'upsert' | 'delete', payload: unknown, options?: Row) {
  const filters: Filters = [];
  let wantsOne = false;
  const finish = () => {
    const rows = (Array.isArray(payload) ? payload : payload ? [payload] : []) as Row[];
    let answer: Row[] = [];
    if (action === 'insert' || action === 'upsert') {
      const conflict = String(options?.onConflict ?? 'id').split(',').map(one => one.trim());
      for (const row of rows) {
        const key: Filters = conflict.filter(column => row[column] !== undefined).map(column => [column, row[column]]);
        const known = key.length && laidOver(table, [...(seen.get(table)?.values() ?? [])], key).length;
        if (action === 'upsert' && known) {
          if (!options?.ignoreDuplicates) changes.push({ table, filters: key, apply: old => ({ ...old, ...row }) });
          answer.push(row);
        } else {
          const made = { id: row.id ?? nextId++, created_at: new Date().toISOString(), ...row };
          added.set(table, [...(added.get(table) ?? []), made]);
          answer.push(made);
        }
      }
    } else if (action === 'update') {
      const values = payload as Row;
      changes.push({ table, filters: [...filters], apply: old => ({ ...old, ...values }) });
      answer = laidOver(table, [...(seen.get(table)?.values() ?? [])], filters);
    } else {
      changes.push({ table, filters: [...filters], apply: () => null });
    }
    return { data: wantsOne ? answer[0] ?? null : answer, error: null, count: answer.length, status: 200, statusText: 'OK' };
  };
  const builder: any = {
    eq(column: string, value: unknown) { filters.push([column, value]); return builder; },
    match(values: Row) { for (const [column, value] of Object.entries(values)) filters.push([column, value]); return builder; },
    single() { wantsOne = true; return builder; },
    maybeSingle() { wantsOne = true; return builder; },
    then(resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) { return Promise.resolve(finish()).then(resolve, reject); }
  };
  // Every other filter or option of a write (select, in, order, …) changes nothing here.
  return new Proxy(builder, { get: (target, name) => (name in target ? target[name] : () => builder) });
}

// A read: asked of the database, its rows then laid over with the changes kept in the browser.
function laidOverRead(table: string, query: any, filters: Filters): any {
  return new Proxy(query, {
    get(target, name) {
      if (name === 'then') {
        return (resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) => target.then((answer: any) => {
          if (answer?.error || !answer?.data) return answer;
          const rows = laidOver(table, Array.isArray(answer.data) ? answer.data : [answer.data], filters);
          remember(table, rows);
          return { ...answer, data: Array.isArray(answer.data) ? rows : rows[0] ?? null };
        }).then(resolve, reject);
      }
      const value = target[name];
      if (typeof value !== 'function') return value;
      return (...args: unknown[]) => {
        if (name === 'eq') filters.push([String(args[0]), args[1]]);
        const next = value.apply(target, args);
        return next && typeof next.then === 'function' ? laidOverRead(table, next, filters) : next;
      };
    }
  });
}

// The database functions that only read, asked of the database as they are.
const READS = new Set(['is_state_member', 'is_trial_admin', 'transfer_dates', 'site_player_ids', 'look_up_game_account', 'game_state_ranks',
  'game_rosters', 'edits_battle_rules', 'compare_states', 'battle_work_started', 'battle_attendance', 'svs_prep_dates', 'svs_prep_view']);

function keptRpc(name: string, args: Row, userId: string): { data: unknown; error: null } {
  const draftTable = name.includes('fort') ? 'fort_drafts' : 'battle_drafts';
  if (name === 'start_battle_draft' || name === 'start_fort_draft') {
    const id = nextId++;
    const row: Row = name === 'start_battle_draft'
      ? { id, battle_date: args.battle, part: args.which, title: args.draft_title ?? '', is_shared: Boolean(args.shared), content: {} }
      : { id, season: args.for_season, title: args.draft_title ?? '', is_shared: false, content: {} };
    added.set(draftTable, [...(added.get(draftTable) ?? []), { ...row, created_by: userId, updated_by: userId, created_at: new Date().toISOString() }]);
    return { data: id, error: null };
  }
  if (name === 'set_battle_draft_entry' || name === 'set_fort_draft_entry') {
    changes.push({ table: draftTable, filters: [['id', args.draft]], apply: old => {
      const content = { ...(old.content ?? {}) };
      if (args.entry_value === null || args.entry_value === undefined) delete content[args.entry]; else content[args.entry] = args.entry_value;
      return { ...old, content };
    } });
    return { data: null, error: null };
  }
  if (name === 'publish_battle_draft') {
    const draft = rowOf('battle_drafts', args.draft);
    if (draft) {
      const key: Filters = [['battle_date', draft.battle_date], ['part', draft.part]];
      changes.push({ table: 'battle_published', filters: key, apply: () => null });
      added.set('battle_published', [...(added.get('battle_published') ?? []), { id: nextId++, battle_date: draft.battle_date, part: draft.part,
        draft_id: draft.id, content: draft.content, published_by: userId, published_at: new Date().toISOString() }]);
    }
    return { data: null, error: null };
  }
  // Nicknames, skill levels, refreshes and the like: answered as done, nothing kept.
  return { data: null, error: null };
}

export function sandboxed(client: SupabaseClient, userId: () => string): SupabaseClient {
  return new Proxy(client, {
    get(target, name) {
      if (name === 'from') {
        return (table: string) => {
          const query: any = target.from(table);
          return new Proxy(query, {
            get(inner, method) {
              if (method === 'insert' || method === 'update' || method === 'upsert' || method === 'delete') {
                return (payload?: unknown, options?: Row) => keptWrite(table, method, method === 'delete' ? null : payload, options);
              }
              if (method === 'select') return (...args: unknown[]) => laidOverRead(table, inner.select(...args), []);
              const value = inner[method];
              return typeof value === 'function' ? value.bind(inner) : value;
            }
          });
        };
      }
      if (name === 'rpc') {
        return (fn: string, args: Row = {}) => (READS.has(fn) ? target.rpc(fn, args) : Promise.resolve(keptRpc(fn, args, userId())));
      }
      const value = (target as any)[name];
      return typeof value === 'function' ? value.bind(target) : value;
    }
  });
}
