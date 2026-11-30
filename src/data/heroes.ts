// Heroes that change with the state's hero generation, as the old app had them.
// Some rewards name a hero that changes when the state moves to the next generation:
// Fortress rewards and Hero's Mission give the heroes of 2 generations back. In point
// rows and notes, {eventsHero} and {luckyWheelHero} are replaced by that hero (from WOS
// Wiki, each hero's "Sources"), and {generation} in item names by the generation.
import { dayFromText } from '../calendar/days.ts';

const HEROES_BY_GENERATION: Record<number, { luckyWheel: string; events: string }> = {
  9: { luckyWheel: 'Fred', events: 'Xura' },
  10: { luckyWheel: 'Blanchette', events: 'Gregory' },
  11: { luckyWheel: 'Eleonora', events: 'Lloyd' },
  12: { luckyWheel: 'Karol', events: 'Ligeia' },
  13: { luckyWheel: 'Vulcanus', events: 'Gisela' },
  14: { luckyWheel: 'Elif', events: 'Dominic' },
  15: { luckyWheel: 'Estrella', events: 'Viveca' },
  16: { luckyWheel: 'Aisling', events: 'Seigel' },
  17: { luckyWheel: 'Aiden', events: 'Bertha' }
};
const REWARD_GENERATIONS_BACK = 2;

// The state's generation from each transfer date on, oldest first.
let generationSteps: { day: number; generation: number }[] = [];

export function setGenerationSteps(steps: { date: string; generation: number }[]): void {
  generationSteps = steps
    .map(step => ({ day: dayFromText(step.date), generation: step.generation }))
    .filter(step => !Number.isNaN(step.day) && Number.isFinite(step.generation))
    .sort((left, right) => left.day - right.day);
}

// The state's generation on a day: that of the last transfer date on or before the day
// (before the first date, the first one). Unknown when there are no dates.
export function generationOnDay(day: number): number | null {
  if (!generationSteps.length || Number.isNaN(day)) return null;
  let current = generationSteps[0];
  for (const step of generationSteps) {
    if (step.day <= day) current = step;
  }
  return current.generation;
}

// Puts the right hero names into a text. Without a known hero the words stay general.
export function fillHeroNames(text: string, day: number): string {
  if (!text || !text.includes('{')) return text;
  const generation = generationOnDay(day);
  const heroes = generation === null ? undefined : HEROES_BY_GENERATION[generation - REWARD_GENERATIONS_BACK];
  return text
    .replace(/\{eventsHero\}/g, heroes ? heroes.events : 'Events hero')
    .replace(/\{luckyWheelHero\}/g, heroes ? heroes.luckyWheel : 'Lucky Wheel hero');
}

// The hero whose shards the events give on a day (Hero's Mission), or null when the generation is not known
// (Roxanne, 29 Nov: "we should know which hero we get in each generation ... when the generation changes so do the
// rewards").
export function eventsHeroOnDay(day: number): string | null {
  const generation = generationOnDay(day);
  return generation === null ? null : HEROES_BY_GENERATION[generation - REWARD_GENERATIONS_BACK]?.events ?? null;
}

// The hero on the Lucky Wheel on a day: the hero of the state's own generation (WOS Wiki, Lucky Wheel, "Hero of a Gen":
// Gen 11 Eleonora, Gen 12 Karol), or null when the generation is not known (Roxanne, 30 Nov: "The hero changes with each
// generation").
export function luckyWheelHeroOnDay(day: number): string | null {
  const generation = generationOnDay(day);
  return generation === null ? null : HEROES_BY_GENERATION[generation]?.luckyWheel ?? null;
}

// Puts the generation into an item's name ("Gen {generation} Custom Hero Widget
// Chest"). Without a known generation, the generation is left out of the name.
export function fillGeneration(text: string, day: number): string {
  if (!text || !text.includes('{generation')) return text;
  const generation = generationOnDay(day);
  // {generation-1} and {generation-2} are the generations before it (Tundra Trading Station sells S12, S11 and S10).
  return generation === null
    ? text.replace(/Gen \{generation(-\d)?\} /g, '').replace(/\{generation(-\d)?\}/g, '')
    : text.replace(/\{generation(-(\d))?\}/g, (_match, _back, back) => String(generation - Number(back ?? 0)));
}

// Fortress rewards that are hero shards move on with the state's generation. The
// catalog writes them for one generation (the fortRewardsGeneration setting); a
// generation later each shard is the next generation's hero from the same source,
// Lucky Wheel or events: Fred Shards become Blanchette Shards. Anything else stays.
let fortRewardsGeneration = 0;

export function setFortRewardsGeneration(generation: number): void {
  fortRewardsGeneration = Number.isFinite(generation) ? generation : 0;
}

export function heroShardsOnDay(itemId: string, day: number): string {
  const match = itemId.match(/^([a-z]+)-shards$/);
  const now = generationOnDay(day);
  if (!match || !fortRewardsGeneration || now === null || now === fortRewardsGeneration) return itemId;
  for (const [generation, heroes] of Object.entries(HEROES_BY_GENERATION)) {
    const source = heroes.luckyWheel.toLowerCase() === match[1] ? 'luckyWheel'
      : heroes.events.toLowerCase() === match[1] ? 'events' : null;
    if (!source) continue;
    const moved = HEROES_BY_GENERATION[Number(generation) + now - fortRewardsGeneration];
    return moved ? moved[source].toLowerCase() + '-shards' : itemId;
  }
  return itemId;
}
