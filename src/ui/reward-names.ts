// The game's own words for the reward lists and the groups inside them. Kept here so
// the page never shows a list's internal name.

// The order the tabs appear in, and what each list is called.
export const REWARD_TABS: [string, string][] = [
  ['daily', 'Daily'],
  ['star', 'Star'],
  ['glory', "Champion's Glory"],
  ['ranking', 'Ranking'],
  ['combatant', 'Combatant'],
  ['tier', 'Tier'],
  ['conquest', 'Stronghold Conquest'],
  ['merchant', 'Winter Merchant'],
  ['targets', 'Target Points'],
  ['medals', 'Medal of Honor'],
  ['group', 'Tier Rewards'],
  ['ko', 'KO Rewards'],
  ['shop', 'Shop'],
  ['rates', 'Reward Rates'],
  ['chests', 'Daily Chests'],
  ['expert', 'Expert'],
  ['horns', 'Victory Points'],
  ['missions', 'Missions']
];

// Events whose tabs the game names differently. Every list an event has must be named
// here, or its own tabs are used.
export const EVENT_REWARD_TABS: Record<string, [string, string][]> = {
  'alliance-championship': [['group', 'Tier Rewards'], ['ko', 'KO Rewards']],
  fishing: [['club', 'Ice Fishing Club'], ['ranking', 'Ranking Rewards']],
  koi: [['ranking', 'Ranking'], ['targets', 'Target Points'], ['medals', 'Medal of Honor']],
  'crazy-joe': [['ranking', 'Ranking'], ['targets', 'Defense Point']],
  frostfire: [['ranking', 'Ranking Rewards'], ['targets', 'Gathering Rewards']],
  'defeat-beasts': [['ranking', 'Ranking'], ['targets', 'Target Points']],
  // Every event with ranking and point targets: Ranking first, then the targets, each a tab inside Rewards (Roxanne,
  // 30 Nov: "Rewards / Ranking | target points", then "Yes, all of them").
  'armament-fc': [['ranking', 'Ranking'], ['targets', 'Target Points']],
  'armament-plan': [['ranking', 'Ranking'], ['targets', 'Target Points']],
  'officer-stone': [['ranking', 'Ranking'], ['targets', 'Target Points']],
  'officer-charm': [['ranking', 'Ranking'], ['targets', 'Target Points']],
  bia: [['ranking', 'Ranking'], ['targets', 'Target Points']],
  'king-of-the-meadows': [['ranking', 'Ranking'], ['targets', 'Target Points']],
  'king-of-the-frost': [['ranking', 'Ranking'], ['targets', 'Target Points']],
  'lost-loot': [['targets', 'Stage Rewards']],
  'lucky-wheel': [['rates', 'Reward Rates'], ['targets', 'Progress Chests']],
  'heros-mission': [['reapers', 'Reapers Captured']],
  'vision-of-dawn': [['coins', 'Coins Collected']],
  svs: [['prep', 'Preparation'], ['battle', 'Battle'], ['ranking', 'Castle Battle Ranking'], ['commendation', 'Grants']],
  tyrant: [['exclusive', 'Tyrant'], ['commendation', 'Commendations'], ['ranking', 'Rankings'], ['tiers', 'Point Tiers']],
  mobilization: [['milestones', 'Alliance Milestones'], ['ranking', 'Ranking']],
  mercenaries: [['stages', 'Mercenary Challenge'], ['captains', 'Phaethon Captains']],
  dreamscape: [['targets', 'Chapter Rewards'], ['recall', 'Recall Road']],
  snowbusters: [['targets', 'Area Rewards']],
  'harvest-gourmet-rally': [['targets', 'Reward Tracks']],
  'trading-station': [['shop', 'Trading Station Shop'], ['rates', 'Obtain [Trade Vouchers]']]
};

const GLORY_SECTIONS: Record<string, string> = {
  champion: 'Champion Alliance Glory',
  top4: 'Top 4 Alliance Glory'
};

// Under the Win and Loss tabs, so the side is not written again (Roxanne, 27 Nov: "Legion
// members / WIN / LOSS").
const COMBATANT_SECTIONS: Record<string, string> = {
  win: 'Legion members',
  lose: 'Legion members',
  'personal-win': 'Combatants, by Personal Arsenal Points',
  'personal-lose': 'Combatants, by Personal Arsenal Points'
};

// The tabs of rewards that depend on winning or losing.
const SIDE_NAMES: Record<string, Record<string, string>> = {
  combatant: { win: 'Win', lose: 'Loss' },
  star: { win: 'Win', lose: 'Loss or draw' },
  ranking: { win: 'Win', lose: 'Loss or draw' },
  daily: { win: 'Win', lose: 'Loss or draw' }
};

export function rewardSideName(list: string, side: string): string {
  return SIDE_NAMES[list]?.[side] ?? side;
}

const DAILY_SECTIONS: Record<string, string> = {
  win: 'Winning alliance of the day',
  lose: 'Losing or drawing alliance of the day'
};

const TIER_SECTIONS: Record<string, string> = {
  streak: 'Win Streak', win: 'Victory', lose: 'Loss'
};

const SECTIONS: Record<string, string> = {
  win: 'Winning alliance', lose: 'Losing or drawing alliance', streak: 'Win Streak',
  prestige: 'Prestige',
  // Each with how many can be granted, as the game shows it.
  'tyrant-skins': 'Tyrant Exclusive Skin', 'tyrant-pack': 'Tyrant Exclusive Pack',
  'tyrant-marshal': "Marshal's Commendation, 15 to grant", 'tyrant-general': "General's Commendation, 35 to grant",
  'tyrant-warrior': "Warrior's Commendation, 130 to grant",
  'svs-general': "General's Commendation, 1 to grant", 'svs-officer': "Officer's Commendation, 5 to grant",
  'svs-soldier': "Soldier's Commendation, 30 to grant",
  // SvS's Preparation and Battle rewards, named as the game names them.
  'svs-winner': 'Winner Rewards', 'svs-runner': 'Runner-up Rewards', 'svs-bye': 'Matchmaking Bye Reward',
  'svs-prep-individual': 'Individual Total Ranking', 'svs-prep-alliance': 'Alliance Total Ranking',
  'svs-battle-personal': 'Personal Ranking', 'svs-battle-alliance': 'Alliance Ranking',
  'mobilization-personal': 'Personal Ranking', 'mobilization-alliance': 'Alliance Ranking',
  'kasia-wish': 'Wish Rewards', 'kasia-sincere': 'Sincere Wish Rewards',
  'lucky-hero-gear-chest': 'Lucky Hero Gear Chest', 'silvershell-chest': 'Silvershell Chest', 'zenithshell-chest': 'Zenithshell Chest',
  'sweetheart-chest': 'Sweetheart Chest', 'nian-victory': 'Flamehorn Nian, defeated', 'nian-attack': 'Flamehorn Nian, each attack',
  'nian-king': 'Nian King, each attack'
};

// Lists whose left words are ranks, drawn with the game's medals for 1 to 3.
export const RANKED_REWARD_LISTS = ['ranking', 'conquest', 'prep', 'battle'];

// Lists whose rows are a ladder of numbers and so are shown smallest first.
export const NUMBERED_REWARD_LISTS = ['targets', 'medals'];

// The expert who gives the extra chests of an event.
export const EXPERT_CHEST_HOSTS: Record<string, { name: string; imageFile: string }> = {
  showdown: { name: 'Baldur', imageFile: 'experts/baldur' },
  mobilization: { name: "Baldur's Acclaim", imageFile: 'experts/baldur' }
};

export function rewardListName(eventTypeId: string, list: string): string {
  const own = EVENT_REWARD_TABS[eventTypeId]?.find(tab => tab[0] === list);
  if (own) return own[1];
  return REWARD_TABS.find(tab => tab[0] === list)?.[1] ?? list;
}

// The tabs of one event, in the game's order, leaving out the lists it has none of.
export function rewardListsOf(eventTypeId: string, listsPresent: string[]): string[] {
  const order = EVENT_REWARD_TABS[eventTypeId] ?? REWARD_TABS;
  const ordered = order.map(tab => tab[0]).filter(list => listsPresent.includes(list));
  // A list the order does not mention still shows, at the end.
  return ordered.concat(listsPresent.filter(list => !ordered.includes(list)));
}

export function rewardSectionName(list: string, section: string): string {
  if (!section) return '';
  if (list === 'glory') return GLORY_SECTIONS[section] ?? section;
  if (list === 'combatant') return COMBATANT_SECTIONS[section] ?? section;
  if (list === 'daily') return DAILY_SECTIONS[section] ?? section;
  if (list === 'tier') return TIER_SECTIONS[section] ?? section;
  return SECTIONS[section] ?? section;
}

// A band written the way the game writes it: a star range reads "1–2 ★".
export function rewardBandName(band: string): string {
  if (/^\d/.test(band)) return band.replace('-', '–') + ' ★';
  // King of Icefield's stages are its days, named as days (Roxanne, 29 Nov: "Use days instead of stages").
  const roman = (numeral: string) => String(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'].indexOf(numeral) + 1);
  return band
    .replace(/^Stage (\d+)$/, 'Day $1')
    .replace(/^Stage ([IVX]+)$/, (_, numeral: string) => 'Day ' + roman(numeral))
    .replace(/^Stages ([IVX]+)–([IVX]+)$/, (_, first: string, last: string) => 'Days ' + roman(first) + '–' + roman(last));
}
