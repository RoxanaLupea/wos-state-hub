// Stands in for @supabase/supabase-js when rendering in Claude's workspace, where the
// package cannot be installed. It answers the site's queries from a copy of the real
// tables in data/main.json, which is never committed (see fetch-data.sql).
//
// Changes (insert, update, upsert, delete) are kept in memory for the page's life, so
// editing can be tried here; nothing reaches the real database. Signing in is stood in
// too: a render signs in by putting a session in localStorage under
// "standInSession" ({ "user": { "id": "...", "user_metadata": { "full_name": "..." } } }).
import tables from './data/main.json';

let nextId = 100000;

function query(table) {
  tables[table] = tables[table] ?? [];
  const all = tables[table];
  let rows = all.slice();
  const filters = [];
  let action = 'select';
  let payload = null;
  let single = '';
  let conflictColumns = ['id'];
  const orders = [];
  let firstRow = 0;
  let rowCount = Infinity;
  let wantsCount = false;
  // A column read inside a JSON value ("boards:data->boards"), as the database answers it.
  let picked = '';
  const fromJson = row => {
    const parts = picked.split(',').map(one => one.trim()).filter(one => one.includes('->'));
    if (!parts.length) return row;
    const copy = { ...row };
    for (const part of parts) {
      const [alias, path] = part.includes(':') ? part.split(':') : [part.split('->').pop(), part];
      const [column, ...keys] = path.replace(/->>/g, '->').split('->');
      copy[alias] = keys.reduce((value, key) => (value == null ? value : value[key]), row[column]) ?? null;
    }
    return copy;
  };

  const matches = row => filters.every(test => test(row));
  const builder = {
    select(columns, options = {}) { wantsCount = options.count === 'exact'; picked = columns ?? ''; return builder; },
    eq(column, value) { filters.push(row => row[column] === value); rows = rows.filter(row => row[column] === value); return builder; },
    neq(column, value) { filters.push(row => row[column] !== value); rows = rows.filter(row => row[column] !== value); return builder; },
    in(column, values) { filters.push(row => values.includes(row[column])); rows = rows.filter(row => values.includes(row[column])); return builder; },
    gte(column, value) { filters.push(row => row[column] >= value); rows = rows.filter(row => row[column] >= value); return builder; },
    lte(column, value) { filters.push(row => row[column] <= value); rows = rows.filter(row => row[column] <= value); return builder; },
    // not(column, 'is', null) as the site uses it: rows whose value at that path is there.
    not(column, operator, value) {
      const [name, ...keys] = column.replace(/->>/g, '->').split('->');
      const valueOf = row => keys.reduce((one, key) => (one == null ? one : one[key]), row[name]);
      if (operator === 'is' && value === null) { filters.push(row => valueOf(row) != null); rows = rows.filter(row => valueOf(row) != null); }
      return builder;
    },
    is(column, value) { filters.push(row => row[column] === value); rows = rows.filter(row => row[column] === value); return builder; },
    order(column, options = {}) { orders.push({ column, direction: options.ascending === false ? -1 : 1 }); return builder; },
    limit(count) { rowCount = count; return builder; },
    range(first, last) { firstRow = first; rowCount = last - first + 1; return builder; },
    single() { single = 'single'; return builder; },
    maybeSingle() { single = 'maybe'; return builder; },
    insert(values) { action = 'insert'; payload = values; return builder; },
    upsert(values, options = {}) {
      action = 'upsert'; payload = values;
      if (options.onConflict) conflictColumns = options.onConflict.split(',').map(one => one.trim());
      return builder;
    },
    update(values) { action = 'update'; payload = values; return builder; },
    delete() { action = 'delete'; return builder; },
    then(resolve, reject) {
      // Sorted by the first order given, then the next, as the database does.
      rows.sort((left, right) => {
        for (const { column, direction } of orders) {
          if (left[column] > right[column]) return direction;
          if (left[column] < right[column]) return -direction;
        }
        return 0;
      });
      const count = rows.length;
      // Like the real project, one request hands back at most 1000 rows.
      let data = rows.slice(firstRow, firstRow + Math.min(rowCount, 1000)).map(fromJson);
      // Every write that reaches the stand-in is counted, so a render can check that a sandbox saved nothing.
      if (action !== 'select') (window.__standInWrites = window.__standInWrites ?? []).push(action + ' ' + table);
      if (action === 'insert' || action === 'upsert') {
        const list = Array.isArray(payload) ? payload : [payload];
        // An in-game ID another login has, refused as the database refuses it.
        if (table === 'game_accounts' && list.some(one => one.in_game_id === '999999999')) return resolve({ data: null, error: { code: '23505', message: 'duplicate' } });
        data = list.map(values => {
          // An upsert updates the row that has the same values in its conflict columns.
          const existing = action === 'upsert' && conflictColumns.every(column => values[column] !== undefined)
            ? all.find(row => conflictColumns.every(column => row[column] === values[column])) : null;
          if (existing) return Object.assign(existing, values);
          const row = { id: nextId++, ...values };
          all.push(row);
          return row;
        });
      } else if (action === 'update') {
        data = all.filter(matches).map(row => Object.assign(row, payload));
      } else if (action === 'delete') {
        data = all.filter(matches);
        for (const row of data) all.splice(all.indexOf(row), 1);
      }
      if (single) data = data[0] ?? null;
      return Promise.resolve({ data, error: null, count: wantsCount ? count : null }).then(resolve, reject);
    }
  };
  return builder;
}

const auth = {
  async getSession() {
    try {
      const stored = JSON.parse(window.localStorage.getItem('standInSession') ?? 'null');
      return { data: { session: stored }, error: null };
    } catch {
      return { data: { session: null }, error: null };
    }
  },
  // standInLogins: who each login opens ({ google: user, discord: user }), for trying two logins of one person.
  async signInWithOAuth({ provider, options } = {}) {
    const logins = JSON.parse(localStorage.getItem('standInLogins') ?? 'null');
    if (logins?.[provider]) {
      localStorage.setItem('standInSession', JSON.stringify({ user: logins[provider], access_token: provider, refresh_token: provider }));
      window.location.assign(options.redirectTo + '#stand-in' + Math.random());
      window.location.reload();
      return { data: {}, error: null };
    }
    window.localStorage.setItem('standInSession', JSON.stringify({
      user: { id: 'stand-in-user', user_metadata: { full_name: 'Stand-in player' } }
    }));
    window.location.reload();
    return { data: {}, error: null };
  },
  // Connecting Discord or Google: it "goes there" and comes back connected, or with the problem in standInConnect.
  async linkIdentity({ provider, options }) {
    const problem = localStorage.getItem('standInConnect');
    if (problem === 'refused') return { error: { code: 'manual_linking_disabled' } };
    if (!problem) { const kept = JSON.parse(localStorage.getItem('standInSession')); kept.user.app_metadata.providers.push(provider); localStorage.setItem('standInSession', JSON.stringify(kept)); }
    window.location.assign(options.redirectTo + (problem ? `?error=server_error&error_code=${problem}#error=server_error&error_code=${problem}` : '#stand-in'));
    return { error: null };
  },
  async getUser() { return { data: { user: (await auth.getSession()).data.session?.user ?? null }, error: null }; },
  async refreshSession() {
    const kept = (await auth.getSession()).data.session;
    const joined = JSON.parse(localStorage.getItem('standInJoined') ?? 'null');
    if (kept && joined) { kept.user = joined; localStorage.setItem('standInSession', JSON.stringify(kept)); }
    return { error: null };
  },
  async setSession(session) {
    const logins = JSON.parse(localStorage.getItem('standInLogins') ?? 'null');
    if (logins?.[session?.access_token]) { localStorage.setItem('standInSession', JSON.stringify({ user: logins[session.access_token], ...session })); return { error: null }; }
    localStorage.setItem('standInSession', JSON.stringify({ user: { id: '00000000-0000-0000-0000-00000000aaaa', user_metadata: { name: 'TestPlayer' } } }));
    return { error: null };
  },
  async signOut() {
    window.localStorage.removeItem('standInSession');
    return { error: null };
  },
  onAuthStateChange() {
    return { data: { subscription: { unsubscribe() {} } } };
  }
};

// The database functions the site calls, answered from the same copy of the tables.
async function rpc(name, args) {
  if (/^(set_|start_|publish_|mark_|ask_)/.test(name)) (window.__standInWrites = window.__standInWrites ?? []).push('rpc ' + name);
  const players = tables.game_players ?? [];
  // The attendance answers with each player's troops (add-test-tyrant.py puts made-up ones in the copy).
  // Tyrant: an alliance's Level 6 reached, as supabase/tyrant-level-six.sql does.
  if (name === 'set_roster_level_six') {
    const roster = (tables.rosters ?? []).find(one => Number(one.id) === Number(args.roster));
    if (roster) roster.chest_level_six = args.reached;
    return { data: null, error: roster ? null : { message: 'No such roster' } };
  }
  // A nickname set or cleared, as supabase/player-nicknames.sql does.
  if (name === 'set_nickname') {
    tables.player_nicknames = (tables.player_nicknames ?? []).filter(one => one.player_id !== args.player_number);
    if (String(args.nickname ?? '').trim()) tables.player_nicknames.push({ player_id: args.player_number, nickname: String(args.nickname).trim() });
    return { data: null, error: null };
  }
  // Locked lakes and mountains kept whole, as supabase/map-shapes.sql does.
  if (name === 'lock_shape') {
    const rows = (tables.map_elements ?? []).filter(one => args.ids.includes(one.id));
    const joined = (tables.map_shapes ?? []).filter(one => (args.joined ?? []).includes(one.id));
    const tiles = [...rows.map(one => one.x * 1200 + one.y), ...joined.flatMap(one => one.tiles)];
    tables.map_shapes = [...(tables.map_shapes ?? []).filter(one => !joined.includes(one)),
      { id: 'shape-' + Math.random().toString(36).slice(2), state_number: args.state, kind: args.shape_kind, tiles, locked_at: new Date().toISOString() }];
    tables.map_elements = (tables.map_elements ?? []).filter(one => !args.ids.includes(one.id));
    (window.__standInWrites = window.__standInWrites ?? []).push('rpc lock_shape ' + tiles.length);
    return { data: null, error: null };
  }
  if (name === 'unlock_shape') {
    const shape = (tables.map_shapes ?? []).find(one => one.id === args.shape);
    if (shape) {
      tables.map_shapes = tables.map_shapes.filter(one => one !== shape);
      tables.map_elements = [...(tables.map_elements ?? []), ...shape.tiles.map(tile => ({ id: 'row-' + Math.random().toString(36).slice(2),
        state_number: shape.state_number, map: 'both', kind: shape.kind, x: Math.floor(tile / 1200), y: tile % 1200, alliance_id: null, locked: false, created_at: new Date().toISOString() }))];
    }
    (window.__standInWrites = window.__standInWrites ?? []).push('rpc unlock_shape');
    return { data: null, error: null };
  }
  // A lake locked or unlocked stays one shape (supabase/map-lakes.sql).
  if (name === 'set_shape_locked') {
    const shape = (tables.map_shapes ?? []).find(one => one.id === args.shape);
    if (shape) shape.locked = !!args.lock;
    (window.__standInWrites = window.__standInWrites ?? []).push('rpc set_shape_locked ' + args.lock);
    return { data: null, error: null };
  }
  if (name === 'battle_attendance') return { data: tables.battle_attendance_rows ?? [], error: null };
  if (name === 'look_up_game_account') {
    const row = players.find(one => one.player_id === args.player_number);
    const player = row?.data?.player;
    return { data: player ? { name: player.nick_name, avatar: player.avatar_url ?? null, power: player.power ?? null, state: player.kid ?? null,
      alliance: player.alliance?.abbr ?? null, furnace: player.furnace_level ?? null } : null, error: null };
  }
  // A render is signed in as one of the state's players, unless RENDER_GUEST_LINKLESS marks it as one without a linked
  // account in the state (the copy holds no game players to check).
  // Fortress Season's plans (supabase/fort-drafts.sql), on the copy.
  if (name === 'start_fort_draft') {
    const drafts = (tables.fort_drafts ??= []);
    const content = {};
    for (const row of tables.fort_assignments ?? []) {
      if (row.season === args.for_season) content[row.fort + '|' + row.phase] = { alliance_id: row.alliance_id, credited_to: row.credited_to ?? '' };
    }
    const userId = JSON.parse(window.localStorage.getItem('standInSession') ?? 'null')?.user?.id ?? '';
    const id = 1 + drafts.reduce((most, one) => Math.max(most, one.id), 0);
    drafts.push({ id, season: null, title: args.draft_title ?? '', is_shared: false, content, created_by: userId,
      created_at: new Date().toISOString() });
    return { data: id, error: null };
  }
  if (name === 'set_fort_draft_entry') {
    const draft = (tables.fort_drafts ?? []).find(one => one.id === args.draft);
    if (draft) { if (args.entry_value === null) delete draft.content[args.entry]; else draft.content[args.entry] = args.entry_value; }
    return { data: null, error: null };
  }
  if (name === 'publish_fort_draft') {
    const draft = (tables.fort_drafts ?? []).find(one => one.id === args.draft);
    if (!draft) return { data: null, error: { message: 'That draft is not there any more.' } };
    const season = args.for_season;
    const planned = Object.entries(draft.content).filter(([key]) => /^[^|]+[|][0-9]+$/.test(key)).map(([key, value]) => {
      const [fort, phase] = key.split('|');
      const id = String(value.alliance_id ?? '').startsWith('@') ? draft.content.places?.[value.alliance_id.slice(1)] ?? '' : value.alliance_id;
      return { fort, phase: Number(phase), alliance_id: id, credited_to: value.credited_to || null };
    }).filter(one => one.phase >= args.from_phase && one.alliance_id);
    const rows = (tables.fort_assignments ??= []);
    for (const row of rows.slice()) {
      if (row.season === season && row.phase >= args.from_phase && !planned.some(one => one.fort === row.fort && one.phase === row.phase)) rows.splice(rows.indexOf(row), 1);
    }
    for (const one of planned) {
      const row = rows.find(each => each.season === season && each.phase === one.phase && each.fort === one.fort);
      if (row) Object.assign(row, { alliance_id: one.alliance_id, credited_to: one.credited_to });
      else rows.push({ id: 1e6 + rows.length, season, phase: one.phase, fort: one.fort, alliance_id: one.alliance_id,
        credited_to: one.credited_to, reserved_for_leads: 0, battle_time_utc: null });
    }
    return { data: null, error: null };
  }
  // Two logins joined (supabase/join-logins.sql): standInJoin answers instead of 'joined'.
  if (name === 'offer_login') return { data: 'secret-' + (await auth.getSession()).data.session.user.id, error: null };
  if (name === 'login_ways_of') return { data: JSON.parse(localStorage.getItem('standInWays') ?? 'null'), error: null };
  if (name === 'join_login') {
    const answer = localStorage.getItem('standInJoin') ?? 'joined';
    const user = (await auth.getSession()).data.session.user;
    const second = Object.values(JSON.parse(localStorage.getItem('standInLogins') ?? '{}')).find(one => args.secret === 'secret-' + one.id);
    if (answer === 'joined' && second) localStorage.setItem('standInJoined', JSON.stringify({ ...user, identities: [...user.identities, ...second.identities],
      app_metadata: { providers: [...user.app_metadata.providers, ...second.app_metadata.providers] } }));
    return { data: answer, error: null };
  }
  if (name === 'is_state_member') return { data: !window.localStorage.getItem('standInNotMember'), error: null };
  if (name === 'mark_submissions_seen') {
    for (const row of tables.result_submissions ?? []) if (row.status !== 'open') row.seen_by_submitter = true;
    return { data: null, error: null };
  }
  // Admin > Compare: the one pair, "read" from the copy's states at once; a state the copy lacks counts as missing.
  if (name === 'compare_states') {
    const boardsOf = state => (tables.game_states ?? []).find(one => one.state_number === state)?.data?.boards ?? null;
    const missing = [args.first_state, args.second_state].filter(state => state && !boardsOf(state));
    tables.state_comparison = [{ id: 1, left_state: args.first_state, right_state: args.second_state,
      left_boards: args.first_state ? boardsOf(args.first_state) : null, right_boards: args.second_state ? boardsOf(args.second_state) : null,
      missing, read_at: new Date().toISOString(), refresh_asked_at: null }];
    return { data: null, error: null };
  }
  if (name === 'ask_game_refresh') {
    const row = players.find(one => one.player_id === args.player_number);
    if (row) row.refresh_asked_at = new Date().toISOString();
    return { data: row?.read_at ?? null, error: null };
  }
  if (name === 'confirm_alliance_move') {
    const row = (tables.game_player_alliances ?? []).find(one => one.player_id === args.player_number);
    if (row?.moving_since) Object.assign(row, { state_number: row.moving_state, alliance_tag: row.moving_tag, moving_state: null, moving_tag: null, moving_since: null });
    return { data: null, error: null };
  }
  if (name === 'dismiss_alliance_move') {
    const row = (tables.game_player_alliances ?? []).find(one => one.player_id === args.player_number);
    if (row?.moving_since) row.dismissed_until = new Date(Date.now() + 3 * 86400000).toISOString();
    return { data: null, error: null };
  }
  // SvS Attendance (supabase/battle-availability.sql): each answer with the game's copy of the player.
  if (name === 'battle_attendance') {
    const levels = tables.exalted_skill_levels ?? [];
    const data = (tables.battle_availability ?? []).filter(one => one.battle_date === args.battle).map(one => {
      const game = players.find(player => String(player.player_id) === String(one.player_id))?.data ?? {};
      const skill = levels.find(level => String(level.player_id) === String(one.player_id));
      return { ...one, name: game.player?.nick_name ?? null, avatar: game.player?.avatar_url ?? null,
        power: game.player?.power ?? null, furnace: game.player?.furnace_level ?? null, labyrinth: game.ranks?.labyrinth ?? null,
        troops: (game.troops ?? []).map(troop => ({ type: troop.type, tier: troop.tier, fc: troop.fire_crystal_level })),
        skills: skill ? { infantry: skill.infantry, lancer: skill.lancer, marksmen: skill.marksmen } : null };
    });
    return { data, error: null };
  }
  if (name === 'game_rosters') {
    return { data: (tables.game_alliances ?? []).map(one => ({ state_number: one.state_number, tag: one.tag, read_at: one.read_at,
      game_read_at: one.game_read_at ?? null, data: { members: one.data?.members ?? [] } })), error: null };
  }
  if (name === 'site_player_ids') {
    const onSite = new Set((tables.game_accounts ?? []).map(one => Number(one.in_game_id)));
    return { data: (args.player_ids ?? []).filter(id => onSite.has(id)), error: null };
  }
  if (name === 'transfer_dates') {
    const dates = [...new Set((tables.transfer_groups ?? []).map(one => one.transfer_date))].sort();
    return { data: dates, error: null };
  }
  if (name === 'game_state_ranks') {
    const rows = [];
    for (const state of tables.game_states ?? []) {
      for (const board of state.data?.boards ?? []) {
        for (const entry of board.rows ?? []) {
          if ((args.player_ids ?? []).includes(Number(entry.chief_id))) {
            rows.push({ player_id: Number(entry.chief_id), board: board.name, score: entry.score, label: entry.score_label ?? null, rank: entry.rank });
          }
        }
      }
    }
    return { data: rows, error: null };
  }
  if (name === 'set_game_account_kinds') {
    for (const [id, kind] of Object.entries(args.kinds ?? {})) {
      const row = (tables.game_accounts ?? []).find(one => String(one.id) === id);
      if (row) row.kind = kind;
    }
    return { data: null, error: null };
  }
  if (name === 'set_skill_level') {
    tables.exalted_skill_levels = tables.exalted_skill_levels ?? [];
    let row = tables.exalted_skill_levels.find(one => one.player_id === args.player_number);
    if (!row) { row = { player_id: args.player_number }; tables.exalted_skill_levels.push(row); }
    row[args.troop] = args.level;
    return { data: null, error: null };
  }
  // The trial admin (supabase trial admin): a render can sign in as one with localStorage standInTrial = '1'.
  if (name === 'is_trial_admin') return { data: window.localStorage.getItem('standInTrial') === '1', error: null };
  // Battle drafts (supabase/battle-drafts.sql): a new draft, and one element of it set or removed.
  if (name === 'start_battle_draft') {
    tables.battle_drafts = tables.battle_drafts ?? [];
    const id = tables.battle_drafts.reduce((most, one) => Math.max(most, one.id), 0) + 1;
    tables.battle_drafts.push({ id, battle_date: args.battle, part: args.which, title: args.draft_title ?? '', is_shared: Boolean(args.shared),
      content: {}, created_by: JSON.parse(window.localStorage.getItem('standInSession') ?? 'null')?.user?.id ?? null, created_at: new Date().toISOString() });
    return { data: id, error: null };
  }
  if (name === 'set_battle_draft_entry') {
    const draft = (tables.battle_drafts ?? []).find(one => one.id === args.draft);
    if (draft) { draft.content = { ...draft.content }; if (args.entry_value === null) delete draft.content[args.entry]; else draft.content[args.entry] = args.entry_value; }
    return { data: null, error: null };
  }
  return { data: null, error: { message: 'The stand-in has no function ' + name } };
}

// The password login's server function (supabase/functions/password-login), as it answers: the password "right-pass" and
// the code TEST-CODE-1234 are the right ones, 87654321 and 999999999 already have an account.
async function invoke(name, { body }) {
  (window.__standInWrites = window.__standInWrites ?? []).push(`function ${body.action}`);
  await new Promise(done => setTimeout(done, 120));
  const taken = ['87654321', '999999999'], session = { access_token: 'stand-in', refresh_token: 'stand-in' }, code = 'K7QM-4TXR-9WHD';
  const answers = {
    look: () => body.id === '11111111' ? { problem: 'no-player' } : { player: { name: 'SnowFox', avatar: null, state: 1458, alliance: 'DVL' } },
    signUp: () => taken.includes(body.id) ? { problem: 'taken-id' } : body.password.length < 8 ? { problem: 'password' } : { session, code },
    signIn: () => body.password === 'right-pass' ? { session } : { problem: 'wrong' },
    setPassword: () => body.code === 'TEST-CODE-1234' ? { session, code } : { problem: 'wrong-code' },
    askAdmin: () => ({ asked: true }), askLink: () => ({ asked: true }), helpCode: () => ({ code, player: '123456789' }),
    useLink: () => body.code === 'TEST-CODE-1234' ? { linked: true } : { problem: 'wrong-code' }
  };
  return { data: answers[body.action](), error: null };
}

export function createClient() {
  // Live changes from others never come in a render: a channel that does nothing.
  const channel = () => ({ on() { return this; }, subscribe() { return this; }, unsubscribe() {} });
  return { from: query, auth, rpc, functions: { invoke }, channel, removeChannel() {} };
}
