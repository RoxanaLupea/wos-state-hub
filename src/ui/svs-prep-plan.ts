// The calculator of SvS > Preparation: what an account has, what it wants to do with it, and the points that makes.
// Her, 24 Dec 05:01: "use a calculator to help them figure out how many points they can get for their research or
// construction or training troops or promoting them or promoting and training". With nothing planned, everything typed
// counts. With upgrades planned, only what they can really start counts: a step needs its Fire Crystals, Refined Fire
// Crystals or Shards in hand; the speedups count as far as the steps can use them.
import { BUILDINGS, RESEARCHES, TROOPS } from '../data/prep-costs.ts';

export type BuffId = 'construction' | 'research' | 'training';
export type Day = 'mon' | 'tue' | 'thu';

// Points of an item on the preparation days: a minute of speedups, a Fire Crystal, a Refined one, a Shard.
const POINTS = { minute: 30, crystal: 2000, refined: 30000, shard: 1000 };
const DAY_SECONDS = 86400;
// What the day gives everyone (the President's skill) and what the title gives, both added to the player's own speed.
export const STATE_SPEED: Record<BuffId, number> = { construction: 0.1, research: 0.1, training: 0.3 };
export const TITLE_SPEED: Record<BuffId, number> = { construction: 0.1, research: 0.1, training: 0.5 };

// What an account has. The general speedups and the Refined are typed per day, as they are used once.
export type AmountKey = 'constructionDays' | 'researchDays' | 'trainingDays' | 'generalMon' | 'generalTue' | 'generalThu' |
  'constructionSpeed' | 'researchSpeed' | 'trainingSpeed' | 'crystals' | 'refinedMon' | 'refinedTue' | 'shards' | 'promote' | 'tier';
export type Amounts = Partial<Record<AmountKey, number>>;
export interface PlannedUpgrade { buff: BuffId; what: number; from: number; to: number }

interface Purse { crystals: number; refined: number; shards: number; ownSeconds: number; generalSeconds: number }
interface Step { crystals: number; refined: number; shards: number; seconds: number }
export interface Missing { crystals: number; refined: number; shards: number; seconds: number }
export interface UpgradeOutcome { steps: number; done: number; missing: Missing }
export interface TroopOutcome { promoted: number; promotedPoints: number; trained: number; trainedPoints: number }
export interface DayOutcome { points: number; upgrades: Map<PlannedUpgrade, UpgradeOutcome>; troops: TroopOutcome | null }

// Something upgraded level by level: its levels' names and what the step up to each costs.
abstract class Upgradable {
  constructor(readonly name: string) {}
  abstract readonly levels: string[];
  abstract stepTo(level: number): Step;
  // The level a plan goes to when only its start is picked.
  nextFrom(from: number): number { return Math.min(from + 1, this.levels.length - 1); }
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
  override nextFrom(from: number): number { return Math.min((Math.floor(from / 5) + 1) * 5, this.levels.length - 1); }
}
class Research extends Upgradable {
  readonly levels: string[];
  constructor(name: string, private readonly costs: readonly (readonly number[])[]) {
    super(name);
    this.levels = costs.map((_, index) => String(index)).concat(String(costs.length));
  }
  stepTo(level: number): Step { const [shards, seconds] = this.costs[level - 1]; return { crystals: 0, refined: 0, shards, seconds }; }
}

export const UPGRADES: Record<BuffId, Upgradable[]> = {
  construction: BUILDINGS.map(one => new Building(one.name, one.firstTier, one.tiers)),
  research: RESEARCHES.map(one => new Research(one.name, one.levels)),
  training: []
};

const of = (amounts: Amounts, key: AmountKey) => amounts[key] ?? 0;

// What a buff's day makes of what the account has. Each buff is one of these.
abstract class Work {
  constructor(readonly id: BuffId, readonly ownDays: AmountKey, readonly ownSpeed: AmountKey) {}
  abstract use(purse: Purse, amounts: Amounts, plans: PlannedUpgrade[], outcome: DayOutcome): void;
  protected speed(amounts: Amounts): number { return 1 + of(amounts, this.ownSpeed) / 100 + STATE_SPEED[this.id] + TITLE_SPEED[this.id]; }
  // Takes seconds of speedups, the buff's own first, then the general ones; gives back how many there were.
  protected takeSeconds(purse: Purse, wanted: number): number {
    const own = Math.min(purse.ownSeconds, wanted);
    const general = Math.min(purse.generalSeconds, wanted - own);
    purse.ownSeconds -= own;
    purse.generalSeconds -= general;
    return own + general;
  }
}
// Construction and Research: planned upgrades, or everything typed when nothing is planned.
class UpgradeWork extends Work {
  use(purse: Purse, amounts: Amounts, plans: PlannedUpgrade[], outcome: DayOutcome): void {
    const mine = plans.filter(plan => plan.buff === this.id);
    if (!mine.length) { outcome.points += this.everything(purse); return; }
    const speed = this.speed(amounts);
    for (const plan of mine) {
      const thing = UPGRADES[this.id][plan.what];
      const missing: Missing = { crystals: 0, refined: 0, shards: 0, seconds: 0 };
      let done = 0, stopped = false;
      for (let level = plan.from + 1; level <= plan.to; level++) {
        const step = thing.stepTo(level);
        const seconds = step.seconds / speed;
        if (!stopped && purse.crystals >= step.crystals && purse.refined >= step.refined && purse.shards >= step.shards) {
          purse.crystals -= step.crystals; purse.refined -= step.refined; purse.shards -= step.shards;
          const used = this.takeSeconds(purse, seconds);
          outcome.points += step.crystals * POINTS.crystal + step.refined * POINTS.refined + step.shards * POINTS.shard + used / 60 * POINTS.minute;
          if (used >= seconds - 1) { done++; continue; }
          // Started, not finished: the next step waits for it.
          missing.seconds += seconds - used;
          stopped = true;
        } else {
          stopped = true;
          missing.crystals += step.crystals; missing.refined += step.refined; missing.shards += step.shards; missing.seconds += seconds;
        }
      }
      if (stopped) {
        missing.crystals = Math.max(0, missing.crystals - purse.crystals);
        missing.refined = Math.max(0, missing.refined - purse.refined);
        missing.shards = Math.max(0, missing.shards - purse.shards);
        missing.seconds = Math.max(0, missing.seconds - purse.ownSeconds - purse.generalSeconds);
      }
      outcome.upgrades.set(plan, { steps: plan.to - plan.from, done, missing });
    }
  }
  private everything(purse: Purse): number {
    const seconds = this.takeSeconds(purse, Infinity);
    const refined = purse.refined;
    purse.refined = 0;
    const items = this.id === 'construction' ? purse.crystals * POINTS.crystal : purse.shards * POINTS.shard;
    return seconds / 60 * POINTS.minute + items + refined * POINTS.refined;
  }
}
// Training: the troops make the points, not the speedups. The troops to promote come first, up to the tier picked; what
// is left of the speedups trains new troops of that tier.
class TrainingWork extends Work {
  use(purse: Purse, amounts: Amounts, _plans: PlannedUpgrade[], outcome: DayOutcome): void {
    const tier = of(amounts, 'tier');
    const top = TROOPS[tier], under = TROOPS[tier - 1];
    if (!top) return;
    const speed = this.speed(amounts);
    let seconds = this.takeSeconds(purse, Infinity);
    const promotionSeconds = (top.seconds - (under?.seconds ?? 0)) / speed;
    const promoted = under ? Math.min(of(amounts, 'promote'), Math.floor(seconds / promotionSeconds)) : 0;
    seconds -= promoted * promotionSeconds;
    const trained = Math.floor(seconds / (top.seconds / speed));
    const troops = { promoted, promotedPoints: promoted * (top.points - (under?.points ?? 0)), trained, trainedPoints: trained * top.points };
    outcome.troops = troops;
    outcome.points += troops.promotedPoints + troops.trainedPoints;
  }
}
const WORKS: Record<BuffId, Work> = {
  construction: new UpgradeWork('construction', 'constructionDays', 'constructionSpeed'),
  research: new UpgradeWork('research', 'researchDays', 'researchSpeed'),
  training: new TrainingWork('training', 'trainingDays', 'trainingSpeed')
};

export const generalKey = (day: Day): AmountKey => day === 'mon' ? 'generalMon' : day === 'tue' ? 'generalTue' : 'generalThu';
export const refinedKey = (day: Day): AmountKey => day === 'tue' ? 'refinedTue' : 'refinedMon';

// One day's points for an account: the day's buffs in turn, sharing the day's general speedups and Refined.
export function dayOutcome(day: Day, buffs: BuffId[], amounts: Amounts, plans: PlannedUpgrade[]): DayOutcome {
  const outcome: DayOutcome = { points: 0, upgrades: new Map(), troops: null };
  const purse: Purse = { crystals: of(amounts, 'crystals'), refined: of(amounts, refinedKey(day)), shards: of(amounts, 'shards'), ownSeconds: 0,
    generalSeconds: of(amounts, generalKey(day)) * DAY_SECONDS };
  for (const buff of buffs) {
    purse.ownSeconds = of(amounts, WORKS[buff].ownDays) * DAY_SECONDS;
    WORKS[buff].use(purse, amounts, plans, outcome);
  }
  outcome.points = Math.round(outcome.points);
  return outcome;
}
