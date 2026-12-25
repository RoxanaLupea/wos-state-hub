// The calculator of SvS > Preparation: what an account has, what it plans to do with it, and the points that makes.
// Her, 24 Dec: "use a calculator to help them figure out how many points they can get for their research or construction
// or training troops or promoting them"; "this is my starting point, this is what I have, and it should be able to tell
// you like how far you can go". What they have is one thing, the calculator another (her, 24 Dec 13:11: "maybe they won't
// want to calculate it every time"): a buff is calculated once its calculator has a row, otherwise it is estimated from
// the amounts alone (25 Dec 03:15: "Otherwise, we're just gonna estimate the values they give us").
// The general speedups and the Refined Fire Crystals are typed once, and each buff finds what the ones worked before it
// left (her, 24 Dec 06:55: "on the next one it will have like remaining general days"). The order: Construction, Research,
// Training, the calculated ones before the others.
// A buff not calculated (her, 24 Dec 06:2x: "we're probably gonna ignore the speeds and only count the amounts of other
// items"): its items count, its speedups do not. Training has no items, so it shows its days of speedups (13:20).
import { BUILDINGS, RESEARCHES, TROOPS } from '../data/prep-costs.ts';

export type BuffId = 'construction' | 'research' | 'training';
export const BUFF_ORDER: BuffId[] = ['construction', 'research', 'training'];

// Points of an item on the preparation days: a minute of speedups, a Fire Crystal, a Refined one, a Shard.
const POINTS = { minute: 30, crystals: 2000, refined: 30000, shards: 1000 };
export const DAY_SECONDS = 86400;
// What the day gives everyone (the President's skill), added to the player's own speed with the title's buff.
const STATE_SPEED: Record<BuffId, number> = { construction: 0.1, research: 0.1, training: 0.3 };
// The Vice President's buff on Construction and Research; Training's title is given by the list (Minister of Education
// 50%, Vice President 10%).
const VICE_PRESIDENT = 0.1;
export const MINISTER_TRAINING = 0.5;

// What an account has, and its own speeds (used by the calculator only). The general speedups and the Refined can be typed
// on each card that uses them (her, 24 Dec 22:11: "can they adjust the number of general speeds, because maybe they have more
// and they divided it by themselves first"): Construction's are generalDays and refined; Research's and Training's own are
// null until typed, and until then the card has what the cards before it left.
export interface Amounts { constructionDays: number; researchDays: number; trainingDays: number; generalDays: number;
  fireCrystals: number; refined: number; shards: number; constructionSpeed: number; researchSpeed: number; trainingSpeed: number;
  researchGeneralDays: number | null; trainingGeneralDays: number | null; researchRefined: number | null }
// The amounts typed on a later card in place of what was left.
export type OwnShare = 'researchGeneralDays' | 'trainingGeneralDays' | 'researchRefined';
export type PlainAmount = Exclude<keyof Amounts, OwnShare>;
const OWN_SHARES: OwnShare[] = ['researchGeneralDays', 'trainingGeneralDays', 'researchRefined'];
export const BLANK_AMOUNTS: Amounts = { constructionDays: 0, researchDays: 0, trainingDays: 0, generalDays: 0, fireCrystals: 0, refined: 0, shards: 0,
  constructionSpeed: 0, researchSpeed: 0, trainingSpeed: 0, researchGeneralDays: null, trainingGeneralDays: null, researchRefined: null };

// A row of a calculator. An upgrade: what, the level it starts from, the level it stops at (-1: as far as it goes).
// Troops: promoted from a tier to another, so many of them; or trained, of a tier, as many as the speedups left allow.
export interface UpgradeRow { what: number; from: number; to: number }
export interface TroopRow { kind: 'promote' | 'train'; from: number; to: number; count: number }
export interface BuffPlan<Row> { open: boolean; rows: Row[] }
export interface Plans { construction: BuffPlan<UpgradeRow>; research: BuffPlan<UpgradeRow>; training: BuffPlan<TroopRow> }
export const blankPlans = (): Plans => ({ construction: { open: false, rows: [] }, research: { open: false, rows: [] }, training: { open: false, rows: [] } });

// What is still in hand while the buffs are worked: the items, the buff's own speedups and the general ones (seconds).
interface Stock { crystals: number; refined: number; shards: number; own: number; general: number }
// What a row used, or what it lacks for its next step: items, and seconds of the buff's own and of the general speedups.
export interface Used { crystals: number; refined: number; shards: number; own: number; general: number }
// A row worked: the level reached (or how many troops), its points, what it used, what its next step still needs.
export interface RowOutcome { reached: number; points: number; used: Used; missing: Used | null }
// A buff worked: calculated or not, its points, its days of speedups (Training not calculated), its rows, and what the
// buffs before it left: seconds of general speedups and Refined Fire Crystals.
export interface BuffOutcome { calculated: boolean; points: number; days: number; rows: RowOutcome[]; generalLeft: number; refinedLeft: number }
export type Outcomes = Record<BuffId, BuffOutcome>;

const nothing = (): Used => ({ crystals: 0, refined: 0, shards: 0, own: 0, general: 0 });

// Something upgraded level by level: its levels' names and what the step up to each costs.
interface Step { crystals: number; refined: number; shards: number; seconds: number }
export abstract class Upgradable {
  // group: what it is listed under in its pick, when the buff has groups (research: the troop and the tech).
  constructor(readonly name: string, readonly group = '') {}
  abstract readonly levels: string[];
  abstract stepTo(level: number): Step;
}
class Building extends Upgradable {
  readonly levels: string[];
  private readonly steps: Step[] = [];
  constructor(name: string, firstTier: number, tiers: readonly (readonly number[])[]) {
    super(name);
    this.levels = [firstTier === 1 ? '30' : 'FC' + (firstTier - 1)];
    tiers.forEach(([smallCrystals, smallRefined, lastCrystals, lastRefined, seconds], index) => {
      const start = this.levels[index * 5];
      for (let small = 1; small <= 4; small++) {
        this.levels.push(`${start}-${small}`);
        this.steps.push({ crystals: smallCrystals, refined: smallRefined, shards: 0, seconds });
      }
      this.levels.push('FC' + (firstTier + index));
      this.steps.push({ crystals: lastCrystals, refined: lastRefined, shards: 0, seconds });
    });
  }
  stepTo(level: number): Step { return this.steps[level - 1]; }
}
class Research extends Upgradable {
  readonly levels: string[];
  constructor(name: string, group: string, private readonly costs: readonly (readonly (number | undefined)[])[]) {
    super(name, group);
    this.levels = costs.map((_, index) => String(index)).concat(String(costs.length));
  }
  stepTo(level: number): Step { const [shards, seconds, refined] = this.costs[level - 1]; return { crystals: 0, refined: refined ?? 0, shards: shards ?? 0, seconds: seconds ?? 0 }; }
}
export const UPGRADES: { construction: Upgradable[]; research: Upgradable[] } = {
  construction: BUILDINGS.map(one => new Building(one.name, one.firstTier, one.tiers)),
  research: RESEARCHES.map(one => new Research(one.name, one.group, one.levels))
};
export const TROOP_TIERS: number[] = Object.keys(TROOPS).map(Number).sort((x, y) => x - y);

// What a buff makes of what the account has. Each buff is one of these; they differ in their rows and in what counts
// when nothing is calculated.
abstract class Work<Row> {
  constructor(readonly id: BuffId, private readonly ownDays: PlainAmount, private readonly ownSpeed: PlainAmount) {}
  outcome(stock: Stock, amounts: Amounts, plan: BuffPlan<Row>, title: number): BuffOutcome {
    stock.own = amounts[this.ownDays] * DAY_SECONDS;
    const outcome: BuffOutcome = { calculated: plan.rows.length > 0, points: 0, days: 0, rows: [], generalLeft: stock.general, refinedLeft: stock.refined };
    if (outcome.calculated) {
      const speed = 1 + amounts[this.ownSpeed] / 100 + STATE_SPEED[this.id] + title;
      for (const row of plan.rows) { const one = this.row(stock, row, speed); outcome.rows.push(one); outcome.points += one.points; }
    } else this.notCalculated(stock, outcome);
    outcome.points = Math.round(outcome.points);
    return outcome;
  }
  protected abstract row(stock: Stock, row: Row, speed: number): RowOutcome;
  protected abstract notCalculated(stock: Stock, outcome: BuffOutcome): void;
  // Takes seconds of speedups, the buff's own first, then the general ones; says how many there were.
  protected take(stock: Stock, used: Used, wanted: number): number {
    const own = Math.min(stock.own, wanted);
    const general = Math.min(stock.general, wanted - own);
    stock.own -= own; stock.general -= general;
    used.own += own; used.general += general;
    return own + general;
  }
}
// Construction and Research: upgrades, step by step. A step needs its items in hand; the speedups count as far as the
// step can use them, and a step started but not finished stops the row.
class UpgradeWork extends Work<UpgradeRow> {
  constructor(id: 'construction' | 'research', ownDays: PlainAmount, ownSpeed: PlainAmount, private readonly item: 'crystals' | 'shards') { super(id, ownDays, ownSpeed); }
  protected row(stock: Stock, row: UpgradeRow, speed: number): RowOutcome {
    const thing = UPGRADES[this.id as 'construction' | 'research'][row.what];
    const one: RowOutcome = { reached: row.from, points: 0, used: nothing(), missing: null };
    if (!thing) return one;
    const last = row.to < 0 ? thing.levels.length - 1 : Math.min(row.to, thing.levels.length - 1);
    for (let level = row.from + 1; level <= last; level++) {
      const step = thing.stepTo(level);
      const seconds = step.seconds / speed;
      if (stock.crystals < step.crystals || stock.refined < step.refined || stock.shards < step.shards) {
        one.missing = { crystals: Math.max(0, step.crystals - stock.crystals), refined: Math.max(0, step.refined - stock.refined),
          shards: Math.max(0, step.shards - stock.shards), own: Math.max(0, seconds - stock.own - stock.general), general: 0 };
        break;
      }
      stock.crystals -= step.crystals; stock.refined -= step.refined; stock.shards -= step.shards;
      one.used.crystals += step.crystals; one.used.refined += step.refined; one.used.shards += step.shards;
      const sped = this.take(stock, one.used, seconds);
      one.points += step.crystals * POINTS.crystals + step.refined * POINTS.refined + step.shards * POINTS.shards + sped / 60 * POINTS.minute;
      if (sped < seconds - 1) { one.missing = { ...nothing(), own: seconds - sped }; break; }
      one.reached = level;
    }
    one.points = Math.round(one.points);
    return one;
  }
  // Not calculated: the buff's item and the Refined count, all of them; the speedups stay for the next buff.
  protected notCalculated(stock: Stock, outcome: BuffOutcome): void {
    outcome.points = stock[this.item] * POINTS[this.item] + stock.refined * POINTS.refined;
    stock[this.item] = 0; stock.refined = 0;
  }
}
// Training: the troops make the points, not the speedups. A promotion scores, and takes, the difference between the two
// tiers; training takes all the speedups left.
class TrainingWork extends Work<TroopRow> {
  protected row(stock: Stock, row: TroopRow, speed: number): RowOutcome {
    const one: RowOutcome = { reached: 0, points: 0, used: nothing(), missing: null };
    const top = TROOPS[row.to], under = row.kind === 'promote' ? TROOPS[row.from] : { points: 0, seconds: 0 };
    if (!top || !under || top.seconds <= under.seconds) return one;
    const each = (top.seconds - under.seconds) / speed;
    const fits = Math.floor((stock.own + stock.general) / each);
    one.reached = row.kind === 'promote' ? Math.min(Math.max(0, Math.floor(row.count)), fits) : fits;
    this.take(stock, one.used, one.reached * each);
    one.points = one.reached * (top.points - under.points);
    if (row.kind === 'promote' && one.reached < row.count) one.missing = { ...nothing(), own: (row.count - one.reached) * each - stock.own - stock.general };
    return one;
  }
  // Not calculated: its days of speedups, its own and the general ones left, as her old sheet showed them.
  protected notCalculated(stock: Stock, outcome: BuffOutcome): void { outcome.days = (stock.own + stock.general) / DAY_SECONDS; }
}
const WORKS = {
  construction: new UpgradeWork('construction', 'constructionDays', 'constructionSpeed', 'crystals'),
  research: new UpgradeWork('research', 'researchDays', 'researchSpeed', 'shards'),
  training: new TrainingWork('training', 'trainingDays', 'trainingSpeed')
};

// An account's three buffs worked. Each card draws the general speedups and the Refined from a pool: Construction's is
// what is typed there; a later card shares the pool of the card before it, unless its own amount is typed, which starts a
// pool of its own from there on. The calculated buffs first, in order, take what their rows need; then the others, in
// order, count what is left: a plan has the first claim, wherever the amounts were typed.
// trainingTitle: the buff of the title held on Training day.
interface Pool { left: number }
export function outcomes(amounts: Amounts, plans: Plans, trainingTitle: number = MINISTER_TRAINING): Outcomes {
  const own = (typed: number | null, before: Pool, each = 1): Pool => typed === null ? before : { left: typed * each };
  const generalFirst: Pool = { left: amounts.generalDays * DAY_SECONDS };
  const generalSecond = own(amounts.researchGeneralDays, generalFirst, DAY_SECONDS);
  const general: Record<BuffId, Pool> = { construction: generalFirst, research: generalSecond, training: own(amounts.trainingGeneralDays, generalSecond, DAY_SECONDS) };
  const refinedFirst: Pool = { left: amounts.refined };
  const refined: Record<BuffId, Pool> = { construction: refinedFirst, research: own(amounts.researchRefined, refinedFirst), training: { left: 0 } };
  const stock: Stock = { crystals: amounts.fireCrystals, refined: 0, shards: amounts.shards, own: 0, general: 0 };
  const calculated = (buff: BuffId) => plans[buff].rows.length > 0;
  const worked: Partial<Outcomes> = {};
  // What a card not calculated is told is left of the general speedups: what the cards before it left, whatever a later
  // card's plan takes afterwards (it uses none itself).
  const told: Partial<Record<BuffId, number>> = {};
  for (const buff of [...BUFF_ORDER.filter(calculated), ...BUFF_ORDER.filter(one => !calculated(one))]) {
    for (const before of BUFF_ORDER.slice(0, BUFF_ORDER.indexOf(buff))) if (!calculated(before) && told[before] === undefined) told[before] = general[before].left;
    stock.general = general[buff].left;
    stock.refined = refined[buff].left;
    worked[buff] = buff === 'training' ? WORKS.training.outcome(stock, amounts, plans.training, trainingTitle)
      : WORKS[buff].outcome(stock, amounts, plans[buff], VICE_PRESIDENT);
    general[buff].left = stock.general;
    refined[buff].left = stock.refined;
  }
  for (const buff of BUFF_ORDER) if (buff !== 'training' && told[buff] !== undefined) (worked[buff] as BuffOutcome).generalLeft = told[buff] as number;
  return worked as Outcomes;
}

// A calculator's first rows when it is opened: one upgrade; for Training the promotion to the top tier and its training.
export const newUpgradeRow = (): UpgradeRow => ({ what: 0, from: 0, to: -1 });
export function newTroopRows(topTier: number): TroopRow[] {
  const top = TROOPS[topTier] ? topTier : TROOP_TIERS[TROOP_TIERS.length - 1];
  return TROOPS[top - 1] ? [{ kind: 'promote', from: top - 1, to: top, count: 0 }, { kind: 'train', from: top, to: top, count: 0 }] : [{ kind: 'train', from: top, to: top, count: 0 }];
}

// What was saved, read back safely: numbers only, rows of the right shape.
const number = (value: unknown, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;
export function readAmounts(saved: unknown): Amounts {
  const from = (saved ?? {}) as Record<string, unknown>;
  const amounts = { ...BLANK_AMOUNTS };
  (Object.keys(amounts) as (keyof Amounts)[]).forEach(key => {
    if (OWN_SHARES.includes(key as OwnShare)) amounts[key as OwnShare] = from[key] === null || from[key] === undefined || from[key] === '' ? null : Math.max(0, number(from[key]));
    else amounts[key as PlainAmount] = Math.max(0, number(from[key]));
  });
  return amounts;
}
export function readPlans(saved: unknown): Plans {
  const from = (saved ?? {}) as Record<string, { open?: unknown; rows?: unknown }>;
  const rows = (buff: BuffId) => Array.isArray(from[buff]?.rows) ? from[buff].rows as Record<string, unknown>[] : [];
  const upgrades = (buff: 'construction' | 'research'): BuffPlan<UpgradeRow> => ({ open: from[buff]?.open === true,
    rows: rows(buff).map(row => ({ what: number(row.what), from: number(row.from), to: number(row.to, -1) })).filter(row => UPGRADES[buff][row.what]) });
  return { construction: upgrades('construction'), research: upgrades('research'),
    training: { open: from.training?.open === true, rows: rows('training').map(row => ({ kind: row.kind === 'train' ? 'train' as const : 'promote' as const,
      from: number(row.from), to: number(row.to), count: Math.max(0, number(row.count)) })).filter(row => TROOPS[row.to]) } };
}
