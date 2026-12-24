// What upgrades cost in SvS Preparation's items and time, for the page's calculator (svs-prep-plan.ts).
// Sources (24 Dec 2026): buildings from WOS Nerds' calculator (github.com/wosnerdwarriors/website-index, 8893c4b, "All data
// is free to copy and use"), with its Furnace FC9 last step corrected from 280 to 140 Fire Crystals (the published total of
// FC8 to FC9 is 1,260); War Academy from wiki.wosforge.org; Helios from whiteoutdata.com. Not yet checked against the game.
// Troops: the times are the game's (her camp screenshots, 23 Dec 18:07-18:15, T1 to T12); the points from the guides.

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

// A Helios research's levels: Fire Crystal Shards and seconds. The three troops' researches cost the same.
type ResearchLevel = [shards: number, seconds: number];
const SQUAD: ResearchLevel[] = [[16, 28800], [25, 46080], [41, 74880], [68, 123840], [108, 194400]];
const EIGHT: ResearchLevel[] = [[40, 72000], [56, 100800], [74, 133200], [102, 183600], [136, 244800], [184, 331200], [248, 446400], [334, 601200]];
const TWELVE: ResearchLevel[] = [[54, 68140], [66, 83812], [81, 102210], [97, 122652], [118, 149908], [145, 183978], [178, 224862], [216, 272560], [270, 340700], [324, 408840], [388, 490608], [480, 606446]];
const LEGION: ResearchLevel[] = [[83, 105617], [102, 129908], [125, 158425], [150, 190110], [184, 232357], [225, 285165], [276, 348536], [334, 422468], [418, 528085], [502, 633702], [602, 760442], [744, 939991]];
const UNLOCK: ResearchLevel[] = [[2236, 7892100]];
const heliosOf = (troop: string, names: [string, string, string, string]) => [
  { name: `${troop}: Flame Squad`, levels: SQUAD }, { name: `${troop}: ${names[0]}`, levels: EIGHT }, { name: `${troop}: ${names[1]}`, levels: EIGHT },
  { name: `${troop}: ${names[2]}`, levels: TWELVE }, { name: `${troop}: ${names[3]}`, levels: TWELVE }, { name: `${troop}: Flame Legion`, levels: LEGION },
  { name: `Helios ${troop}`, levels: UNLOCK }];
export const RESEARCHES: { name: string; levels: ResearchLevel[] }[] = [
  ...heliosOf('Infantry', ['Flame Shield', 'Flame Strike', 'Flame Tomahawk', 'Flame Protection']),
  ...heliosOf('Lancer', ['Blazing Armor', 'Blazing Charge', 'Blazing Lance', 'Blazing Guardian']),
  ...heliosOf('Marksman', ['Crystal Armor', 'Crystal Vision', 'Crystal Arrow', 'Crystal Protection'])];

// A troop of each tier: the preparation points it gives and the seconds it takes before any speed. A promotion gives, and
// takes, the difference between the two tiers.
export const TROOPS: Record<number, { points: number; seconds: number }> = {
  1: { points: 3, seconds: 12 }, 2: { points: 4, seconds: 17 }, 3: { points: 5, seconds: 24 }, 4: { points: 8, seconds: 32 }, 5: { points: 12, seconds: 44 }, 6: { points: 18, seconds: 60 }, 7: { points: 25, seconds: 83 }, 8: { points: 35, seconds: 113 }, 9: { points: 45, seconds: 131 }, 10: { points: 60, seconds: 152 }, 11: { points: 75, seconds: 180 }, 12: { points: 94, seconds: 215 }
};
