// SvS Castle Battle planning, the Plan and Battle map pages together (Roxanne, 3 Dec): reads a
// battle's published parts and drafts, follows the changes as they are made, and carries out
// every edit. The pages draw from battle-plan.ts and battle-map.ts; this file holds the state.
// Players see only what is published; the battle roles open a draft and edit it in place, each
// element saved on its own (src/data/battle-drafts.ts).
import { database } from '../data/database.ts';
import {
  readBattleDrafts, readPublishedParts, battleWorkStarted, startBattleDraft, setDraftEntry, shareDraft, deleteDraft,
  publishDraft, watchBattle, type BattleDraft, type BattlePart, type PublishedPart, type DraftContent
} from '../data/battle-drafts.ts';
import { forgetPlayerSearch, playerSearchChoice } from './player-search.ts';
import { type PartView } from './battle-common.ts';
import { battlePlanPage, firstPlanEntries, rallyEntry, sectionEntry, setupEntry, ralliesOfSection, type Lead } from './battle-plan.ts';
import { battleMapPage, firstRulesEntries, ruleSectionEntry, areaEntry, type SpotPlayer } from './battle-map.ts';

export interface BattleContext {
  battleDate: string;
  // The battle day's 00:00 UTC and now, in minutes.
  dayStart: number;
  now: number;
  userId: string;
  userName: string;
  signedIn: boolean;
  isAdmin: boolean;
  isPlanner: boolean;
  ourState: number;
  theirState: number | null;
  alliances: { tag: string; colour: string | null }[];
  planTab: 'plan' | 'setup';
  mapMode: 'players' | 'areas';
}

interface BattleState {
  drafts: BattleDraft[] | null;
  published: PublishedPart[] | null;
  started: Partial<Record<BattlePart, boolean>>;
  editsRules: boolean;
  open: Partial<Record<BattlePart, number | null>>;
  // The open draft is being edited in place (Edit, then Save).
  editing: Partial<Record<BattlePart, boolean>>;
  deleteAsked: number | null;
}

const PARTS: BattlePart[] = ['plan', 'map', 'rules'];
const battles = new Map<string, BattleState>();
let current: BattleContext | null = null;
let redraw: () => void = () => undefined;
let redrawWaiting = false;

// The map's tools: the area being given, the spot picked, the snapshot shown, times added.
let brush = '';
let selectedSpot: string | null = null;
let mapTime: number | null = null;
let extraTimes: number[] = [];
// The pop-up pick open (a wave's kind, a hero, a time, an area, a rule's icon).
let openPick: string | null = null;

export function setBattleRedraw(draw: () => void): void {
  redraw = draw;
  // A change from someone else waits while a field is being typed in, then draws.
  document.addEventListener('focusout', () => window.setTimeout(() => { if (redrawWaiting && !typing()) { redrawWaiting = false; redraw(); } }, 0));
}

function typing(): boolean {
  const active = document.activeElement;
  return Boolean(active && active.closest('.bt-page') && active.matches('input, textarea, select'));
}

function requestRedraw(): void {
  if (typing()) redrawWaiting = true;
  else redraw();
}

function stateOf(context: BattleContext): BattleState {
  let state = battles.get(context.battleDate);
  if (!state) {
    state = { drafts: null, published: null, started: {}, editsRules: context.isAdmin, open: {}, editing: {}, deleteAsked: null };
    battles.set(context.battleDate, state);
    void load(context, state);
  }
  return state;
}

async function load(context: BattleContext, state: BattleState): Promise<void> {
  const date = context.battleDate;
  try {
    state.published = await readPublishedParts(date);
  } catch { state.published = []; }
  if (context.signedIn && !context.isAdmin) {
    const { data } = await database().rpc('edits_battle_rules');
    state.editsRules = Boolean(data);
  }
  try {
    state.drafts = context.isPlanner || state.editsRules ? await readBattleDrafts(date) : [];
  } catch { state.drafts = []; }
  await Promise.all(PARTS.filter(part => !state.published?.some(one => one.part === part)).map(part =>
    battleWorkStarted(date, part).then(started => { state.started[part] = started; }).catch(() => undefined)));
  watchBattle(date, {
    draft: (draft, removedId) => {
      const drafts = state.drafts ?? [];
      if (draft) {
        const index = drafts.findIndex(one => one.id === draft.id);
        if (index >= 0) drafts[index] = draft; else drafts.push(draft);
      } else if (removedId !== undefined) {
        if (!drafts.some(one => one.id === removedId)) return;
        state.drafts = drafts.filter(one => one.id !== removedId);
      }
      state.drafts = state.drafts ?? drafts;
      requestRedraw();
    },
    published: part => {
      state.published = [...(state.published ?? []).filter(one => one.part !== part.part), part];
      requestRedraw();
    }
  });
  redraw();
}

function partView(context: BattleContext, state: BattleState, part: BattlePart): PartView {
  const canEdit = part === 'rules' ? state.editsRules : context.isPlanner;
  const drafts = (state.drafts ?? []).filter(one => one.part === part);
  const published = state.published?.find(one => one.part === part) ?? null;
  let open = state.open[part];
  if (open === undefined || (open !== null && !drafts.some(one => one.id === open))) open = published ? null : drafts[0]?.id ?? null;
  return { part, canEdit, drafts, published, openDraftId: canEdit ? open : null, workStarted: Boolean(state.started[part]),
    userId: context.userId, loading: state.published === null || state.drafts === null,
    deleteAsked: open !== null && state.deleteAsked === open, editing: canEdit && open !== null && Boolean(state.editing[part]) };
}

export function svsPlanMarkup(context: BattleContext): string {
  current = context;
  const state = stateOf(context);
  return battlePlanPage({ view: partView(context, state, 'plan'), tab: context.planTab, dayStart: context.dayStart, now: context.now, openPick });
}

export function svsBattleMapMarkup(context: BattleContext): string {
  current = context;
  const state = stateOf(context);
  const nowOfDay = context.now >= context.dayStart && context.now < context.dayStart + 1440 ? context.now - context.dayStart : null;
  return battleMapPage({
    map: partView(context, state, 'map'), rules: partView(context, state, 'rules'), ourState: context.ourState, theirState: context.theirState,
    allianceColour: tag => context.alliances.find(one => one.tag === tag)?.colour ?? null, allianceTags: context.alliances.map(one => one.tag),
    time: mapTime, nowOfDay, mode: context.mapMode, brush, selectedSpot, extraTimes, openPick
  });
}

// ---------------------------------------------------------------------------
// Editing

function openDraft(part: BattlePart): BattleDraft | null {
  if (!current) return null;
  const state = stateOf(current);
  const view = partView(current, state, part);
  return view.openDraftId === null ? null : state.drafts?.find(one => one.id === view.openDraftId) ?? null;
}

function reread(): void {
  if (!current) return;
  const date = current.battleDate;
  const state = stateOf(current);
  void readBattleDrafts(date).then(drafts => { state.drafts = drafts; redraw(); }).catch(() => undefined);
}

// One element of the open draft changed (null removes it): shown at once, then saved.
function setEntry(draft: BattleDraft, key: string, value: unknown): Promise<void> {
  const content: DraftContent = { ...draft.content };
  if (value === null || value === undefined) delete content[key]; else content[key] = value;
  draft.content = content;
  return setDraftEntry(draft.id, key, value ?? null).catch(error => { console.error(error); reread(); });
}

function entry(draft: BattleDraft, key: string): Record<string, any> {
  const value = draft.content[key];
  return value && typeof value === 'object' ? JSON.parse(JSON.stringify(value)) : {};
}

// Sets a value by a path such as "ratio.0" or "joiners.2.hero".
function setPath(target: Record<string, any>, path: string, value: unknown): void {
  const steps = path.split('.');
  let place: any = target;
  steps.slice(0, -1).forEach((step, index) => {
    if (place[step] === undefined || place[step] === null || typeof place[step] !== 'object') place[step] = /^\d+$/.test(steps[index + 1]) ? [] : {};
    place = place[step];
  });
  place[steps[steps.length - 1]] = value;
}

async function newDraft(part: BattlePart): Promise<void> {
  if (!current) return;
  const context = current;
  const state = stateOf(context);
  const mine = (state.drafts ?? []).filter(one => one.part === part && one.createdBy === context.userId).length;
  const title = `${context.userName || 'My'}'s draft${mine ? ' ' + (mine + 1) : ''}`;
  const id = await startBattleDraft(context.battleDate, part, title, false);
  const drafts = await readBattleDrafts(context.battleDate);
  state.drafts = drafts;
  state.open[part] = id;
  state.editing[part] = true;
  const draft = drafts.find(one => one.id === id);
  // Nothing published before: the plan starts with its usual sections, the rules with her post's.
  if (draft && !Object.keys(draft.content).length) {
    const first = part === 'plan' ? firstPlanEntries() : part === 'rules' ? firstRulesEntries() : [];
    redraw();
    for (const [key, value] of first) await setEntry(draft, key, value);
  }
  redraw();
}

// The player on a spot at a time: the last change at or before it.
function spotAt(draft: BattleDraft, time: number, where: string): SpotPlayer | null {
  let found: { time: number; player: SpotPlayer } | null = null;
  for (const [key, value] of Object.entries(draft.content)) {
    const [kind, at, place] = key.split(':');
    if (kind !== 'spot' || place !== where || !value || Number(at) > time) continue;
    if (!found || Number(at) > found.time) found = { time: Number(at), player: value as SpotPlayer };
  }
  return found && !found.player.empty ? found.player : null;
}

function act(action: string, part: BattlePart, first: string, second: string): boolean {
  if (!current) return false;
  const state = stateOf(current);
  if (action !== 'delete') state.deleteAsked = null;
  if (action === 'open') { state.open[part] = first ? Number(first) : null; state.editing[part] = false; selectedSpot = null; redraw(); return true; }
  if (action === 'edit') { state.editing[part] = true; redraw(); return true; }
  if (action === 'save') {
    // What is being typed is saved as its box is left; then back to what everyone sees.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    state.editing[part] = false;
    openPick = null;
    selectedSpot = null;
    redraw();
    return true;
  }
  if (action === 'pick') { openPick = openPick === first ? null : first; redraw(); return true; }
  if (action === 'new') { void newDraft(part).catch(error => { console.error(error); reread(); }); return true; }
  if (action === 'share') {
    const draft = state.drafts?.find(one => one.id === Number(first));
    if (draft) { draft.isShared = !draft.isShared; redraw(); void shareDraft(draft.id, draft.isShared).catch(reread); }
    return true;
  }
  if (action === 'publish') {
    void publishDraft(Number(first)).then(() => readPublishedParts(current?.battleDate ?? '')).then(published => { state.published = published; redraw(); })
      .catch(error => console.error(error));
    return true;
  }
  if (action === 'delete') {
    const id = Number(first);
    if (state.deleteAsked !== id) { state.deleteAsked = id; redraw(); return true; }
    state.deleteAsked = null;
    state.drafts = (state.drafts ?? []).filter(one => one.id !== id);
    state.open[part] = undefined;
    state.editing[part] = false;
    redraw();
    void deleteDraft(id).catch(reread);
    return true;
  }
  if (action === 'time') { mapTime = Number(first); selectedSpot = null; redraw(); return true; }
  if (action === 'brush') { brush = first; redraw(); return true; }

  const draft = openDraft(part);
  if (!draft) return false;
  const content = draft.content;
  const done = () => { redraw(); return true; };
  if (action === 'choose') {
    openPick = null;
    return choose(draft, part, first, second) || done();
  }
  switch (action) {
    case 'firstlead': case 'pets': case 'unlead': {
      const rally = entry(draft, first);
      const leads: Lead[] = Array.isArray(rally.leads) ? rally.leads : [];
      const index = Number(second);
      if (!leads[index]) return true;
      if (action === 'firstlead') leads.unshift(...leads.splice(index, 1));
      else if (action === 'pets') leads[index].pets = ((leads[index].pets ?? 0) + 1) % 3;
      else leads.splice(index, 1);
      rally.leads = leads;
      void setEntry(draft, first, rally);
      return done();
    }
    case 'rally': { const [key, value] = rallyEntry(content, first); void setEntry(draft, key, value); return done(); }
    case 'unrally': void setEntry(draft, first, null); return done();
    case 'rallyup': case 'rallydown': {
      const section = String(entry(draft, first).section ?? '');
      const order = ralliesOfSection(content, section);
      const index = order.indexOf(first);
      const swapWith = index + (action === 'rallyup' ? -1 : 1);
      if (index < 0 || swapWith < 0 || swapWith >= order.length) return true;
      [order[index], order[swapWith]] = [order[swapWith], order[index]];
      order.forEach((key, position) => {
        const rally = entry(draft, key);
        if (rally.order !== position) { rally.order = position; void setEntry(draft, key, rally); }
      });
      return done();
    }
    case 'section': {
      const [key, value] = part === 'rules' ? ruleSectionEntry(content) : sectionEntry(content);
      void setEntry(draft, key, value);
      return done();
    }
    case 'unsection': {
      void setEntry(draft, first, null);
      if (part === 'plan') for (const key of ralliesOfSection(content, first)) void setEntry(draft, key, null);
      return done();
    }
    case 'setup': { const [key, value] = setupEntry(content); void setEntry(draft, key, value); return done(); }
    case 'unsetup': void setEntry(draft, first, null); return done();
    case 'unhero': case 'unjoiner': case 'joiner': {
      const setup = entry(draft, first);
      const list = action === 'unhero' ? 'leads' : 'joiners';
      setup[list] = Array.isArray(setup[list]) ? setup[list] : [];
      if (action === 'joiner') setup.joiners.push({ hero: '', alt: '' }); else setup[list].splice(Number(second), 1);
      void setEntry(draft, first, setup);
      return done();
    }
    case 'unarea': {
      void setEntry(draft, 'area:' + first, null);
      for (const [key, value] of Object.entries(content)) {
        if ((key.startsWith('side:') || key.startsWith('tile:')) && value === first) void setEntry(draft, key, null);
      }
      if (brush === first) brush = '';
      return done();
    }
    case 'side': void setEntry(draft, 'side:' + first, brush || null); return done();
    case 'spotlead': case 'spotempty': case 'spotundo': {
      const [time, where] = first.split(':');
      const key = `spot:${time}:${where}`;
      if (action === 'spotundo') void setEntry(draft, key, null);
      else if (action === 'spotempty') void setEntry(draft, key, Number(time) === 720 ? null : { empty: true });
      else {
        const player = spotAt(draft, Number(time), where);
        if (player) void setEntry(draft, key, { ...player, lead: !player.lead });
      }
      return done();
    }
  }
  return false;
}

// A choice in a pop-up pick.
function choose(draft: BattleDraft, part: BattlePart, pick: string, value: string): boolean {
  const steps = pick.split(':');
  if (steps[0] === 'kind') {
    const rallyKey = steps.slice(1).join(':');
    if (value === 'up' || value === 'down') return act(value === 'up' ? 'rallyup' : 'rallydown', part, rallyKey, '');
    if (value === 'delete') return act('unrally', part, rallyKey, '');
    const rally = entry(draft, rallyKey);
    rally.kind = value;
    void setEntry(draft, rallyKey, rally);
  } else if (steps[0] === 'hero') {
    const setupKey = steps[1] + ':' + steps[2];
    const path = steps[3];
    const setup = entry(draft, setupKey);
    if (path === 'leads+') setup.leads = [...(Array.isArray(setup.leads) ? setup.leads : []), value];
    else setPath(setup, path, value);
    void setEntry(draft, setupKey, setup);
  } else if (steps[0] === 'icon') {
    const sectionKey = steps.slice(1).join(':');
    const section = entry(draft, sectionKey);
    section.icon = value;
    void setEntry(draft, sectionKey, section);
  } else if (pick === 'time') {
    const time = Number(value);
    if (!extraTimes.includes(time)) extraTimes.push(time);
    mapTime = time;
    selectedSpot = null;
  } else if (pick === 'area') {
    const [areaKey, entryValue] = areaEntry(draft.content, value);
    brush = areaKey.slice(5);
    void setEntry(draft, areaKey, entryValue);
  }
  redraw();
  return true;
}

// A tap on the Plan or Battle map page. Returns true when it was handled here.
export function battleClick(target: HTMLElement): boolean {
  // A tap anywhere else closes an open pop-up pick.
  if (openPick && !target.closest('.bt-pick, [data-bt^="pick|"]')) {
    openPick = null;
    if (!target.closest('[data-bt], [data-bt-tile]')) { redraw(); return Boolean(target.closest('.bt-page')); }
  }
  if (!target.closest('.bt-page')) return false;
  const tile = target.closest<SVGElement>('[data-bt-tile]');
  if (tile && current) {
    const where = tile.dataset.btTile as string;
    if (current.mapMode === 'areas') {
      const draft = openDraft('map');
      if (draft) {
        const key = 'tile:' + where;
        void setEntry(draft, key, draft.content[key] === brush ? null : brush);
      }
    } else selectedSpot = selectedSpot === where ? null : where;
    redraw();
    return true;
  }
  const button = target.closest<HTMLElement>('[data-bt]');
  if (!button) return false;
  const [action, part, first = '', second = ''] = (button.dataset.bt as string).split('|');
  return act(action, part as BattlePart, first, second);
}

const NUMBERS = new Set(['start', 'end', 'theirs']);

// A field left or a choice picked on the Plan or Battle map page.
export function battleChange(target: HTMLElement): boolean {
  const field = target.closest<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('[data-bt-field], [data-bt-add]');
  if (!field || !field.closest('.bt-page')) return false;
  const adding = field.hasAttribute('data-bt-add');
  const [part, key, prop = ''] = (field.dataset.btField ?? field.dataset.btAdd ?? '').split('|');
  const raw = field.value;
  if (adding && part === 'map' && key === 'times') {
    const time = Number(raw);
    if (time && !extraTimes.includes(time)) extraTimes.push(time);
    if (time) { mapTime = time; selectedSpot = null; }
    redraw();
    return true;
  }
  const draft = openDraft(part as BattlePart);
  if (!draft) return true;
  if (adding) {
    if (!raw) return true;
    if (part === 'map' && key === 'areas') {
      const [areaKey, value] = areaEntry(draft.content, raw);
      brush = areaKey.slice(5);
      void setEntry(draft, areaKey, value);
    } else {
      const setup = entry(draft, key);
      setup[prop] = [...(Array.isArray(setup[prop]) ? setup[prop] : []), raw];
      void setEntry(draft, key, setup);
    }
    redraw();
    return true;
  }
  const isNumber = NUMBERS.has(prop) || prop.startsWith('ratio.') || (field instanceof HTMLInputElement && field.type === 'number');
  const value = isNumber ? (raw === '' ? null : Number(raw)) : raw;
  if (prop === '') void setEntry(draft, key, value === '' ? null : value);
  else {
    const element = entry(draft, key);
    setPath(element, prop, value);
    // A section never ends before it starts.
    if (prop === 'start' && Number(element.end) <= Number(value)) element.end = Math.min(Number(value) + 60, 1020);
    void setEntry(draft, key, element);
  }
  // Text stays as typed; a choice can move things (a section's time, a rally's kind).
  if (field instanceof HTMLSelectElement) redraw();
  return true;
}

// A section's time typed in the site's time box: its hidden field carries HH:MM.
export function battleInput(target: HTMLElement): boolean {
  if (!(target instanceof HTMLInputElement) || target.type !== 'hidden' || !target.dataset.btField) return false;
  const [part, key, prop] = target.dataset.btField.split('|');
  const draft = openDraft(part as BattlePart);
  const match = /^(\d\d):(\d\d)$/.exec(target.value);
  if (!draft || !match) return true;
  const element = entry(draft, key);
  element[prop] = Number(match[1]) * 60 + Number(match[2]);
  void setEntry(draft, key, element);
  return true;
}

// A player picked in a lead's or a spot's search box. Returns true when the box was one of these.
export function battlePicked(key: string): boolean {
  if (!key.startsWith('btlead|') && !key.startsWith('btspot|')) return false;
  const player = playerSearchChoice(key);
  forgetPlayerSearch(key);
  if (!player) return true;
  const picked = { name: player.name, id: player.id, ...(player.avatar ? { avatar: player.avatar } : {}) };
  if (key.startsWith('btlead|')) {
    const rallyKey = key.slice(7);
    const draft = openDraft('plan');
    if (draft) {
      const rally = entry(draft, rallyKey);
      rally.leads = [...(Array.isArray(rally.leads) ? rally.leads : []), picked];
      void setEntry(draft, rallyKey, rally);
    }
  } else {
    const [time, where] = key.slice(7).split(':');
    const draft = openDraft('map');
    if (draft) void setEntry(draft, `spot:${time}:${where}`, { ...picked, lead: false });
  }
  redraw();
  return true;
}
