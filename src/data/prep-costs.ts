// What upgrades cost in SvS Preparation's items and time, for the page's calculator (svs-prep-plan.ts).
// Sources (24 Dec 2026): buildings from WOS Nerds' calculator (github.com/wosnerdwarriors/website-index, 8893c4b, "All data
// is free to copy and use"), with its Furnace FC9 last step corrected from 280 to 140 Fire Crystals (the published total of
// FC8 to FC9 is 1,260); War Academy from wiki.wosforge.org; Helios from whiteoutdata.com; Exalted from outof.games. Not yet checked against the game.
// Troops: the times are the game's (her camp screenshots, 23 Dec 18:07-18:15, T1 to T12); the points from the guides.
import { RESEARCH_CENTER } from './prep-research-center.ts';

// A Fire Crystal tier's steps: four small ones, then the last, which reaches the tier. Each: Fire Crystals and Refined of a
// small step, of the last one, and the seconds of every step before any speed.
type Tier = [smallCrystals: number, smallRefined: number, lastCrystals: number, lastRefined: number, seconds: number];
const CAMP: Tier[] = [[59, 0, 59, 0, 90720], [71, 0, 71, 0, 116640], [107, 0, 107, 0, 142560], [126, 0, 126, 0, 155520], [150, 0, 150, 0, 181440], [90, 4, 45, 9, 194400], [108, 6, 54, 13, 233280], [108, 9, 54, 19, 259200], [126, 13, 63, 27, 168480], [157, 31, 78, 63, 259200]];
// firstTier: the tier the first row reaches (the War Academy is built at FC1).
export const BUILDINGS: { name: string; firstTier: number; tiers: Tier[] }[] = [
  { name: 'Furnace', firstTier: 1, tiers: [[132, 0, 132, 0, 604800], [158, 0, 158, 0, 777600], [238, 0, 238, 0, 950400], [280, 0, 280, 0, 1036800], [335, 0, 335, 0, 1209600], [200, 10, 100, 20, 1296000], [240, 15, 120, 30, 1555200], [240, 20, 120, 40, 1728000], [280, 30, 140, 60, 1123200], [350, 70, 175, 140, 1728000]] },
  { name: 'Embassy', firstTier: 1, tiers: [[33, 0, 33, 0, 399120], [39, 0, 39, 0, 513180], [59, 0, 59, 0, 627240], [70, 0, 70, 0, 684240], [83, 0, 83, 0, 798300], [50, 2, 25, 5, 855360], [60, 3, 30, 7, 1026420], [60, 5, 30, 11, 1140480], [70, 7, 35, 15, 741300], [87, 17, 43, 35, 1140480]] },
  { name: 'Infantry Camp', firstTier: 1, tiers: CAMP },
  { name: 'Lancer Camp', firstTier: 1, tiers: CAMP },
  { name: 'Marksman Camp', firstTier: 1, tiers: CAMP },
  { name: 'Command Center', firstTier: 1, tiers: [[26, 0, 26, 0, 72570], [31, 0, 31, 0, 93300], [47, 0, 47, 0, 114000], [56, 0, 56, 0, 124380], [67, 0, 67, 0, 145860], [40, 2, 20, 4, 155520], [48, 3, 24, 6, 178200], [48, 4, 24, 8, 207360], [56, 6, 28, 12, 134760], [70, 14, 35, 28, 207360]] },
  { name: 'Infirmary', firstTier: 1, tiers: [[26, 0, 26, 0, 84660], [31, 0, 31, 0, 108840], [47, 0, 47, 0, 133020], [56, 0, 56, 0, 145140], [67, 0, 67, 0, 169320], [40, 2, 20, 4, 181440], [48, 3, 24, 6, 217680], [48, 4, 24, 8, 217680], [56, 6, 28, 12, 157200], [70, 14, 35, 28, 241920]] },
  { name: 'War Academy', firstTier: 2, tiers: [[71, 0, 71, 0, 155520], [107, 0, 107, 0, 190080], [126, 0, 126, 0, 207360], [150, 0, 150, 0, 241920], [90, 4, 45, 9, 259200], [108, 6, 54, 13, 311040], [108, 9, 54, 19, 345600], [126, 13, 63, 27, 224640], [157, 31, 78, 63, 345600]] }
];

// A War Academy research's levels: Fire Crystal Shards, seconds, and for the Exalted ones Refined Fire Crystals. The three
// troops' researches cost the same.
type ResearchLevel = [shards: number, seconds: number, refined?: number];
const SQUAD: ResearchLevel[] = [[16, 28800], [25, 46080], [41, 74880], [68, 123840], [108, 194400]];
const EIGHT: ResearchLevel[] = [[40, 72000], [56, 100800], [74, 133200], [102, 183600], [136, 244800], [184, 331200], [248, 446400], [334, 601200]];
const TWELVE: ResearchLevel[] = [[54, 68140], [66, 83812], [81, 102210], [97, 122652], [118, 149908], [145, 183978], [178, 224862], [216, 272560], [270, 340700], [324, 408840], [388, 490608], [480, 606446]];
const LEGION: ResearchLevel[] = [[83, 105617], [102, 129908], [125, 158425], [150, 190110], [184, 232357], [225, 285165], [276, 348536], [334, 422468], [418, 528085], [502, 633702], [602, 760442], [744, 939991]];
const UNLOCK: ResearchLevel[] = [[2236, 7892100]];
// The Exalted (Flame Tech) researches, from outof.games' database (24 Dec 2026), one page read per shape and its sums checked
// against the page's totals; researches of one shape have the same totals there for every name and troop. Not yet checked
// against the game. Refined and Shards match the totals exactly; two shapes' times differ from the page's own total by under
// half an hour in two weeks (Molten I: 14d 4h 30m summed, 14d 4h stated; Solar Supremacy: 12d 5h 24m, 12d 5h). The unlock itself (Exalted Infantry, Lancer, Marksman) costs no shards and takes no time: not listed.
const X_CROWN: ResearchLevel[] = [[70, 0, 10], [105, 0, 15], [140, 0, 20], [175, 0, 25], [210, 0, 30]];
const X_GEAR: ResearchLevel[] = [[70, 0, 10], [70, 0, 10], [105, 0, 15], [140, 0, 20], [210, 0, 30]];
const X_TEN: ResearchLevel[] = [[16, 36000, 2], [17, 37800, 2], [17, 39600, 2], [18, 41400, 2], [19, 43200, 3], [20, 45000, 3], [21, 46800, 3], [22, 50400, 3], [24, 54000, 3], [26, 57600, 4]];
const X_MOLTEN_1: ResearchLevel[] = [[16, 36000, 2], [17, 37800, 2], [17, 39600, 2], [18, 41400, 2], [19, 43200, 3], [20, 45000, 3], [21, 46800, 3], [22, 50400, 3], [24, 54000, 3], [26, 57600, 4], [27, 61200, 4], [29, 64800, 4], [30, 68400, 4], [32, 72000, 5], [34, 75600, 5], [35, 79200, 5], [37, 82800, 5], [39, 86400, 6], [40, 90000, 6], [42, 93600, 6]];
const X_WALL: ResearchLevel[] = [[325, 1728000, 50], [325, 1728000, 50], [325, 1728000, 50]];
const X_SOLAR: ResearchLevel[] = [[75, 43200, 5], [78, 45360, 5], [82, 47520, 5], [90, 51840, 6], [97, 56160, 6], [105, 60480, 7], [112, 64800, 7], [120, 69120, 8], [127, 73440, 8], [135, 77760, 9], [142, 82080, 9], [150, 86400, 10], [157, 90720, 10], [172, 99360, 11], [187, 108000, 12]];
const X_MOLTEN_2: ResearchLevel[] = [[75, 43200, 5], [75, 43200, 5], [75, 43200, 5], [75, 43200, 5], [75, 43200, 5], [75, 43200, 5], [75, 43200, 5], [75, 43200, 5], [75, 43200, 5], [75, 43200, 5], [93, 54000, 6], [93, 54000, 6], [93, 54000, 6], [93, 54000, 6], [93, 54000, 6], [93, 54000, 6], [93, 54000, 6], [93, 54000, 6], [93, 54000, 6], [93, 54000, 6], [112, 64800, 7], [112, 64800, 7], [112, 64800, 7], [112, 64800, 7], [112, 64800, 7], [112, 64800, 7], [112, 64800, 7], [112, 64800, 7], [112, 64800, 7], [112, 64800, 7], [131, 75600, 8], [131, 75600, 8], [131, 75600, 8], [131, 75600, 8], [131, 75600, 8], [131, 75600, 8], [131, 75600, 8], [131, 75600, 8], [131, 75600, 8], [131, 75600, 8], [150, 86400, 10], [150, 86400, 10], [150, 86400, 10], [150, 86400, 10], [150, 86400, 10], [150, 86400, 10], [150, 86400, 10], [150, 86400, 10], [150, 86400, 10], [150, 86400, 10]];
const X_MOLTEN_3: ResearchLevel[] = [[125, 172800, 5], [125, 172800, 5], [125, 172800, 5], [125, 172800, 5], [125, 172800, 5], [125, 172800, 5], [125, 172800, 5], [125, 172800, 5], [125, 172800, 5], [125, 172800, 5], [156, 216000, 6], [156, 216000, 6], [156, 216000, 6], [156, 216000, 6], [156, 216000, 6], [156, 216000, 6], [156, 216000, 6], [156, 216000, 6], [156, 216000, 6], [156, 216000, 6], [187, 259200, 7], [187, 259200, 7], [187, 259200, 7], [187, 259200, 7], [187, 259200, 7], [187, 259200, 7], [187, 259200, 7], [187, 259200, 7], [187, 259200, 7], [187, 259200, 7], [218, 302400, 8], [218, 302400, 8], [218, 302400, 8], [218, 302400, 8], [218, 302400, 8], [218, 302400, 8], [218, 302400, 8], [218, 302400, 8], [218, 302400, 8], [218, 302400, 8], [250, 345600, 10], [250, 345600, 10], [250, 345600, 10], [250, 345600, 10], [250, 345600, 10], [250, 345600, 10], [250, 345600, 10], [250, 345600, 10], [250, 345600, 10], [250, 345600, 10]];
// crown: the first of the five; gear: the other four; molten: the four stat researches (each has I, II and III); wall: the
// three-level one.
const exaltedOf = (troop: string, crown: string, gear: [string, string, string, string], molten: [string, string, string, string], wall: string) => [
  { name: crown, levels: X_CROWN }, ...gear.map(name => ({ name, levels: X_GEAR })), ...molten.map(name => ({ name: name + ' I', levels: X_MOLTEN_1 })),
  { name: wall, levels: X_WALL }, ...['Healing', 'First Aid', 'Training'].map(name => ({ name: `Exalted ${troop} ${name}`, levels: X_TEN })),
  ...molten.map(name => ({ name: name + ' II', levels: X_MOLTEN_2 })), { name: 'Solar Supremacy', levels: X_SOLAR },
  ...molten.map(name => ({ name: name + ' III', levels: X_MOLTEN_3 }))].map(one => ({ name: `${troop}: ${one.name}`, group: `Exalted, ${troop}`, levels: one.levels }));
const heliosOf = (troop: string, names: [string, string, string, string]) => [
  { name: `${troop}: Flame Squad`, levels: SQUAD }, { name: `${troop}: ${names[0]}`, levels: EIGHT }, { name: `${troop}: ${names[1]}`, levels: EIGHT },
  { name: `${troop}: ${names[2]}`, levels: TWELVE }, { name: `${troop}: ${names[3]}`, levels: TWELVE }, { name: `${troop}: Flame Legion`, levels: LEGION },
  { name: `Helios ${troop}`, levels: UNLOCK }].map(one => ({ ...one, group: `Helios, ${troop}` }));
// The three researches under each Helios unlock (her War Academy screenshots, 25 Dec 14:12: Healing, First Aid, Training,
// ten levels each), from outof.games' database (25 Dec 2026; the Infantry and Lancer pages read, the same figures). Healing
// and Training cost the same; First Aid half of it. Levels 9 and 10 of Healing and Training are printed rounded there
// ("1.12K", "1.53K"): taken as twice First Aid's 561 and 765, which fits the page's total of 5.58K; they may be 1 off.
const HELIOS_TEN: ResearchLevel[] = [[102, 180000], [137, 243000], [188, 333000], [255, 450000], [341, 603000], [459, 810000], [612, 1080000], [836, 1476000], [1122, 1980000], [1530, 2700000]];
const HELIOS_AID: ResearchLevel[] = [[51, 90000], [68, 121500], [94, 166500], [127, 225000], [170, 301500], [229, 405000], [306, 540000], [418, 738000], [561, 990000], [765, 1350000]];
const heliosAfter = (troop: string) => [{ name: `Helios ${troop} Healing`, levels: HELIOS_TEN }, { name: `Helios ${troop} First Aid`, levels: HELIOS_AID },
  { name: `Helios ${troop} Training`, levels: HELIOS_TEN }].map(one => ({ ...one, group: `Helios, ${troop}` }));
// A Helios tree, as the War Academy draws it (her screenshots, 25 Dec 14:12): the place each research has in it, the same
// for the three troops. squad: Flame Squad; lethality and health: the two it opens; attack and defense: the two those open;
// legion: Flame Legion; unlock: the Helios troop; then Healing, First Aid and Training.
export type HeliosRole = 'squad' | 'lethality' | 'health' | 'legion' | 'attack' | 'defense' | 'unlock' | 'healing' | 'firstAid' | 'training';
const heliosRoles = (troop: string, [health, lethality, attack, defense]: [string, string, string, string]): { troop: string; roles: Record<HeliosRole, string> } => ({ troop,
  roles: { squad: `${troop}: Flame Squad`, lethality: `${troop}: ${lethality}`, health: `${troop}: ${health}`, legion: `${troop}: Flame Legion`, attack: `${troop}: ${attack}`, defense: `${troop}: ${defense}`,
    unlock: `Helios ${troop}`, healing: `Helios ${troop} Healing`, firstAid: `Helios ${troop} First Aid`, training: `Helios ${troop} Training` } });
export const HELIOS_TREES = [heliosRoles('Infantry', ['Flame Shield', 'Flame Strike', 'Flame Tomahawk', 'Flame Protection']),
  heliosRoles('Lancer', ['Blazing Armor', 'Blazing Charge', 'Blazing Lance', 'Blazing Guardian']), heliosRoles('Marksman', ['Crystal Armor', 'Crystal Vision', 'Crystal Arrow', 'Crystal Protection'])];
// What each level of a Helios research asks of the others, by place in the tree: [place, level] for the level at that
// index + 1. From outof.games' "Requires" column (25 Dec 2026, the Infantry pages; Lancer Training read the same). A level
// also asks for the level before it and a War Academy level (FC1 to FC5), which the calculator does not follow.
const EIGHT_ASKS = [3, 3, 3, 4, 5, 5, 5, 5], TWELVE_ASKS = [6, 6, 6, 6, 6, 6, 7, 8, 8, 8, 8, 8];
const afterUnlock: [HeliosRole, number][][] = Array.from({ length: 10 }, (_, at) => at ? [] : [['unlock', 1]]);
export const HELIOS_ASKS: Record<HeliosRole, [HeliosRole, number][][]> = {
  squad: Array.from({ length: 5 }, () => []),
  lethality: EIGHT_ASKS.map(level => [['squad', level]]), health: EIGHT_ASKS.map(level => [['squad', level]]),
  attack: TWELVE_ASKS.map(level => [['lethality', level]]), defense: TWELVE_ASKS.map(level => [['health', level]]),
  legion: TWELVE_ASKS.map(level => [['lethality', level], ['health', level]]),
  unlock: [[['attack', 12], ['defense', 12], ['legion', 12]]],
  healing: afterUnlock, firstAid: afterUnlock, training: afterUnlock };
// The researches as they are picked (her, 24 Dec 22:12): the Research Center's general research by its tree, then Helios,
// then Exalted, each of those two by troop. A calculator's row keeps a research by its place in this list: from here on add
// at the end of a group's own list only if nothing is saved yet, otherwise at the very end.
export const RESEARCHES: { name: string; group: string; levels: ResearchLevel[] }[] = [
  ...RESEARCH_CENTER.map(one => ({ name: one.name, group: `Research Center, ${one.tree}`, levels: one.seconds.map(seconds => [0, seconds] as ResearchLevel) })),
  ...heliosOf('Infantry', ['Flame Shield', 'Flame Strike', 'Flame Tomahawk', 'Flame Protection']),
  ...heliosOf('Lancer', ['Blazing Armor', 'Blazing Charge', 'Blazing Lance', 'Blazing Guardian']),
  ...heliosOf('Marksman', ['Crystal Armor', 'Crystal Vision', 'Crystal Arrow', 'Crystal Protection']),
  ...exaltedOf('Infantry', 'Exalted Helm', ['Exalted Shoulderguard', 'Exalted Bastion', 'Exalted Trek', 'Exalted Armament'],
    ['Molten Blades', 'Molten Guard', 'Molten Plating', 'Molten Shields'], 'Indomitable Wall'),
  ...exaltedOf('Lancer', 'Exalted Warcrown', ['Exalted Pauldron', 'Exalted Platemail', 'Exalted Warpath', 'Exalted Pike'],
    ['Molten Lance', 'Molten Tactics', 'Molten Helmets', 'Molten Vambrace'], 'Meridian Phalanx'),
  ...exaltedOf('Marksman', 'Exalted Veil', ['Exalted Mantle', 'Exalted War Garb', 'Exalted Cadence', 'Exalted Blunderbuss'],
    ['Molten Shot', 'Molten Sharpshooting', 'Molten Scales', 'Molten Grips'], 'Starfire'),
  // Added 25 Dec, at the very end so that saved rows keep their research.
  ...heliosAfter('Infantry'), ...heliosAfter('Lancer'), ...heliosAfter('Marksman')];

// A troop of each tier: the preparation points it gives and the seconds it takes before any speed. A promotion gives, and
// takes, the difference between the two tiers.
export const TROOPS: Record<number, { points: number; seconds: number }> = {
  1: { points: 3, seconds: 12 }, 2: { points: 4, seconds: 17 }, 3: { points: 5, seconds: 24 }, 4: { points: 8, seconds: 32 }, 5: { points: 12, seconds: 44 }, 6: { points: 18, seconds: 60 }, 7: { points: 25, seconds: 83 }, 8: { points: 35, seconds: 113 }, 9: { points: 45, seconds: 131 }, 10: { points: 60, seconds: 152 }, 11: { points: 75, seconds: 180 }, 12: { points: 94, seconds: 215 }
};
