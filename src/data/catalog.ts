// The catalog is everything the game publishes and we never change: the list of
// events, their colours and phases, and the words for them. It lives in files rather
// than the database because it only changes when the game does.
import eventTypeRows from '../../data/catalog/event-types.json' with { type: 'json' };
import eventPhaseRows from '../../data/catalog/event-phases.json' with { type: 'json' };
import eventStepRows from '../../data/catalog/event-steps.json' with { type: 'json' };
import pointSourceRows from '../../data/catalog/point-sources.json' with { type: 'json' };
import rewardRows from '../../data/catalog/rewards.json' with { type: 'json' };
import itemRows from '../../data/catalog/items.json' with { type: 'json' };
import fortRewardRows from '../../data/catalog/fort-rewards.json' with { type: 'json' };
import buildingRows from '../../data/catalog/event-buildings.json' with { type: 'json' };
import englishText from '../../data/text/en.json' with { type: 'json' };
import harvestFestivalData from '../../data/catalog/festival.json' with { type: 'json' };
import christmasFestivalData from '../../data/catalog/christmas.json' with { type: 'json' };
import newYearFestivalData from '../../data/catalog/new-year.json' with { type: 'json' };
import valentinesFestivalData from '../../data/catalog/valentines.json' with { type: 'json' };
import lunarNewYearFestivalData from '../../data/catalog/lunar-new-year.json' with { type: 'json' };
import type { EventPhase } from '../calendar/bars.ts';
import type { EventStep } from '../calendar/day-timeline.ts';
import { todayNumber } from '../calendar/days.ts';
import { fillGeneration, fillHeroNames, heroShardsOnDay } from './heroes.ts';

export interface TabBand {
  top: string;          // the band's colour at the card's top
  bottom: string;       // the band's colour at its bottom edge
  body: string;         // the card under the band, also what shows in the open tab
  title: string;        // the event's name on the band's colour
  subtitle: string;     // the dates under it
  pattern?: 'snowflakes' | 'notes'; // the event's festive pattern over the band's colour (festive-patterns.ts)
}

// A shop's own colours, read from the game's screen, on the same cards every shop has: the fades of its cards and of its
// daily cards from top to bottom, the price bars, the price's ink, and the item squares' fades (Roxanne, 30 Dec: "we are
// gonna use what we have already set ... but with these colors, with these effects ... add the notes").
export interface ShopLook {
  card: string[]; daily: string[];
  price: string; dailyPrice: string; ink: string; dailyInk?: string;
  line: string;                              // the points' line over the shop
  snow?: [string, string];                   // the game's thin snow, dripping at the right corner: on the cards, on the daily ones
  squares?: Record<string, string[]>;        // by grade: top, middle, low, border
}

export interface EventType {
  id: string;
  shopLook?: ShopLook;
  // A Symphony board's own colours (Love Symphony's chocolate frame and pink cells); without them, Fertile Symphony's.
  boardLook?: { frame: string; cell: [string, string]; line: string; ink: string; band: [string, string] };
  category: string;
  color?: string;
  colorEnd?: string;
  // The bar's edge when it is not the colours' own (Tyrant: its logo's turquoise).
  borderColor?: string;
  // The only lines drawn under the event's bar on the calendar: its parts by id, a festival's packs as 'pack:<name>'
  // (Harvests and Feasts: Kasia and Extra Course, purple then white on one line).
  calendarLines?: string[];
  icon?: string;
  imageFile?: string;
  partOf?: string;
  // A sub-event of a special event not linked to its main event yet (King of the Roses, Ecstatic Fiesta): kept in the
  // data, left out of the filters until it is linked (Roxanne, 2 Dec: "we only show the main events").
  subEventNotLinked?: boolean;
  // A part that also runs on its own (Kasia's Wish House): a run is the part only inside a run of partOf.
  alsoStandalone?: boolean;
  // A special event's part: the day of the event it starts on (1 = the first day) and how many days it runs. The site
  // places it on every run of partOf, so moving the event moves the part (Roxanne, 4 Dec: "if I change the date for the
  // start of it, everything has to shift"; game-data.md).
  partDays?: [number, number];
  // A special event whose parts are only known from this date on: earlier runs get none (Christmas 2025).
  partsFrom?: string;
  // A festival part's kind (the special-event base, notes/standards/special-events.md): every festival is built from the
  // same kinds of part, each drawn once for all festivals; a festival gives only its own values.
  festivalPart?: FestivalPartKind;
  // A main game's or mini game's game: cooking, marble, boxing; wish, digging.
  festivalGame?: string;
  // A festive pattern over the bar's usual fade (Christmas: snowflakes; Roxanne, 5 Dec: "Make it red and put like
  // snowflakes or whatever, make it festive, but make it pretty and consistent with the site").
  barPattern?: 'snowflakes' | 'notes';
  // A card background of the event's own, laid over the glass, where its colour alone turns brown or purple over
  // the dark blue page (Christmas, Roxanne 5 Dec: red at the top, a soft pink in the middle of the right side, a
  // golden feel low in the middle of the left side, red again at the bottom).
  cardBackground?: string;
  // A special event's tab band and its card (Roxanne, 5-6 Dec: "keep it relevant to each event"; the band's colour runs
  // up through the card's header): Christmas snow, Harvests and Feasts the King of the Meadows leaf.
  tabBand?: TabBand;
  // A part left off the top of the site (Roxanne, 7 Dec, SvS's Field Triage: "we are gonna ignore the field triage
  // because it goes into Tyrant, and planning for Tyrant is more important").
  notOnTop?: boolean;
  // Wins a same-day tie at the top of the site, without moving the event anywhere else (Roxanne, 7 Dec: Tyrant before
  // King of Icefield, planning for Tyrant being more important).
  firstOnTop?: boolean;
  // The timeline's arrows in another colour than the line's, where they would not show on the card (Christmas,
  // Roxanne 5 Dec: the colour of the text beside them).
  arrowColor?: string;
  // A club's tracks written by name where there is no picture for them (Holiday Greetings: Free, Heartfelt Wish); two
  // names draw two tracks.
  clubNames?: string[];
  // Another version of this event: shares its row on the calendar when both run in the same week.
  sameRowAs?: string;
  groupCount?: string;
  detailsOnly?: string;
  // 'yes' when the event's times of each day are shown as one line of times
  // (Wild Brawl: the four times a day it can be played), not as separate moments.
  timesInLine?: string;
  sortOrder?: number;
  // Each of its packs comes in versions, and the player buys one version of each pack (Dawn Market, Dawn of Wisdom,
  // Artisan's Trove). A pack's band is its version, then " · " and the pack when the event has several packs
  // ("Essence · Gleam of Hope"); Artisan's Trove's bands are the versions of its one pack ("Classic").
  packsByVersion?: boolean;
  // The crate of each pack, in the packs' order: grey, silver, gold, red, then the blue icy one (Roxanne, 2 Dec).
  packTierPictures?: string[];
  // The item each version adds in the crate's corner, by version name (the game's crates: a fire crystal, a stone...).
  packVersionItems?: Record<string, string>;
  // Where each version's own picture is when there is no crate: this folder and name followed by the version, as in
  // packs/artisans-trove-gear-classic. Artisan's Trove's versions are their chests alone, no crate (Roxanne, 2 Dec:
  // "it was just the chest. You added the big crate by yourself").
  packVersionPictures?: string;
  // A second colour the bar fades from, when the game gives the event one.
  timelineColor?: string;
  // The event's own colours, taken from the background of its logo: a light tone, then
  // a darker one. Where an event has them, its bar, its lines and its text use them.
  logoColors?: [string, string];
  // The stretches a part is open, counted from the first day of its own event.
  openWindows?: { fromDay: number; fromTime: string; toDay: number; toTime: string }[];
  // How an opening is marked on the bar: by its label, or only where it ends.
  windowMark?: string;
  // The game sets this event's dates and times, and nobody changes them on the site (no
  // date, repeat or alliance-time pencil): State of Power and Sunfire Castle (25 Nov).
  datesLocked?: boolean;
  // How many days before its end the event stops being played, though its tabs stay open
  // in the game (Fishing's last day, Roxanne 27 Nov). The bar draws a line ending with a
  // fish over the days it can be played.
  fishingEndsDaysEarly?: number;
  // A personal event with nothing for a player to record: no Mine tab (Fishing, 27 Nov).
  noPersonalEntry?: boolean;
  // Its facts (Mini-game, the season) sit in the panel's head with its name (Fishing).
  factsInHead?: boolean;
  // Its reward lists one after another on one page instead of behind buttons (Alliance
  // Championship: Prestige, Tier and KO Rewards, Roxanne 27 Nov).
  rewardListsTogether?: boolean;
  // Each reward list on a tab of its own inside Rewards (Tundra Arms League, Roxanne 27 Nov).
  rewardListTabs?: boolean;
  // An event that changes season each run, once a month (Fishing): the seasons in their
  // order and one run whose season is known. Fishing's order is from Century Games' help
  // centre; Summer for 24 Nov 2026 is from Roxanne's screenshot (27 Nov).
  seasonOrder?: string[];
  seasonKnown?: { firstDate: string; season: string };
  // A part's colour on its whole event's timeline, held through its rows and blended
  // into the next part's (State of Power: our blue, their red, then Field Triage's green).
  lineColor?: string;
  // The times a player can pick from ("02:00,05:00,..."), such as Frostfire's slots.
  slotTimes?: string;
  // Who records this event's results: admins for the state ('state'), each alliance its own
  // ('alliance'). Every event with results follows one rule (Roxanne, 27 Nov): no Results tab
  // until its run has results, and the Results button in the head until then.
  resultsBy?: 'state' | 'alliance';
  // The phase or step from which a run has something to record (Foundry's Battle, a
  // Championship's first battle); without it, from the run's start.
  resultsFrom?: string;
  // Its timeline is a plan of what to do (Flame and Fangs, Roxanne 27 Nov night: "an instruction
  // timeline", "a how to that starts before the event"): each step's instructions are lines
  // under it, not a heading.
  instructionSteps?: boolean;
  // Days its shop stays open after the event ends (Flame and Fangs: 1), drawn as a dotted line.
  shopDaysAfter?: number;
  // The most a plan's phase can bring, by phase name: the amount and how it adds up (Flame and Fangs'
  // cores, Roxanne 27 Nov night: "we write how many cores we get from preparation and how many from
  // the event, the max ofc").
  planGains?: Record<string, [number, string]>;
  // The generic glass panel, not tinted with the event's colours, its lines (tabs, Edit, fold
  // arrows) in the site's own colour (Foundry, Roxanne 28 Nov night: "the normal panel without taking
  // the color from the event... like the generic one").
  plainPanel?: boolean;
  // No Alliance times tab (Foundry, 27 Nov night: the legions' times are set in the event).
  noAllianceTimesTab?: boolean;
  // The battle day's alliance-times bar opens the event's own panel, not the list of times to follow
  // (Foundry, Roxanne 28 Nov: "remove the cards from the battle because we are not going to use that. It
  // has to open the same card").
  allianceTimesOpenPanel?: boolean;
  // The timeline row the alliances' own times hang under, by its name (Foundry's and Canyon's
  // "Battle"), and what one time is called ("Legion"): the alliance-times feature, one for every
  // event with set times (Roxanne, 28 Nov: "it's one feature for all of them").
  timesOnRow?: string;
  groupWord?: string;
  // Bear Hunt, Crazy Joe and Mercenaries: the alliances' times on a short timeline of their own (Roxanne, 28 Nov,
  // mockup tools/render/mockups/alliance-times-timeline.py). "day": one day's row (BEAR HUNT); "days": a row per
  // day of the cycle (CRAZY JOE ATTACK on Tuesday and Thursday), each a time of its own; "run": the event's own
  // line from its start to its end (HUNT PHAETHON SOLDIERS), the times under their day's row (SUMMON CAPTAINS).
  timesPanel?: 'day' | 'days' | 'run';
  timesRow?: string;
  timesRunRow?: string;
  // How a time is named: "trap" (DVL BT1), "alliance" (DVL); the legions' "DVL · Legion 1" otherwise.
  timesName?: 'trap' | 'alliance';
  // How often a time set here comes back, in days, for events with no state-wide run to take it from.
  timesRepeatDays?: number;
  // Reward rows split by tile colour, 4 and 3 (Foundry, Roxanne 28 Nov night: "the golden one, then the
  // 3 purple one, on the second round the blue... below it will be all the golden ones, then the purple
  // gems on the second row first, and then the 2 blue"); Showdown's Daily, "split by purple and blue".
  rewardLinesByTile?: boolean;
  // Rows that run over a line split into two even lines (Showdown's Daily, 4 and 4).
  rewardLinesEven?: boolean;
  // How many tickets each prediction takes, written beside its ticket on the bar ("×2"; Roxanne, 8 Dec).
  ticketCount?: string;
  // A part with no schedule of its own in the database: it runs whenever this event runs, on the same dates (the
  // prediction tickets of Icefire Warhymn League, 8 Dec).
  scheduledWith?: string;
  // On a computer the bar keeps two lines, with its named days on line 2 as State of Power has them (Roxanne, 8 Dec, on
  // Alliance Showdown: "it should be 2 rows like svs and have the days written like the days in svs").
  daysOnLineTwo?: boolean;
  // Reward rows with skins put the skins on the first line and the rewards every rank gets on the
  // second (Fishing's ranking, Roxanne 28 Nov night: "Keep the common rewards on the second row").
  skinsOnTop?: boolean;
  // Rewards as tabs of their own after the event's guide, each its text and then its rewards (Fishing,
  // Roxanne 28 Nov night: "I need them at the top after guide. They're all rewards, but they're the tabs
  // of the minigame"). note: the point source holding the text; list: the reward list shown under it.
  rewardTabs?: { id: string; label: string; note: string; list: string }[];
  // The three medals over a club's tracks (free, then the two bought ones): Fishing, Gourmet Rally.
  clubMedals?: string[];
}

interface PhaseRow {
  id: string;
  eventTypeId: string;
  fromDay: number;
  toDay: number;
  startTimeUtc?: string;
  endTimeUtc?: string;
  hideBar?: string;
  sortOrder: number;
}

const eventTypes = eventTypeRows as EventType[];
const text = englishText as Record<string, string>;

const eventTypesById = new Map(eventTypes.map(eventType => [eventType.id, eventType]));

export function eventTypeById(id: string): EventType | undefined {
  return eventTypesById.get(id);
}

// Falls back to the id, so a missing word shows up as an obvious oddity on the page
// rather than an empty space.
// The events that keep results, recorded by the state or by each alliance, in the order of
// the event list.
export function eventsWithResults(by: 'state' | 'alliance'): string[] {
  return eventTypes.filter(type => type.resultsBy === by).map(type => type.id);
}

export function eventTypeName(id: string): string {
  return text['eventType.' + id + '.name'] ?? id;
}

export function eventTypeShortName(id: string): string {
  return text['eventType.' + id + '.shortName'] ?? eventTypeName(id);
}

// A stage's name, for the stages of an event (State of Power: Matchmaking, Preparation,
// Battle, Field Triage). Empty for an event that is not a stage.
export function eventTypeStageName(id: string): string {
  return text['eventType.' + id + '.stageName'] ?? '';
}

// A name of two or three letters for a bar too narrow even for the short name
// (Field Triage's last day: "FT", Brothers in Arms after "BIA / KE": "BIA"). Most events
// have none, and then show only their logo.
export function eventTypeInitials(id: string): string {
  return text['eventType.' + id + '.initials'] ?? '';
}

// A second name written quietly after the full one on a bar. An event can have its own
// (State of Power: SvS, Brothers in Arms: KE). Otherwise, for now, an event whose name
// has two words or more uses its initials: King of Icefield KOI, Crazy Joe CJ.
export function eventTypeTag(id: string): string {
  // Deals, special events and packs have no second name.
  if (['deals', 'special', 'packs'].includes(categoryOf(id))) return '';
  // A stored tag wins, and a stored empty tag means the event has no second name.
  const own = text['eventType.' + id + '.tag'];
  if (own !== undefined) return own;
  const words = eventTypeName(id).split(/\s+/).filter(word => /^[A-Za-z]/.test(word));
  if (words.length < 2) return '';
  return words.map(word => word[0].toUpperCase()).join('');
}

// Some events run more than once per alliance: two bear traps, two foundry legions.
// This is what one of them is called — "Trap", "Legion", "Session".
export function eventGroupName(id: string): string | null {
  return text['eventType.' + id + '.groupName'] ?? null;
}

export function phaseName(phaseId: string): string {
  return text['eventPhase.' + phaseId + '.name'] ?? '';
}

// A shorter name for a phase, for a bar where the full one does not fit
// (Invitation Transfer: "Invite"). Most phases have none.
export function phaseShortName(phaseId: string): string {
  return text['eventPhase.' + phaseId + '.shortName'] ?? '';
}

export function eventTypeColor(id: string): string {
  return eventTypesById.get(id)?.color ?? '#7E8AA8';
}

// The SvS and its parts: our state against another, drawn in our blue and their red.
export const SVS_FAMILY = ['svs', 'svs-matchmaking', 'svs-prep', 'svs-battle', 'castle-battle', 'svs-triage'];

// The light and the dark colour of an event's logo. Without its own pair, both are the
// event's single colour.
export function logoColors(id: string): { light: string; dark: string } {
  const pair = eventTypesById.get(id)?.logoColors;
  const color = eventTypeColor(id);
  return { light: pair?.[0] ?? color, dark: pair?.[1] ?? color };
}

export function hasLogoColors(id: string): boolean {
  return Boolean(eventTypesById.get(id)?.logoColors);
}

// A bar fades from the event's colour to its second one, left to right. Events with
// only one colour fade from it to itself, which reads as flat.
export function eventTypeColorEnd(id: string): string {
  const eventType = eventTypesById.get(id);
  return eventType?.colorEnd ?? eventType?.color ?? '#7E8AA8';
}


// The season of an event's run starting on this day, counted a season a month from the
// run whose season is known. '' for an event without seasons.
export function seasonOf(id: string, startDay: number): string {
  const eventType = eventTypesById.get(id);
  const order = eventType?.seasonOrder;
  const known = eventType?.seasonKnown;
  if (!order?.length || !known) return '';
  const knownDate = new Date(known.firstDate + 'T00:00:00Z');
  const runDate = new Date(startDay * 24 * 60 * 60 * 1000);
  const months = (runDate.getUTCFullYear() - knownDate.getUTCFullYear()) * 12 +
    runDate.getUTCMonth() - knownDate.getUTCMonth();
  const knownIndex = order.indexOf(known.season);
  if (knownIndex < 0) return '';
  return order[(((knownIndex + months) % order.length) + order.length) % order.length];
}

export function showsTimesInLine(id: string): boolean {
  return eventTypesById.get(id)?.timesInLine === 'yes';
}

export function isDetailsOnly(id: string): boolean {
  return eventTypesById.get(id)?.detailsOnly === 'yes';
}

// The parts of an event, in their order (Frosty Fortune: Treasure Hunt Drill, Emporium of Enigma).
export function partsOf(id: string): string[] {
  return eventTypes.filter(eventType => eventType.partOf === id)
    .sort((left, right) => Number(left.sortOrder ?? 0) - Number(right.sortOrder ?? 0))
    .map(eventType => eventType.id);
}

// Which bigger event each one is a part of, so a part follows its parent's moves.
export const partOfByEventTypeId = new Map<string, string | null>(
  eventTypes.map(eventType => [eventType.id, eventType.partOf ?? null])
);

// The event whose calendar row each version shares (Roxanne, 3 Dec: the two Dawns "are probably a different version
// of the same event ... display them on the same row when we have both in the same week"; "The 2 artisans should be
// on the same row too"; "all pairs should be displayed together").
export const sameRowAsByEventTypeId = new Map<string, string>(
  eventTypes.filter(eventType => eventType.sameRowAs).map(eventType => [eventType.id, eventType.sameRowAs as string])
);

// Each special event's parts placed by their day in it (partDays), and the date from which they are known (partsFrom).
export const partDaysOfEvent = new Map<string, { parts: Array<{ id: string; day: number; length: number }>; from: string | null }>();
for (const eventType of eventTypes) {
  if (!eventType.partOf || !eventType.partDays) continue;
  const parent = eventTypes.find(one => one.id === eventType.partOf);
  const entry = partDaysOfEvent.get(eventType.partOf) ?? { parts: [], from: parent?.partsFrom ?? null };
  entry.parts.push({ id: eventType.id, day: eventType.partDays[0], length: eventType.partDays[1] });
  partDaysOfEvent.set(eventType.partOf, entry);
}

// The kinds of part every festival is built from (Roxanne, 5 Dec: "make the architecture for these events and establish
// clear designs for the common things"; notes/standards/special-events.md).
export type FestivalPartKind = 'main-game' | 'mini-game' | 'pass' | 'login' | 'king' | 'board' | 'top-up' | 'currency' |
  'shop' | 'finale';
export function festivalPartKind(id: string): FestivalPartKind | null {
  return eventTypes.find(eventType => eventType.id === id)?.festivalPart ?? null;
}
export function festivalGame(id: string): string {
  return eventTypes.find(eventType => eventType.id === id)?.festivalGame ?? '';
}

// A festival's packs, from its data file: the Packs page's picker, and with dates their lines on the timeline and the
// calendar. A pack with no dates known has no line; one with no logo shows its name alone. Its dates are either the
// ones seen (start, end) or its days in the festival (days: the day it starts on, how many days it runs), so it moves
// with the festival as parts do (estimated from the other festival's same pack: her rule, 5 Dec). Its kind places its
// line on the timeline: the island building's pack, the main game's pack, the finale's pack.
export interface FestivalPack {
  name: string; kind?: 'island' | 'game' | 'finale'; logo?: string; colour?: string; eventTypeId: string; bandStarts: string;
  start?: string; end?: string; days?: [number, number]; table?: boolean;
}
// A pack's minutes on a run that starts at runStartMinute, or null when its dates are not known.
export function festivalPackSpan(pack: FestivalPack, runStartMinute: number): { startMinute: number; endMinute: number } | null {
  if (pack.start && pack.end) {
    return { startMinute: Date.parse(pack.start + 'T00:00:00Z') / 60000, endMinute: Date.parse(pack.end + 'T00:00:00Z') / 60000 };
  }
  if (!pack.days) return null;
  const startMinute = (Math.floor(runStartMinute / 1440) + pack.days[0] - 1) * 1440;
  return { startMinute, endMinute: startMinute + pack.days[1] * 1440 };
}
const FESTIVAL_PACKS: Record<string, FestivalPack[]> = {
  'harvest-festival': (harvestFestivalData as unknown as { packs?: FestivalPack[] }).packs ?? [],
  christmas: (christmasFestivalData as unknown as { packs?: FestivalPack[] }).packs ?? [],
  'new-year': (newYearFestivalData as unknown as { packs?: FestivalPack[] }).packs ?? [],
  valentines: (valentinesFestivalData as unknown as { packs?: FestivalPack[] }).packs ?? [],
  'lunar-new-year': (lunarNewYearFestivalData as unknown as { packs?: FestivalPack[] }).packs ?? []
};
export function festivalPacks(eventTypeId: string): FestivalPack[] {
  return FESTIVAL_PACKS[eventTypeId] ?? [];
}

// Parts that also run on their own (Roxanne, 2 Dec: Kasia "is a standalone event too, so it would have the kasia bear
// logo and not a part of the feast in the following events").
export const alsoStandaloneEventTypeIds = new Set(eventTypes.filter(eventType => eventType.alsoStandalone).map(eventType => eventType.id));

// The event a part belongs to when that event is shown whole: State of Power, whose
// parts include stages (Matchmaking, Preparation, Battle, Field Triage). Any of its
// parts, Castle Battle too, stands for the whole event. Empty for everything else.
export function wholeEventTypeOf(id: string): string {
  const parentId = partOfByEventTypeId.get(id);
  if (!parentId) return '';
  const hasStages = eventTypes.some(eventType => eventType.partOf === parentId && eventTypeStageName(eventType.id));
  return hasStages ? parentId : '';
}

export const phasesByEventType = (() => {
  const rows = eventPhaseRows as PhaseRow[];
  const byEventType = new Map<string, EventPhase[]>();
  for (const row of rows) {
    const phase: EventPhase = {
      id: row.id,
      eventTypeId: row.eventTypeId,
      fromDay: Number(row.fromDay),
      toDay: Number(row.toDay),
      startTimeUtc: row.startTimeUtc ?? null,
      endTimeUtc: row.endTimeUtc ?? null,
      hideBar: row.hideBar === 'yes',
      sortOrder: Number(row.sortOrder)
    };
    const forType = byEventType.get(phase.eventTypeId) ?? [];
    forType.push(phase);
    byEventType.set(phase.eventTypeId, forType);
  }
  for (const phases of byEventType.values()) {
    phases.sort((left, right) => left.sortOrder - right.sortOrder);
  }
  return byEventType;
})();

// Which filter an event belongs to: state, alliance, personal or deals.
export function categoryOf(eventTypeId: string): string {
  return eventTypesById.get(eventTypeId)?.category ?? 'state';
}

// The words for one step of an event: "Voting", "Match 1", "Rewards sent".
export function stepLabel(stepId: string): string {
  return text['eventStep.' + stepId + '.label'] ?? stepId;
}

// A phase's or a step's instructions, shown under it, smaller, as in the old app.
export function phaseNote(phaseId: string): string {
  return text['eventPhase.' + phaseId + '.note'] ?? '';
}

export function stepNote(stepId: string): string {
  return text['eventStep.' + stepId + '.note'] ?? '';
}

// A line always shown under a step's name ("Adjust lanes" under "Round 1").
export function stepDetail(stepId: string): string {
  return text['eventStep.' + stepId + '.detail'] ?? '';
}

// The steps of each event, in the order the game runs them.
export const eventStepsByEventType = (() => {
  const rows = eventStepRows as {
    id: string; eventTypeId: string; dayNumber: number;
    startTimeUtc?: string; endTimeUtc?: string; sortOrder: number;
  }[];
  const byEventType = new Map<string, EventStep[]>();
  for (const row of rows) {
    const step: EventStep = {
      id: row.id,
      eventTypeId: row.eventTypeId,
      dayNumber: Number(row.dayNumber),
      startTimeUtc: row.startTimeUtc ?? null,
      endTimeUtc: row.endTimeUtc ?? null,
      sortOrder: Number(row.sortOrder)
    };
    const forType = byEventType.get(step.eventTypeId) ?? [];
    forType.push(step);
    byEventType.set(step.eventTypeId, forType);
  }
  for (const steps of byEventType.values()) {
    steps.sort((left, right) => left.sortOrder - right.sortOrder);
  }
  return byEventType;
})();

// What to say under an event's name on a given day of it: the phase it is in, then
// any step of that day that has no time of its own.
export function phaseNameForDay(eventTypeId: string, dayOfEvent: number): string {
  const parts: string[] = [];
  const phase = (phasesByEventType.get(eventTypeId) ?? [])
    .find(one => dayOfEvent >= one.fromDay && dayOfEvent <= one.toDay);
  if (phase) parts.push(phaseName(phase.id));
  for (const step of eventStepsByEventType.get(eventTypeId) ?? []) {
    if (step.startTimeUtc || step.dayNumber !== dayOfEvent) continue;
    const label = stepLabel(step.id);
    if (!parts.includes(label)) parts.push(label);
  }
  return parts.filter(Boolean).join(' · ');
}

// The smaller second line on a bar, where the event has one ("Troop Revival").
export function eventBarSubtitle(id: string): string {
  return text['eventType.' + id + '.barSubtitle'] ?? '';
}

// What kind of event it is, shown under its name in the panels.
export function eventTypeLabel(id: string): string {
  return text['eventType.' + id + '.typeLabel'] ?? '';
}

// Where an event sits in the catalog's own order, used to keep the same week looking
// the same every time it is drawn.
export function sortOrderOf(id: string): number {
  return Number(eventTypesById.get(id)?.sortOrder) || 99;
}

// The name the game gives a particular day of an event ("Troop Revival", "Hero
// Recruitment"). It comes from the day's point sources, or from a step of that day
// that has no time of its own.
export function dayNameOf(eventTypeId: string, dayNumber: number): string {
  for (const source of pointSourcesOf(eventTypeId)) {
    if (source.dayNumber !== dayNumber) continue;
    const name = text['pointSource.' + source.id + '.dayName'];
    if (name) return name;
  }
  const step = (eventStepsByEventType.get(eventTypeId) ?? [])
    .find(one => one.dayNumber === dayNumber && !one.startTimeUtc);
  return step ? stepLabel(step.id) : '';
}

// Every event the catalog knows, in its own order.
export function sortedEventTypes(): EventType[] {
  return eventTypes.slice().sort((left, right) => sortOrderOf(left.id) - sortOrderOf(right.id));
}

// What each opening of a part is called ("Round 1", "x16"). The openings are numbered
// from one, in the order the catalog lists them.
export function windowLabel(eventTypeId: string, windowNumber: number): string {
  return text['eventType.' + eventTypeId + '.window.' + windowNumber] ?? '';
}

// ---------------------------------------------------------------------------
// Points, rules, notes and rewards
// ---------------------------------------------------------------------------

export interface PointSource {
  id: string;
  eventTypeId: string;
  dayNumber: number | null;
  // Which list it belongs to. Empty means it is a scoring row of the event itself.
  list: string;
  points: string;
  imageFile: string;
  sortOrder: number;
}

const allPointSources: PointSource[] = (pointSourceRows as Record<string, unknown>[]).map(row => ({
  id: String(row.id),
  eventTypeId: String(row.eventTypeId),
  dayNumber: row.dayNumber ? Number(row.dayNumber) : null,
  list: String(row.list ?? ''),
  points: String(row.points ?? ''),
  imageFile: String(row.imageFile ?? ''),
  sortOrder: Number(row.sortOrder ?? 0)
}));

const pointSourcesByEvent = (() => {
  const byEventType = new Map<string, PointSource[]>();
  for (const source of allPointSources) {
    const forType = byEventType.get(source.eventTypeId) ?? [];
    forType.push(source);
    byEventType.set(source.eventTypeId, forType);
  }
  for (const sources of byEventType.values()) {
    sources.sort((left, right) => left.sortOrder - right.sortOrder);
  }
  return byEventType;
})();

// Texts that can name a hero of the state's generation get it filled in for the day
// they are shown for: the first day of the event, as in the old app.
export function pointSourceTask(id: string, day = todayNumber()): string {
  return fillHeroNames(text['pointSource.' + id + '.task'] ?? '', day);
}

export function pointSourceDayName(id: string): string {
  return text['pointSource.' + id + '.dayName'] ?? '';
}

// The scoring rows of one day of an event. A row with no day number counts on every
// day. Rows that belong to a named list (rules, rewards, missions) are not scoring.
export function pointSourcesOf(eventTypeId: string): PointSource[] {
  return pointSourcesByEvent.get(eventTypeId) ?? [];
}

export function pointSourcesForDay(eventTypeId: string, dayOfEvent: number): PointSource[] {
  return (pointSourcesByEvent.get(eventTypeId) ?? [])
    .filter(source => !source.list && (!source.dayNumber || source.dayNumber === dayOfEvent));
}

// The heading an event gives one of its lists of notes ("How to fish"), or the usual one.
export function listTitle(eventTypeId: string, list: string, usual: string): string {
  return text['eventType.' + eventTypeId + '.list.' + list] ?? usual;
}

export function pointSourcesInList(eventTypeId: string, list: string): PointSource[] {
  return (pointSourcesByEvent.get(eventTypeId) ?? []).filter(source => source.list === list);
}

export function eventNotes(id: string, day = todayNumber()): string {
  return fillHeroNames(text['eventType.' + id + '.notes'] ?? '', day);
}

export function eventOtherName(id: string): string {
  return text['eventType.' + id + '.otherName'] ?? '';
}

export function allianceRequirement(id: string): string {
  return text['eventType.' + id + '.allianceRequirement'] ?? '';
}

export function playerRequirement(id: string): string {
  return text['eventType.' + id + '.playerRequirement'] ?? '';
}

export function pointsTitle(id: string): string {
  return text['eventType.' + id + '.pointsTitle'] ?? '';
}

export function pointsNote(id: string, day = todayNumber()): string {
  return fillHeroNames(text['eventType.' + id + '.pointsNote'] ?? '', day);
}

export interface RewardRow {
  id: string;
  eventTypeId: string;
  list: string;
  band: string;
  section: string;
  itemId: string;
  tile: string;
  quantity: number;
  // Rows taken from guides rather than seen in the game are marked, so the page can
  // say so instead of pretending.
  source: string;
  sortOrder: number;
  // The words on the left of the row the reward sits in: a rank, a points target, a
  // stronghold. Rewards with the same words share a row.
  rowLabel: string;
  // A small line under those words (Crazy Joe: "Personal 3,000 · Alliance 300,000").
  note: string;
}

const allRewards: RewardRow[] = (rewardRows as Record<string, unknown>[]).map(row => ({
  id: String(row.id),
  eventTypeId: String(row.eventTypeId),
  list: String(row.list ?? ''),
  band: String(row.band ?? ''),
  section: String(row.section ?? ''),
  itemId: String(row.itemId ?? ''),
  tile: String(row.tile ?? ''),
  quantity: Number(row.quantity ?? 0),
  source: String(row.source ?? ''),
  sortOrder: Number(row.sortOrder ?? 0),
  rowLabel: text['reward.' + String(row.id) + '.rowLabel'] ?? '',
  note: text['reward.' + String(row.id) + '.note'] ?? ''
}));

const rewardsByEvent = (() => {
  const byEventType = new Map<string, RewardRow[]>();
  for (const row of allRewards) {
    const forType = byEventType.get(row.eventTypeId) ?? [];
    forType.push(row);
    byEventType.set(row.eventTypeId, forType);
  }
  for (const rows of byEventType.values()) {
    rows.sort((left, right) => left.sortOrder - right.sortOrder);
  }
  return byEventType;
})();

export function rewardsOf(eventTypeId: string, list?: string, band?: string): RewardRow[] {
  return (rewardsByEvent.get(eventTypeId) ?? []).filter(row =>
    (list === undefined || row.list === list) && (band === undefined || row.band === band));
}

// An item named after the generation carries today's generation, as in the old app.
export function itemName(itemId: string): string {
  const written = text['item.' + itemId + '.name'];
  if (written === undefined) {
    // A hero's shards without a written name are named after the hero.
    const shards = itemId.match(/^([a-z]+)-shards$/);
    if (shards) return shards[1].charAt(0).toUpperCase() + shards[1].slice(1) + ' Shards';
  }
  return fillGeneration(written ?? itemId, todayNumber());
}

// A short word printed across the top of a reward tile, such as a hero generation.
// An item's short name where there is little room (the leads' buffs: "Health Up"), or its full name.
export function itemShortName(itemId: string): string {
  return text['item.' + itemId + '.shortName'] ?? itemName(itemId);
}

export function itemLabel(itemId: string): string {
  return fillGeneration(text['item.' + itemId + '.label'] ?? '', todayNumber());
}

// What a chest holds: an item, how many, its square's colour when it is not the chest's own, and its chance when the chest
// pays one at random instead of letting the player pick.
export interface ItemChoice { itemId: string; quantity: number; tile?: string; chance?: string }

const itemsById = new Map((itemRows as { id: string; imageFile?: string; kind?: string; choices?: ItemChoice[]; chances?: ItemChoice[] }[])
  .map(item => [item.id, item]));

// A chest the player opens to pick one item (Custom City Skin: Harvest): what it offers, in the game's order.
export function itemChoices(itemId: string): ItemChoice[] {
  return itemsById.get(itemId)?.choices ?? [];
}

// A chest that pays one item at random (Lucky Hero Gear Chest): what it can pay, with the chances.
export function itemChances(itemId: string): ItemChoice[] {
  return itemsById.get(itemId)?.chances ?? [];
}

// A hero's shards without an item of their own use the hero's shard picture.
export function itemImageFile(itemId: string): string {
  const file = itemsById.get(itemId)?.imageFile;
  if (file) return file;
  const shards = itemId.match(/^([a-z]+)-shards$/);
  return shards ? `heroes/${shards[1]}-shard.png` : '';
}

// The three fort rewards that are buffs. A buff fort is the only kind whose reward
// can be set aside for rally leads from other alliances.
export function isBuffItem(itemId: string): boolean {
  return itemsById.get(itemId)?.kind === 'buff';
}

// The reward each fortress and stronghold pays in each phase.
export interface FortReward {
  id: string;
  fort: string;
  phase: number;
  itemId: string;
  quantity: number;
  tile: string;
}

const fortRewards: FortReward[] = (fortRewardRows as Record<string, unknown>[]).map(row => ({
  id: String(row.id),
  fort: String(row.fort),
  phase: Number(row.phase),
  itemId: String(row.itemId),
  quantity: Number(row.quantity ?? 0),
  tile: String(row.tile ?? '')
}));

// A fort's reward in a phase. Given the phase's battle day, a hero shard reward is the
// one for the state's generation on that day.
export function fortRewardOf(fort: string, phase: number, battleDay?: number): FortReward | undefined {
  const written = fortRewards.find(row => row.fort === fort && row.phase === phase);
  if (!written || battleDay === undefined) return written;
  return { ...written, itemId: heroShardsOnDay(written.itemId, battleDay) };
}

// An event's buildings, as the game's Building Details tab gives them (Foundry Battle): each one's
// picture, its Alliance and Personal Arsenal Points at first control and per minute, and its bonuses.
export interface EventBuilding {
  id: string;
  eventTypeId: string;
  imageFile: string;
  alliancePoints: [number, number];
  personalPoints: [number, number];
  bonuses: { id: string; imageFile: string; value: string }[];
  sortOrder: number;
}

export function buildingsOf(eventTypeId: string): EventBuilding[] {
  return (buildingRows as EventBuilding[]).filter(building => building.eventTypeId === eventTypeId)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function buildingName(id: string): string {
  return text['building.' + id + '.name'] ?? id;
}

export function buildingDescription(id: string): string {
  return text['building.' + id + '.description'] ?? '';
}

export function buildingBonusName(id: string): string {
  return text['buildingBonus.' + id + '.name'] ?? id;
}

// The title over the rewards every member gets for the legion's win or loss, when the event words it
// its own way (Foundry: "Alliance members, by Legion 1's result").
export function membersRewardsTitle(eventTypeId: string): string {
  return text['eventType.' + eventTypeId + '.membersRewardsTitle'] ?? '';
}
