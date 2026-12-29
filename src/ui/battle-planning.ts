// SvS Castle Battle planning, the Plan and Battle map pages together (Roxanne, 3 Dec): reads a
// battle's published parts and drafts, follows the changes as they are made, and carries out
// every edit. The pages draw from battle-plan.ts and battle-map.ts; this file holds the state.
// Players see only what is published; the battle roles edit one shared version in place, each
// element saved on its own (src/data/battle-drafts.ts).
import { database } from '../data/database.ts';
import {
  readBattleDrafts, readPublishedParts, battleWorkStarted, startBattleDraft, setDraftEntry,
  notifyPlayers, publishDraft, shareDraft, unpublishPart, watchBattle, type BattleDraft, type BattlePart, type PublishedPart, type DraftContent
} from '../data/battle-drafts.ts';
import { forgetPlayerSearch, playerSearchChoice } from './player-search.ts';
import { type PartView, pickChoices, sunfireLogo, askMarkup, type AskedQuestion, editBar, ownColours, publishButton, contentOf, newId, textField, addButton } from './battle-common.ts';
import { joinerHeroes } from '../data/hero-list.ts';
import { imageUrl } from './event-icon.ts';
import { battlePlanPage, leadSlots, withFormations, newFormation, type Formation, firstPlanEntries, firstTyrantPlanEntries, planPieces, rallyEntry, sectionEntry, setupEntry, ralliesOfSection, type Lead } from './battle-plan.ts';
import { battleMapPage, firstRulesEntries, ruleSectionEntry, areaEntry, sideTiles, shownTime, type Side, type SpotPlayer, exportMap, setMapView, shownMapView, type BattleMapOptions, PICKABLE_COLOURS, ruleSectionsMarkup } from './battle-map.ts';
import { forgetMapView } from './map-pan-zoom.ts';
import { nextDraftName } from './draft-names.ts';
import { exportTyrantMap, TYRANT_MAP_WIDTH, TYRANT_MAP_HEIGHT } from './tyrant-schedule.ts';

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
  // The Tyrant's alliances in this battle (Line-up), the only ones its map offers (her, 12 Dec 14:10).
  playing?: string[];
  planTab: 'plan' | 'setup';
  mapMode: 'players' | 'areas';
  // The state's hero generation: the heroes it has.
  generation: number;
}

interface BattleState {
  drafts: BattleDraft[] | null;
  published: PublishedPart[] | null;
  started: Partial<Record<BattlePart, boolean>>;
  editsRules: boolean;
  // The part is being edited in place (Edit, then Save).
  editing: Partial<Record<BattlePart, boolean>>;
}

const PARTS: BattlePart[] = ['plan', 'map', 'rules', 'tyrant-map', 'tyrant-plan'];
// The plan being worked on: SvS's, or the Tyrant's instructions (they share the plan's code).
let planPart: BattlePart = 'plan';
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
// A delete waiting for its yes (her, 3 Dec: "Can we be more careful with those delete buttons?").
// Whether the question just answered with yes tells the players.
let notifies = false;
let asking: ({ action: string; part: BattlePart; first: string; second: string } & AskedQuestion) | null = null;
// Each draft being edited: what it was when Edit was pressed and the elements changed since, for Cancel.
const snapshots = new Map<number, { content: DraftContent; touched: Set<string> }>();
// A lead not added because they are already in a wave of that time block, with the words shown under it.
let refused: { rally: string; words: string } | null = null;

export function setBattleRedraw(draw: () => void): void {
  redraw = draw;
  // A change from someone else waits while a field is being typed in, then draws.
  document.addEventListener('focusout', () => window.setTimeout(() => { if (redrawWaiting && !typing()) { redrawWaiting = false; redraw(); } }, 0));
  window.addEventListener('pointermove', moveDrag, { passive: false });
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', () => endDrag(null));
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
    state = { drafts: null, published: null, started: {}, editsRules: context.isAdmin, editing: {} };
    battles.set(context.battleDate, state);
    void load(context, state);
  }
  return state;
}

async function load(context: BattleContext, state: BattleState): Promise<void> {
  const date = context.battleDate;
  // Read side by side, not one after another, so the Plan shows sooner (Roxanne, 10 Dec: "It has to run much more smoother").
  const [published, editsRules] = await Promise.all([
    readPublishedParts(date).catch(() => [] as PublishedPart[]),
    context.signedIn && !context.isAdmin
      ? Promise.resolve(database().rpc('edits_battle_rules')).then(({ data }) => Boolean(data)).catch(() => false)
      : Promise.resolve(context.isAdmin)
  ]);
  state.published = published;
  state.editsRules = editsRules;
  await Promise.all([
    (context.isPlanner || state.editsRules ? readBattleDrafts(date) : Promise.resolve([] as BattleDraft[]))
      .then(drafts => { state.drafts = drafts; }).catch(() => { state.drafts = []; }),
    ...PARTS.filter(part => !published.some(one => one.part === part)).map(part =>
      battleWorkStarted(date, part).then(started => { state.started[part] = started; }).catch(() => undefined))
  ]);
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
    },
    unpublished: part => {
      state.published = (state.published ?? []).filter(one => one.part !== part);
      state.started[part] = true;
      requestRedraw();
    }
  });
  redraw();
}

// The one version of a part its editors work on: the newest, where a battle still has more from before.
// The version of a part the page opens: the person's own private one, else the shared one saved or shared last.
function newestDraft(state: BattleState, part: BattlePart): BattleDraft | null {
  return (state.drafts ?? []).filter(one => one.part === part)
    .reduce<BattleDraft | null>((best, one) => !best || (best.isShared && !one.isShared) ||
      (best.isShared === one.isShared && Date.parse(one.updatedAt) > Date.parse(best.updatedAt)) ? one : best, null);
}

function partView(context: BattleContext, state: BattleState, part: BattlePart): PartView {
  const canEdit = part === 'rules' ? state.editsRules : context.isPlanner;
  const drafts = (state.drafts ?? []).filter(one => one.part === part);
  const published = state.published?.find(one => one.part === part) ?? null;
  const openDraftId = canEdit ? newestDraft(state, part)?.id ?? null : null;
  return { part, canEdit, drafts, published, openDraftId, workStarted: Boolean(state.started[part]),
    userId: context.userId, loading: state.published === null || state.drafts === null,
    editing: openDraftId !== null && Boolean(state.editing[part]) };
}

// Starts reading a battle's plan in the background, so its tab shows at once when opened.
export function warmBattle(context: BattleContext): void {
  stateOf(context);
}

// Coming back to the page: what was published or saved meanwhile is read again, since a phone's page in the background
// hears nothing (her, 29 Dec 08:37: rules Tif had published still showed as not published). A part being edited stays.
export async function freshenBattles(): Promise<void> {
  await Promise.all(Array.from(battles.entries()).map(async ([date, state]) => {
    if (!state.published || !state.drafts || Object.values(state.editing).some(Boolean)) return;
    const hadDrafts = state.editsRules || state.drafts.length > 0 || Boolean(current?.isPlanner);
    const [published, drafts] = await Promise.all([readPublishedParts(date), hadDrafts ? readBattleDrafts(date) : Promise.resolve([] as BattleDraft[])]);
    if (Object.values(state.editing).some(Boolean)) return;
    for (const one of state.published ?? []) state.started[one.part] = true;
    state.published = published;
    state.drafts = drafts;
  })).catch(() => undefined);
}

export function svsPlanMarkup(context: BattleContext): string {
  planPart = 'plan';
  current = context;
  const state = stateOf(context);
  const ask = asking ? askMarkup(asking) : '';
  return ask + battlePlanPage({ view: partView(context, state, 'plan'), tab: context.planTab, dayStart: context.dayStart, now: context.now, openPick,
    generation: context.generation, alliances: context.alliances, refused });
}

// The Plan's edit bar alone: on SvS's Battle it sits in the row under the top bar on a computer, so the three cards
// start at the same height (Roxanne, 10 Dec: "I want to have all panels start at the same y").
export function svsPlanBarMarkup(context: BattleContext): string {
  current = context;
  return ownColours(editBar(partView(context, stateOf(context), 'plan'), 'No plan yet.'), 'top');
}

function mapOptions(context: BattleContext) {
  return { time: mapTime, nowOfDay: context.now >= context.dayStart && context.now < context.dayStart + 1440 ? context.now - context.dayStart : null,
    extraTimes };
}

export function svsBattleMapMarkup(context: BattleContext): string {
  current = context;
  const ask = asking ? askMarkup(asking) : '';
  return ask + battleMapPage(mapPageOptions(context));
}

function mapPageOptions(context: BattleContext): BattleMapOptions {
  const state = stateOf(context);
  return {
    map: partView(context, state, 'map'), rules: partView(context, state, 'rules'), ourState: context.ourState, theirState: context.theirState,
    allianceColour: tag => context.alliances.find(one => one.tag === tag)?.colour ?? null,
    ...mapOptions(context), mode: context.mapMode, brush, selectedSpot, openPick
  };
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
  snapshots.get(draft.id)?.touched.add(key);
  offerPublish(draft.part);
  // Each draft's saves go out one after another, in the order made, so Cancel's putting back always lands last
  // (her, 12 Dec 15:33: a title typed then cancelled stayed saved, the two saves having crossed).
  const previous = savesInOrder.get(draft.id) ?? Promise.resolve();
  const saved = previous.then(() => setDraftEntry(draft.id, key, value ?? null)).catch(error => { console.error(error); reread(); });
  savesInOrder.set(draft.id, saved);
  return saved;
}
const savesInOrder = new Map<number, Promise<void>>();
// Something changed in what is published: Publish takes Unpublish's place at once, without drawing the page again.
function offerPublish(part: BattlePart): void {
  for (const button of Array.from(document.querySelectorAll(`[data-bt="unpublish|${part}|"]`))) button.outerHTML = publishButton(part);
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

// The part is opened for editing, remembering how it was for Cancel.
function startEditing(state: BattleState, draft: BattleDraft): void {
  snapshots.set(draft.id, { content: JSON.parse(JSON.stringify(draft.content)), touched: new Set() });
  state.editing[draft.part] = true;
  redraw();
}

// Nothing to edit yet: the part's one version is started, shared by its editors, from what is published for this battle,
// else from the last battle's, else from its usual sections. If someone else started it meanwhile, theirs opens.
async function startPart(part: BattlePart, confirmed: boolean): Promise<void> {
  if (!current) return;
  const context = current;
  const state = stateOf(context);
  state.drafts = await readBattleDrafts(context.battleDate);
  const begun = newestDraft(state, part);
  if (begun) { startEditing(state, begun); return; }
  const published = state.published?.find(one => one.part === part);
  // Begun, but nobody else can open it: someone keeps theirs private. Said once, never a block.
  if (!confirmed && !published && await battleWorkStarted(context.battleDate, part)) {
    asking = { action: 'edit', part, first: '', second: '', question: `Someone keeps a private version of ${PART_NAME[part]}.`,
      more: 'You can start another one. The one shared last is the one everybody edits.', yes: 'Start another', isDanger: false };
    redraw();
    return;
  }
  const id = await startBattleDraft(context.battleDate, part, nextDraftName([]), true);
  state.drafts = await readBattleDrafts(context.battleDate);
  const draft = state.drafts.find(one => one.id === id);
  if (!draft) return;
  if (published) {
    const keys = Array.from(new Set([...Object.keys(draft.content), ...Object.keys(published.content)]));
    for (const key of keys) await setEntry(draft, key, published.content[key] ?? null);
  } else if (!Object.keys(draft.content).length) {
    const first = part === 'plan' ? firstPlanEntries() : part === 'tyrant-plan' ? firstTyrantPlanEntries() : part === 'rules' ? firstRulesEntries() : [];
    for (const [key, value] of first) await setEntry(draft, key, value);
  }
  startEditing(state, draft);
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

// The deletes that ask first; × on a single lead, joiner or swap does not (Cancel undoes it).
const DELETES: Record<string, true> = { unsection: true, unrally: true, unsetup: true, unformation: true, unarea: true };

// Publishing and unpublishing say what they do and ask first (her, 28 Dec). The players are told on the first publish
// unless it is unticked; on changes only when it is ticked, so an edit after another does not fill their inboxes.
const PART_NAME: Record<BattlePart, string> = { rules: 'SvS rules', map: 'SvS map', plan: 'SvS plan', 'tyrant-map': 'Tyrant map', 'tyrant-plan': 'Tyrant plan' };
function publishQuestion(action: string, part: BattlePart, isPublished: boolean, stateNumber: number): AskedQuestion {
  const they = part === 'rules' ? 'They' : 'It', them = part === 'rules' ? 'them' : 'it';
  if (action === 'unpublish') {
    return { question: `Unpublish ${PART_NAME[part]}?`, more: `${they} will be hidden from players. You can publish ${them} again at any time.`, yes: 'Unpublish', isDanger: true };
  }
  return isPublished
    ? { question: `Publish changes to ${PART_NAME[part]}?`, more: `Players in ${stateNumber} will see the new version.`, yes: 'Publish', isDanger: false, notify: false }
    : { question: `Publish ${PART_NAME[part]}?`, more: `${they} will be visible to players in ${stateNumber}.`, yes: 'Publish', isDanger: false, notify: true };
}

function askedQuestion(action: string, part: BattlePart, first: string): string {
  const draft = openDraft(part);
  const value = draft ? entry(draft, first) : {};
  if (action === 'unsection' && part === 'plan') {
    const minute = Number(value.start) || 0;
    return `Delete the ${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')} section and its waves?`;
  }
  if (action === 'unsection') return `Delete the section ${value.title ? '"' + value.title + '"' : ''}?`.replace(' ?', '?');
  if (action === 'unrally') return 'Delete this wave?';
  if (action === 'unsetup') return `Delete ${value.title || 'this setup'}?`;
  if (action === 'unformation') return 'Delete this formation?';
  if (action === 'unarea') return 'Delete this area?';
  return '';
}

// Back to looking: the picks and the spot open while editing close with it.
function closeEditing(state: BattleState, part: BattlePart): void {
  const draft = openDraft(part);
  if (draft) snapshots.delete(draft.id);
  state.editing[part] = false;
  openPick = null;
  selectedSpot = null;
  redraw();
}

function act(action: string, part: BattlePart, first: string, second: string, confirmed = false): boolean {
  if (!current) return false;
  const state = stateOf(current);
  refused = null;
  if (action === 'edit') {
    const draft = openDraft(part);
    if (draft) startEditing(state, draft);
    else void startPart(part, confirmed).catch(error => { console.error(error); reread(); });
    return true;
  }
  if (action === 'private') {
    const draft = openDraft(part);
    if (!draft || draft.createdBy !== current.userId) return true;
    const other = !draft.isShared && state.drafts?.some(one => one.part === part && one.id !== draft.id);
    if (other && !confirmed) {
      asking = { action, part, first, second, question: `Share your version of ${PART_NAME[part]}?`,
        more: 'There is already a shared one. Yours takes its place.', yes: 'Share', isDanger: false };
      redraw();
      return true;
    }
    draft.isShared = !draft.isShared;
    draft.updatedAt = new Date().toISOString();
    redraw();
    void shareDraft(draft.id, draft.isShared).catch(error => { console.error(error); reread(); });
    return true;
  }
  if (action === 'cancel') {
    const draft = openDraft(part);
    const snapshot = draft ? snapshots.get(draft.id) : undefined;
    if (draft && snapshot) {
      snapshots.delete(draft.id);
      for (const key of Array.from(snapshot.touched)) void setEntry(draft, key, snapshot.content[key] ?? null);
    }
    closeEditing(state, part);
    return true;
  }
  if (action === 'askno') { asking = null; redraw(); return true; }
  if (action === 'askstay') return true;
  if (action === 'asknotify') { if (asking) asking.notify = !asking.notify; redraw(); return true; }
  if (action === 'askyes') {
    const asked = asking;
    asking = null;
    notifies = Boolean(asked?.notify);
    return asked ? act(asked.action, asked.part, asked.first, asked.second, true) : true;
  }
  if (!confirmed && DELETES[action]) {
    const question = askedQuestion(action, part, first);
    if (question) { asking = { action, part, first, second, question, yes: 'Delete', isDanger: true }; redraw(); return true; }
  }
  if (action === 'save') {
    // What is being typed is saved as its box is left; then back to looking.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    closeEditing(state, part);
    return true;
  }
  if (action === 'pick') { openPick = openPick === first ? null : first; redraw(); return true; }
  if (action === 'publish' || action === 'unpublish') {
    if (!confirmed) {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      asking = { action, part, first, second, ...publishQuestion(action, part, (state.published ?? []).some(one => one.part === part), current.ourState) };
      redraw();
      return true;
    }
    const tells = action === 'publish' && notifies;
    // What is being typed goes in first; every save has landed before the players see it.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    const draft = openDraft(part);
    if (!draft && action === 'publish') return true;
    const date = current.battleDate;
    closeEditing(state, part);
    void ((draft && savesInOrder.get(draft.id)) ?? Promise.resolve())
      // Published, it is no longer private: the others who edit this part open the same version.
      .then(() => draft && action === 'publish' && !draft.isShared ? shareDraft(draft.id, draft.isShared = true) : undefined)
      .then(() => draft && action === 'publish' ? publishDraft(draft.id) : unpublishPart(date, part))
      .then(() => readPublishedParts(date))
      .then(published => { state.published = published; redraw(); })
      .then(() => tells ? notifyPlayers(date, part) : undefined)
      .catch(error => console.error(error));
    return true;
  }
  if (action === 'time') { mapTime = Number(first); selectedSpot = null; redraw(); return true; }
  if (action === 'unspot') { selectedSpot = null; redraw(); return true; }
  // The view from above or the game's view; the map starts again whole, since the two are drawn differently.
  if (action === 'mapview') { if ((first === 'grid' ? 'grid' : 'game') === shownMapView()) return true; setMapView(first === 'grid' ? 'grid' : 'game', true); forgetMapView('castle'); redraw(); return true; }
  if (action === 'export') {
    if (current) {
      const button = document.querySelector<HTMLButtonElement>('.bt-export');
      if (button) button.disabled = true;
      void (part === 'tyrant-map' ? exportTyrantMap() : exportMap(mapPageOptions(current))).finally(() => { if (button) button.disabled = false; });
    }
    return true;
  }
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
    case 'firstlead': case 'pets': case 'stance': case 'unlead': {
      const rally = entry(draft, first);
      const leads: Lead[] = Array.isArray(rally.leads) ? rally.leads : [];
      const index = Number(second);
      if (!leads[index]) return true;
      if (action === 'firstlead') leads.unshift(...leads.splice(index, 1));
      else if (action === 'pets') leads[index].pets = ((leads[index].pets ?? 0) + 1) % 3;
      else if (action === 'stance') {
        const stance = leads[index].stance;
        leads[index].stance = stance === 'attack' ? 'defence' : stance === 'defence' ? undefined : 'attack';
      }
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
    // A rules section moved up or down (her, 4 Dec: "I want to be able to move the sections from rules up and down").
    case 'ruleup': case 'ruledown': {
      const order = Object.entries(content).filter(([key, value]) => key.startsWith('section:') && value)
        .sort(([, left], [, right]) => (Number((left as Record<string, unknown>).order) || 0) - (Number((right as Record<string, unknown>).order) || 0))
        .map(([key]) => key);
      const index = order.indexOf(first);
      const swapWith = index + (action === 'ruleup' ? -1 : 1);
      if (index < 0 || swapWith < 0 || swapWith >= order.length) return true;
      [order[index], order[swapWith]] = [order[swapWith], order[index]];
      order.forEach((key, position) => {
        const section = entry(draft, key);
        if (section.order !== position) { section.order = position; void setEntry(draft, key, section); }
      });
      return done();
    }
    case 'section': {
      const [key, value] = part === 'rules' || part === 'tyrant-plan' ? ruleSectionEntry(content) : sectionEntry(content);
      void setEntry(draft, key, value);
      return done();
    }
    case 'unsection': {
      void setEntry(draft, first, null);
      if (part === 'plan' || part === 'tyrant-plan') for (const key of ralliesOfSection(content, first)) void setEntry(draft, key, null);
      return done();
    }
    case 'setup': { const [key, value] = setupEntry(content); void setEntry(draft, key, value); return done(); }
    case 'unsetup': void setEntry(draft, first, null); return done();
    case 'joiner': case 'unjoiner': case 'formation': case 'unformation': {
      const setup = withFormations(entry(draft, first));
      const formations = setup.formations as Formation[];
      if (action === 'formation') formations.push(newFormation());
      else if (action === 'unformation') formations.splice(Number(second), 1);
      else {
        const [at, index] = second.split('.').map(Number);
        const formation = formations[at];
        if (!formation) return true;
        if (action === 'joiner') formation.joiners.push({ hero: '', alt: '' }); else formation.joiners.splice(index, 1);
      }
      void setEntry(draft, first, setup);
      return done();
    }
    case 'unswap': {
      const section = entry(draft, first);
      section.swaps = Array.isArray(section.swaps) ? section.swaps : [];
      section.swaps.splice(Number(second), 1);
      void setEntry(draft, first, section);
      return done();
    }
    // Frostdragon Tyrant's map: a building's side, an empty spot, an alliance already placed.
    case 'tside': {
      const [building, side] = first.split(':');
      const there = tyrantPlaces(content).find(place => place.building === building && place.side === side);
      if (there) openPick = 'tarea:' + there.id;
      else { tyrantPending = { building, side }; openPick = 'tnew'; }
      tyrantPickAt = tappedOnBoard();
      return done();
    }
    case 'tspot': {
      // The spot tapped, in the map's own pixels whatever its zoom.
      const drawing = document.querySelector<SVGSVGElement>('.ts-mapwork svg.ts-map');
      const toMap = drawing?.getScreenCTM()?.inverse();
      if (!drawing || !toMap) return true;
      const point = new DOMPoint(lastPointer.x, lastPointer.y).matrixTransform(toMap);
      tyrantPending = { x: Math.round(point.x), y: Math.round(point.y) };
      openPick = 'tnew';
      tyrantPickAt = tappedOnBoard();
      return done();
    }
    case 'tarea': openPick = 'tarea:' + first; tyrantPickAt = tappedOnBoard(); tyrantPendingColour = ''; return done();
    // A colour from the pick's bottom row: for the place open, or kept for the one about to be placed; the pick stays.
    case 'tcolour': {
      if (openPick?.startsWith('tarea:')) { const key = 'place:' + openPick.slice(6); const place = entry(draft, key); place.colour = first; void setEntry(draft, key, place); }
      else tyrantPendingColour = first;
      return done();
    }
    case 'area': {
      const [key, value] = areaEntry(content);
      brush = key.slice(5);
      void setEntry(draft, key, value);
      return done();
    }
    case 'unarea': void setEntry(draft, 'area:' + first, null); if (brush === first) brush = ''; return done();
    case 'side': if (brush) giveTiles(draft, brush, sideTiles(first as Side), true); return done();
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

// Spots given to an area (taken from any other) or taken off it.
function giveTiles(draft: BattleDraft, areaId: string, tiles: string[], give: boolean): void {
  const wanted = new Set(tiles);
  for (const key of Object.keys(draft.content)) {
    if (!key.startsWith('area:') || !draft.content[key]) continue;
    const area = entry(draft, key);
    const before: string[] = Array.isArray(area.tiles) ? area.tiles : [];
    let after = before.filter(tile => !wanted.has(tile));
    if (key === 'area:' + areaId && give) after = [...after, ...tiles];
    if (after.length !== before.length || key === 'area:' + areaId) { area.tiles = after; void setEntry(draft, key, area); }
  }
}

// A lead holds one row, in one wave at one time (her, 3 Dec): the wave of the same time block that
// already has this player, by its label, or null.
function waveHolding(draft: BattleDraft, rallyKey: string, player: { id?: string; name: string }): string | null {
  const section = String(entry(draft, rallyKey).section ?? '');
  let counters = 0;
  for (const key of ralliesOfSection(draft.content, section)) {
    const rally = entry(draft, key);
    const label = rally.kind === 'counter' ? 'Counter ' + (++counters) : rally.kind === 'handover' ? 'Handover' : 'Main';
    const leads: Lead[] = Array.isArray(rally.leads) ? rally.leads : [];
    if (leads.some(lead => (player.id && lead.id ? lead.id === player.id : lead.name === player.name))) return label;
  }
  return null;
}

// A choice in a pop-up pick.
function choose(draft: BattleDraft, part: BattlePart, pick: string, value: string): boolean {
  if (part === 'tyrant-map') { tyrantChoose(draft, pick, value); return false; }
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
    const setup = withFormations(entry(draft, setupKey));
    // The leads are one slot per class: put any saved before the slots in place first.
    const leadsOf = /^formations\.(\d+)\.leads\./.exec(path);
    if (leadsOf) {
      const formation = (setup.formations as Formation[])[Number(leadsOf[1])];
      if (formation) formation.leads = leadSlots(formation.leads);
    }
    setPath(setup, path, value);
    void setEntry(draft, setupKey, setup);
  } else if (steps[0] === 'icon') {
    const sectionKey = steps.slice(1).join(':');
    const section = entry(draft, sectionKey);
    section.icon = value;
    void setEntry(draft, sectionKey, section);
  } else if (steps[0] === 'swapto') {
    const sectionKey = steps[1] + ':' + steps[2];
    const section = entry(draft, sectionKey);
    if (Array.isArray(section.swaps) && section.swaps[Number(steps[3])]) section.swaps[Number(steps[3])].to = value;
    void setEntry(draft, sectionKey, section);
  } else if (steps[0] === 'colour') {
    const areaKey = 'area:' + steps[1];
    const area = entry(draft, areaKey);
    if (value) area.colour = value; else delete area.colour;
    void setEntry(draft, areaKey, area);
  } else if (steps[0] === 'owner') {
    const areaKey = 'area:' + steps[1];
    const area = entry(draft, areaKey);
    area.owner = value;
    void setEntry(draft, areaKey, area);
  } else if (pick === 'time') {
    const time = Number(value);
    if (!extraTimes.includes(time)) extraTimes.push(time);
    mapTime = time;
    selectedSpot = null;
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
  for (const list of Array.from(document.querySelectorAll<HTMLElement>('.bt-typed .bt-pick:not([hidden])'))) {
    if (!list.parentElement?.contains(target)) list.hidden = true;
  }
  // The SvS plan's edit bar sits in the page's head, outside its .bt-page (her, 12 Dec 15:21: its Edit did nothing).
  if (!target.closest('.bt-page, .bt-ask, .edit-bar')) return false;
  if (Date.now() - dragEndedAt < 300) return true;
  const tile = target.closest<SVGElement>('[data-bt-tile]');
  if (tile && current) {
    const where = tile.dataset.btTile as string;
    if (Date.now() - dragEndedAt < 300) return true;
    if (current.mapMode === 'areas') {
      const draft = openDraft('map');
      if (draft && brush) {
        const has = Array.isArray(entry(draft, 'area:' + brush).tiles) && (entry(draft, 'area:' + brush).tiles as string[]).includes(where);
        giveTiles(draft, brush, [where], !has);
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
  // Another state's tag typed on the Tyrant map: placed as it is entered.
  // Another state's tag or number typed on the Tyrant map: placed once a tag is there, with the number beside it.
  if (target instanceof HTMLInputElement && (target.dataset.btTyrantTag || target.dataset.btTyrantState)) {
    const draft = openDraft('tyrant-map');
    const pick = target.closest('.bt-pick');
    const tag = pick?.querySelector<HTMLInputElement>('[data-bt-tyrant-tag]')?.value.trim() ?? '';
    const state = pick?.querySelector<HTMLInputElement>('[data-bt-tyrant-state]')?.value.replace(/\D/g, '') ?? '';
    const which = target.dataset.btTyrantTag ?? target.dataset.btTyrantState ?? '';
    const place = () => { if (draft && tag) { openPick = null; tyrantChoose(draft, which, tag, state); redraw(); } };
    // A tag typed waits while the number is being typed next, so both go in together.
    if (target.dataset.btTyrantTag && !state) {
      window.setTimeout(() => { if (!(document.activeElement as HTMLElement | null)?.dataset?.btTyrantState) place(); }, 0);
      return true;
    }
    place();
    return true;
  }
  // A typed name emptied clears it; one not picked from the list goes back to what it was.
  if (target instanceof HTMLInputElement && target.dataset.btSearch && target.closest('.bt-page')) {
    const [kind, key, path] = (target.dataset.btSearch as string).split('|');
    const draft = openDraft(kind === 'hero' ? planPart : 'map');
    if (draft && !target.value.trim()) {
      if (kind === 'hero') { const setup = withFormations(entry(draft, key)); setPath(setup, path, ''); void setEntry(draft, key, setup); }
      else { const area = entry(draft, 'area:' + key); area.owner = ''; void setEntry(draft, 'area:' + key, area); }
    }
    window.setTimeout(() => { if (!document.activeElement?.closest('.bt-typed')) redraw(); }, 200);
    return true;
  }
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
    const setup = entry(draft, key);
    setup[prop] = [...(Array.isArray(setup[prop]) ? setup[prop] : []), raw];
    void setEntry(draft, key, setup);
    redraw();
    return true;
  }
  const isNumber = NUMBERS.has(prop) || prop.includes('ratio.') || (field instanceof HTMLInputElement && field.type === 'number');
  const value = isNumber ? (raw === '' ? null : Number(raw)) : raw;
  if (prop === '') void setEntry(draft, key, value === '' ? null : value);
  else {
    const element = key.startsWith('setup:') ? withFormations(entry(draft, key)) : entry(draft, key);
    setPath(element, prop, value);
    // A section never ends before it starts.
    if (prop === 'start' && Number(element.end) <= Number(value)) element.end = Math.min(Number(value) + 60, 1020);
    void setEntry(draft, key, element);
  }
  // Text stays as typed; a choice can move things (a section's time, a rally's kind).
  if (field instanceof HTMLSelectElement) redraw();
  return true;
}

// The matches for a typed name: a joiner's hero (the state's generations and the epics), or an
// area's holder (our alliances, or the opponent).
function typedChoices(search: string, typed: string): string {
  if (!current) return '';
  const [kind, key, path] = search.split('|');
  if (kind === 'hero') {
    const found = joinerHeroes(current.generation, typed).slice(0, 8);
    // The page's own plan: the SvS plan, or the Tyrant plan on the Tyrant page.
    return pickChoices(planPart, `hero:${key}:${path}`, found.map(hero => ({ value: hero.id, label: hero.name,
      icon: hero.hasPicture ? `<img src="${imageUrl('heroes/' + hero.id)}" alt="">` : `<span class="bt-letter">${hero.name[0]}</span>` })));
  }
  const text = typed.trim().toLowerCase();
  const tags = current.alliances.filter(one => one.tag.toLowerCase().includes(text)).slice(0, 7)
    .map(one => ({ value: one.tag, label: one.tag, icon: `<i class="bt-dot" style="background: ${one.colour ?? '#8F9AB8'}"></i>` }));
  // The two states first, then our alliances.
  const states = [{ value: 'ours', label: String(current.ourState), icon: sunfireLogo() },
    { value: 'opponent', label: `Opponent${current.theirState ? ' ' + current.theirState : ''}`, icon: sunfireLogo() }]
    .filter(one => !text || one.label.toLowerCase().includes(text));
  return pickChoices('map', `owner:${key}`, [...states, ...tags]);
}

function showTyped(field: HTMLInputElement): void {
  const list = field.parentElement?.querySelector<HTMLElement>('.bt-pick');
  if (!list) return;
  list.innerHTML = typedChoices(field.dataset.btSearch as string, field.value);
  list.hidden = !list.innerHTML;
}

export function battleFocus(target: HTMLElement): void {
  if (target instanceof HTMLInputElement && target.dataset.btSearch && target.closest('.bt-page')) showTyped(target);
}

// A section's time typed in the site's time box: its hidden field carries HH:MM.
export function battleInput(target: HTMLElement): boolean {
  if (target instanceof HTMLInputElement && target.dataset.btSearch) { showTyped(target); return true; }
  if (target.dataset.btField && target.closest('.bt-page')) offerPublish(target.dataset.btField.split('|')[0] as BattlePart);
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
  if (!key.startsWith('btlead|') && !key.startsWith('btspot|') && !key.startsWith('btswap|')) return false;
  const player = playerSearchChoice(key);
  forgetPlayerSearch(key);
  if (!player) return true;
  const picked = { name: player.name, id: player.id, ...(player.avatar ? { avatar: player.avatar } : {}) };
  if (key.startsWith('btswap|')) {
    const sectionKey = key.slice(7);
    const draft = openDraft(planPart);
    if (draft) {
      const section = entry(draft, sectionKey);
      section.swaps = [...(Array.isArray(section.swaps) ? section.swaps : []), { ...picked, to: '' }];
      void setEntry(draft, sectionKey, section);
      // Then the alliance they go to.
      openPick = `swapto:${sectionKey}:${section.swaps.length - 1}`;
    }
  } else if (key.startsWith('btlead|')) {
    const rallyKey = key.slice(7);
    const draft = openDraft(planPart);
    refused = null;
    const already = draft ? waveHolding(draft, rallyKey, picked) : null;
    if (already) refused = { rally: rallyKey, words: `${picked.name} is already in ${already} at this time.` };
    else if (draft) {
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

// ---------------------------------------------------------------------------
// Dragging (her, 3 Dec: "rearrange sections or waves by dragging them, or move/swap leads on the map by
// dragging them, so if I move one from a position to another position it should swap their places").
// Waves and sections by their grip, as the Invites rows: the row lifts and follows, a line shows where
// it lands. A section moved keeps its length and the times follow the new order from the first start.
// On the map, a player dragged onto another spot swaps places with whoever is there, at the time shown.

let dragEndedAt = 0;

// Whether a press on the page is carrying something (a player on the map, a section, a wave), so the map does not
// move under it (map-pan-zoom.ts).
export function battleCarries(): boolean {
  return carried !== null || tyrantDrag !== null;
}
let carried: {
  kind: string; key: string; element: HTMLElement | null; ghost: HTMLElement | null; startX: number; startY: number;
  offsetY: number; moving: boolean; before: string | null; into: string | null; label: string
} | null = null;

export function battlePointerDown(event: PointerEvent): void {
  lastPointer = { x: event.clientX, y: event.clientY };
  if (!current || event.button > 0 || carried || tyrantDrag) return;
  const target = event.target as Element;
  const circle = target.closest?.<SVGElement>('[data-bt-tcircle]');
  if (circle && stateOf(current).editing['tyrant-map'] && openDraft('tyrant-map')) {
    // The map's pixels per screen pixel at its zoom.
    const drawing = circle.ownerSVGElement;
    const box = drawing?.getBoundingClientRect();
    if (drawing && box) tyrantDrag = { id: circle.dataset.btTcircle as string, startX: event.clientX, startY: event.clientY, moving: false,
      scale: drawing.viewBox.baseVal.width / box.width, dx: 0, dy: 0 };
    return;
  }
  if (!target.closest?.('.bt-page')) return;
  const grip = target.closest('[data-bt-grip]');
  if (grip) {
    const element = grip.closest<HTMLElement>('[data-bt-drag]');
    if (!element) return;
    event.preventDefault();
    const [kind, key] = (element.dataset.btDrag as string).split('|');
    carried = { kind, key, element, ghost: null, startX: event.clientX, startY: event.clientY,
      offsetY: event.clientY - element.getBoundingClientRect().top, moving: false, before: null, into: null, label: '' };
    lift();
    return;
  }
  const tile = target.closest<SVGElement>('[data-bt-tile]');
  if (tile && current.mapMode === 'players') {
    const draft = openDraft('map');
    if (!draft) return;
    const where = tile.dataset.btTile as string;
    const player = spotAt(draft, shownTime(draft.content, mapOptions(current), true), where);
    if (!player) return;
    carried = { kind: 'spot', key: where, element: null, ghost: null, startX: event.clientX, startY: event.clientY, offsetY: 0,
      moving: false, before: null, into: null, label: player.name };
  }
}

function lift(): void {
  if (!carried) return;
  carried.moving = true;
  if (carried.element) {
    const box = carried.element.getBoundingClientRect();
    const ghost = carried.element.cloneNode(true) as HTMLElement;
    ghost.classList.add('bt-lifted');
    ghost.removeAttribute('data-bt-drag');
    ghost.removeAttribute('data-bt-section');
    ghost.style.cssText = `left: ${box.left}px; top: ${box.top}px; width: ${box.width}px;`;
    carried.element.closest('.bt-page')?.appendChild(ghost);
    carried.element.classList.add('bt-carried');
    carried.ghost = ghost;
  } else {
    const ghost = document.createElement('div');
    ghost.className = 'bt-map-ghost';
    ghost.textContent = carried.label;
    document.querySelector('.bt-page')?.appendChild(ghost);
    carried.ghost = ghost;
  }
}

function moveDrag(event: PointerEvent): void {
  if (tyrantDrag) { moveTyrantCircle(event); return; }
  if (!carried) return;
  if (!carried.moving) {
    if (Math.hypot(event.clientX - carried.startX, event.clientY - carried.startY) < 8) return;
    lift();
  }
  event.preventDefault();
  const ghost = carried.ghost;
  if (!ghost) return;
  if (carried.kind === 'spot') { ghost.style.left = event.clientX + 'px'; ghost.style.top = event.clientY + 'px'; }
  else ghost.style.top = (event.clientY - carried.offsetY) + 'px';
  for (const line of Array.from(document.querySelectorAll('.bt-land'))) line.remove();
  const under = document.elementsFromPoint(event.clientX, event.clientY);
  if (carried.kind === 'spot') {
    const tile = under.find(one => one.matches?.('[data-bt-tile]')) as SVGElement | undefined;
    carried.into = tile?.dataset.btTile ?? null;
    return;
  }
  const section = under.map(one => one.closest?.('[data-bt-section]')).find(Boolean) as HTMLElement | undefined;
  carried.into = section?.dataset.btSection ?? null;
  carried.before = null;
  if (!section) return;
  const line = document.createElement('div');
  line.className = 'bt-land';
  if (carried.kind === 'rally') {
    const rows = Array.from(section.querySelectorAll<HTMLElement>('[data-bt-drag^="rally|"]')).filter(row => row !== carried?.element);
    const before = rows.find(row => { const box = row.getBoundingClientRect(); return event.clientY < box.top + box.height / 2; });
    carried.before = before ? (before.dataset.btDrag as string).split('|')[1] : null;
    if (before) before.before(line); else (rows[rows.length - 1] ?? section.querySelector('.bt-time'))?.after(line);
  } else {
    const box = section.getBoundingClientRect();
    const above = event.clientY < box.top + box.height / 2;
    if (above) { carried.before = carried.into; section.before(line); }
    else {
      const next = section.nextElementSibling as HTMLElement | null;
      carried.before = next?.dataset.btSection ?? null;
      section.after(line);
    }
  }
}

function endDrag(event: PointerEvent | null): void {
  if (tyrantDrag) { endTyrantCircle(); return; }
  if (!carried) return;
  const done = carried;
  carried = null;
  done.ghost?.remove();
  done.element?.classList.remove('bt-carried');
  for (const line of Array.from(document.querySelectorAll('.bt-land'))) line.remove();
  if (!done.moving) return;
  dragEndedAt = Date.now();
  if (!event || !done.into) { redraw(); return; }
  if (done.kind === 'rally') dropWave(done.key, done.into, done.before);
  else if (done.kind === 'section') dropSection(done.key, done.before);
  else if (done.kind === 'spot') dropSpot(done.key, done.into);
  redraw();
}

function dropWave(rallyKey: string, sectionKey: string, beforeKey: string | null): void {
  const draft = openDraft(planPart);
  if (!draft) return;
  const order = ralliesOfSection(draft.content, sectionKey).filter(key => key !== rallyKey);
  const at = beforeKey ? order.indexOf(beforeKey) : -1;
  order.splice(at < 0 ? order.length : at, 0, rallyKey);
  order.forEach((key, position) => {
    const rally = entry(draft, key);
    if (rally.order !== position || rally.section !== sectionKey) { rally.order = position; rally.section = sectionKey; void setEntry(draft, key, rally); }
  });
}

function dropSection(sectionKey: string, beforeKey: string | null): void {
  const draft = openDraft(planPart);
  if (!draft || sectionKey === beforeKey) return;
  const sections = Object.keys(draft.content).filter(key => key.startsWith('section:') && draft.content[key])
    .map(key => ({ key, value: entry(draft, key) })).sort((left, right) => Number(left.value.start) - Number(right.value.start));
  if (!sections.length) return;
  const first = Number(sections[0].value.start) || 720;
  const moved = sections.find(one => one.key === sectionKey);
  if (!moved) return;
  const order = sections.filter(one => one.key !== sectionKey);
  const at = beforeKey ? order.findIndex(one => one.key === beforeKey) : -1;
  order.splice(at < 0 ? order.length : at, 0, moved);
  let start = first;
  for (const one of order) {
    const length = Math.max(15, Number(one.value.end) - Number(one.value.start));
    if (one.value.start !== start || one.value.end !== start + length) {
      one.value.start = start;
      one.value.end = start + length;
      void setEntry(draft, one.key, one.value);
    }
    start += length;
  }
}

function dropSpot(from: string, to: string): void {
  if (!current || from === to) return;
  const draft = openDraft('map');
  if (!draft) return;
  const time = shownTime(draft.content, mapOptions(current), true);
  const moving = spotAt(draft, time, from);
  const there = spotAt(draft, time, to);
  if (!moving) return;
  void setEntry(draft, `spot:${time}:${to}`, moving);
  void setEntry(draft, `spot:${time}:${from}`, there ?? (time === 720 ? null : { empty: true }));
  selectedSpot = to;
}


// ---------------------------------------------------------------------------
// Frostdragon Tyrant's map (her, 12 Dec: "do it like SvS"): the alliances placed on it, drafted and published as the
// SvS map is, one map everyone works on. In Edit, a tap on a building's side places an alliance's slice there ("tapping
// one building's side would be enough"); a tap on an empty spot places its circle, which drags to where it goes. The
// alliance is one of ours or another state's tag typed in place, kept only on this map, never added to the site.

export interface TyrantPlace { id: string; tag: string; colour: string; state: string; ours: boolean; building?: string; side?: string; x?: number; y?: number }
export interface TyrantMapView { bar: string; ask: string; places: TyrantPlace[]; editing: boolean; pick: string; ourBuilding: string | null; ourSide: string | null }

const OTHER_STATE_COLOUR = '#8F9AB8';
let tyrantPending: { building?: string; side?: string; x?: number; y?: number } | null = null;
let lastPointer = { x: 0, y: 0 };
let tyrantPickAt: [number, number] | null = null;

// Where the last tap was on the map's frame, in % of it, for the pick to open there.
function tappedOnBoard(): [number, number] | null {
  const box = document.querySelector('.ts-mapwork .ts-board')?.getBoundingClientRect();
  if (!box || !box.width) return null;
  return [Math.round((lastPointer.x - box.left) / box.width * 1000) / 10, Math.round((lastPointer.y - box.top) / box.height * 1000) / 10];
}
// The colour picked before a new place gets its tag.
let tyrantPendingColour = '';
let tyrantDrag: { id: string; startX: number; startY: number; moving: boolean; scale: number; dx: number; dy: number } | null = null;

function tyrantPlaces(content: DraftContent | null): TyrantPlace[] {
  return Object.entries(content ?? {}).filter(([key, value]) => key.startsWith('place:') && value && typeof value === 'object')
    .map(([key, value]) => {
      const place = value as Record<string, any>;
      const tag = String(place.tag ?? '');
      // The colour picked for it, else its alliance's, else grey; another state's tag carries its state's number.
      const ours = !place.state && Boolean(current?.alliances.some(one => one.tag === tag));
      return { id: key.slice(6), tag, colour: String(place.colour || current?.alliances.find(one => one.tag === tag)?.colour || OTHER_STATE_COLOUR),
        state: String(place.state ?? ''), ours,
        ...(place.building ? { building: String(place.building), side: String(place.side) } : { x: Number(place.x) || 0, y: Number(place.y) || 0 }) };
    });
}

export function tyrantMapMarkup(context: BattleContext): TyrantMapView {
  current = context;
  const state = stateOf(context);
  const view = partView(context, state, 'tyrant-map');
  const places = tyrantPlaces(contentOf(view));
  let pick = '';
  if (view.editing && openPick && (openPick === 'tnew' || openPick.startsWith('tarea:'))) {
    const placed = openPick.startsWith('tarea:') ? places.find(one => one.id === openPick?.slice(6)) : undefined;
    // The pick opens where the map was tapped.
    const at = tyrantPickAt;
    if (at) {
      // Only the alliances playing this battle; another state's tag and number typed (her, 12 Dec 14:10).
      const offered = context.playing?.length ? context.alliances.filter(one => context.playing?.includes(one.tag)) : context.alliances;
      const choices = offered.map(one => ({ value: one.tag, label: one.tag, on: Boolean(placed?.ours) && placed?.tag === one.tag,
        icon: `<i class="bt-dot" style="background: ${one.colour ?? OTHER_STATE_COLOUR}"></i>` }));
      if (placed) choices.push({ value: '', label: 'Remove', on: false, remove: true, icon: '' } as any);
      const quote = (text: string) => text.replace(/"/g, '&quot;');
      const typed = `<input class="svs-field bt-typed-field" data-bt-tyrant-tag="${openPick}" value="${placed && !placed.ours ? quote(placed.tag) : ''}"` +
        ' placeholder="Another state\'s tag" autocomplete="off" spellcheck="false" maxlength="12">' +
        `<input class="svs-field bt-typed-field" data-bt-tyrant-state="${openPick}" value="${placed ? quote(placed.state) : ''}"` +
        ' placeholder="State number" inputmode="numeric" autocomplete="off" maxlength="5">';
      // The colours, the SvS map's, at the bottom (her: "colors on the bottom so I can set the colors").
      const chosen = placed ? placed.colour : tyrantPendingColour;
      const colours = '<div class="ts-pick-colours">' + PICKABLE_COLOURS.map(([colour, word]) =>
        `<button type="button" class="ts-pick-colour${colour === chosen ? ' on' : ''}" style="--pin: ${colour}" aria-label="${word}" data-bt="tcolour|tyrant-map|${colour}"></button>`).join('') + '</div>';
      // It opens away from the nearer edges, so it is never cut by the map's frame.
      const where = (at[1] > 50 ? `bottom: ${100 - at[1]}%` : `top: ${at[1]}%`) + '; ' + (at[0] > 50 ? `right: ${100 - at[0]}%` : `left: ${at[0]}%`);
      pick = `<span class="bt-pick-at ts-map-pick${at[1] > 50 ? ' up' : ''}${at[0] > 50 ? ' leftward' : ''}" style="${where}"><div class="bt-pick" role="menu">` +
        pickChoices('tyrant-map', openPick, choices) + typed + colours + '</div></span>';
    }
  }
  // Our place decides the Spire the timeline shows: the first of our alliances, in the site's order, placed on a building.
  const ourPlace = context.alliances.map(one => places.find(place => place.tag === one.tag && place.building)).find(Boolean);
  const ask = asking && asking.part === 'tyrant-map' ? askMarkup(asking) : '';
  return { bar: editBar(view, ''), ask, places, editing: view.editing, pick, ourBuilding: ourPlace?.building ?? null, ourSide: ourPlace?.side ?? null };
}

// state: another state's number, typed with its tag; '' for one of ours.
function tyrantChoose(draft: BattleDraft, pick: string, value: string, state = ''): void {
  openPick = null;
  const extra = { ...(state ? { state } : {}), ...(tyrantPendingColour ? { colour: tyrantPendingColour } : {}) };
  if (pick === 'tnew') {
    if (value && tyrantPending) void setEntry(draft, 'place:' + newId(), { tag: value, ...tyrantPending, ...extra });
    tyrantPending = null;
  } else if (pick.startsWith('tarea:')) {
    const key = 'place:' + pick.slice(6);
    if (!value) void setEntry(draft, key, null);
    else { const place = entry(draft, key); place.tag = value; delete place.state; Object.assign(place, extra); void setEntry(draft, key, place); }
  }
  tyrantPendingColour = '';
}

function moveTyrantCircle(event: PointerEvent): void {
  const drag = tyrantDrag;
  if (!drag) return;
  if (!drag.moving && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 8) return;
  drag.moving = true;
  event.preventDefault();
  drag.dx = (event.clientX - drag.startX) * drag.scale;
  drag.dy = (event.clientY - drag.startY) * drag.scale;
  for (const element of Array.from(document.querySelectorAll(`[data-tplace="${drag.id}"]`))) element.setAttribute('transform', `translate(${drag.dx} ${drag.dy})`);
}

function endTyrantCircle(): void {
  const drag = tyrantDrag;
  tyrantDrag = null;
  if (!drag || !drag.moving) return;
  dragEndedAt = Date.now();
  const draft = openDraft('tyrant-map');
  if (!draft) return redraw();
  const key = 'place:' + drag.id;
  const place = entry(draft, key);
  place.x = Math.round(Math.min(TYRANT_MAP_WIDTH, Math.max(0, (Number(place.x) || 0) + drag.dx)));
  place.y = Math.round(Math.min(TYRANT_MAP_HEIGHT, Math.max(0, (Number(place.y) || 0) + drag.dy)));
  void setEntry(draft, key, place);
  redraw();
}

// The Tyrant's instructions (her, 12 Dec 13:30; 14:14: "These are instructions. The blocks are not the times"): drafted
// like the SvS plan; her points as the rules' items (title, one point per line) in the middle of the Schedule; the SvS
// plan's setups (Attack, Defence) under the map; the allies a field of their own.
export function tyrantPlanMarkup(context: BattleContext): { bar: string; sections: string; setups: string; allies: string; target: string; editing: boolean; ask: string } {
  current = context;
  planPart = 'tyrant-plan';
  const state = stateOf(context);
  const pieces = planPieces({ view: partView(context, state, 'tyrant-plan'), tab: 'plan', dayStart: context.dayStart, now: context.now, openPick,
    generation: context.generation, alliances: context.alliances, refused: null, part: 'tyrant-plan' });
  const alliesText = String((pieces.content as Record<string, unknown> | null)?.allies ?? '');
  const allies = pieces.editing ? textField('tyrant-plan', 'allies', '', alliesText, 'Allies by state, e.g. 1016 · 1008 · 954 · 967', 'bt-grow') : alliesText;
  // The target written by the planners (her decisions, 13:30: "written and on the map"; 14:21: editable).
  const targetText = String((pieces.content as Record<string, unknown> | null)?.target ?? '');
  const target = pieces.editing ? textField('tyrant-plan', 'target', '', targetText, 'A Spire or the Capital, and the side', 'bt-grow') : targetText;
  const ask = asking && asking.part === 'tyrant-plan' ? askMarkup(asking) : '';
  const points = pieces.content ? ruleSectionsMarkup('tyrant-plan', pieces.content, pieces.editing, openPick) +
    (pieces.editing ? addButton('section|tyrant-plan|', 'Section') : '') : '';
  return { bar: pieces.bar, sections: points, setups: pieces.right, allies, target, editing: pieces.editing, ask };
}
