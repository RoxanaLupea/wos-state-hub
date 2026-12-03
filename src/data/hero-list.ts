// Every hero, for the SvS plan's leads and joiners (Roxanne, 3 Dec). Pictures: public/images/heroes.
// Generations and classes: Gen 8-12 as the game's hero numbers have them (HERO_CARDS in player-profile.ts),
// the others from guides (3 Dec: buffhub, axeetech, bluestacks tier lists), each generation infantry,
// lancer, marksman. Gen 15-17 classes are not known (null) except Estrella's; generation 0 is the epic
// and rare heroes, used as joiners. Her words (3 Dec): "keep the generation in mind, show the heroes as
// infantry then lancer then marksman starting with the last gen and going down".
export type HeroTroop = 'infantry' | 'lancer' | 'marksmen';
export interface Hero { id: string; name: string; generation: number; troop: HeroTroop | null; hasPicture: boolean }

export const HEROES: Hero[] = [
  { id: 'jeronimo', name: 'Jeronimo', generation: 1, troop: 'infantry', hasPicture: true },
  { id: 'natalia', name: 'Natalia', generation: 1, troop: 'infantry', hasPicture: true },
  { id: 'molly', name: 'Molly', generation: 1, troop: 'lancer', hasPicture: true },
  { id: 'zinman', name: 'Zinman', generation: 1, troop: 'marksmen', hasPicture: true },
  { id: 'flint', name: 'Flint', generation: 2, troop: 'infantry', hasPicture: true },
  { id: 'philly', name: 'Philly', generation: 2, troop: 'lancer', hasPicture: true },
  { id: 'alonso', name: 'Alonso', generation: 2, troop: 'marksmen', hasPicture: true },
  { id: 'logan', name: 'Logan', generation: 3, troop: 'infantry', hasPicture: true },
  { id: 'mia', name: 'Mia', generation: 3, troop: 'lancer', hasPicture: true },
  { id: 'greg', name: 'Greg', generation: 3, troop: 'marksmen', hasPicture: true },
  { id: 'ahmose', name: 'Ahmose', generation: 4, troop: 'infantry', hasPicture: true },
  { id: 'reina', name: 'Reina', generation: 4, troop: 'lancer', hasPicture: true },
  { id: 'lynn', name: 'Lynn', generation: 4, troop: 'marksmen', hasPicture: true },
  { id: 'hector', name: 'Hector', generation: 5, troop: 'infantry', hasPicture: true },
  { id: 'norah', name: 'Norah', generation: 5, troop: 'lancer', hasPicture: true },
  { id: 'gwen', name: 'Gwen', generation: 5, troop: 'marksmen', hasPicture: true },
  { id: 'wuming', name: 'Wu Ming', generation: 6, troop: 'infantry', hasPicture: true },
  { id: 'renee', name: 'Renee', generation: 6, troop: 'lancer', hasPicture: true },
  { id: 'wayne', name: 'Wayne', generation: 6, troop: 'marksmen', hasPicture: true },
  { id: 'edith', name: 'Edith', generation: 7, troop: 'infantry', hasPicture: true },
  { id: 'gordon', name: 'Gordon', generation: 7, troop: 'lancer', hasPicture: true },
  { id: 'bradley', name: 'Bradley', generation: 7, troop: 'marksmen', hasPicture: true },
  { id: 'gatot', name: 'Gatot', generation: 8, troop: 'infantry', hasPicture: true },
  { id: 'sonya', name: 'Sonya', generation: 8, troop: 'lancer', hasPicture: true },
  { id: 'hendrik', name: 'Hendrik', generation: 8, troop: 'marksmen', hasPicture: true },
  { id: 'magnus', name: 'Magnus', generation: 9, troop: 'infantry', hasPicture: true },
  { id: 'fred', name: 'Fred', generation: 9, troop: 'lancer', hasPicture: true },
  { id: 'xura', name: 'Xura', generation: 9, troop: 'marksmen', hasPicture: true },
  { id: 'gregory', name: 'Gregory', generation: 10, troop: 'infantry', hasPicture: true },
  { id: 'freya', name: 'Freya', generation: 10, troop: 'lancer', hasPicture: true },
  { id: 'blanchette', name: 'Blanchette', generation: 10, troop: 'marksmen', hasPicture: true },
  { id: 'eleonora', name: 'Eleonora', generation: 11, troop: 'infantry', hasPicture: true },
  { id: 'lloyd', name: 'Lloyd', generation: 11, troop: 'lancer', hasPicture: true },
  { id: 'rufus', name: 'Rufus', generation: 11, troop: 'marksmen', hasPicture: true },
  { id: 'hervor', name: 'Hervor', generation: 12, troop: 'infantry', hasPicture: true },
  { id: 'karol', name: 'Karol', generation: 12, troop: 'lancer', hasPicture: true },
  { id: 'ligeia', name: 'Ligeia', generation: 12, troop: 'marksmen', hasPicture: true },
  { id: 'gisela', name: 'Gisela', generation: 13, troop: 'infantry', hasPicture: true },
  { id: 'flora', name: 'Flora', generation: 13, troop: 'lancer', hasPicture: true },
  { id: 'vulcanus', name: 'Vulcanus', generation: 13, troop: 'marksmen', hasPicture: true },
  { id: 'elif', name: 'Elif', generation: 14, troop: 'infantry', hasPicture: true },
  { id: 'dominic', name: 'Dominic', generation: 14, troop: 'lancer', hasPicture: true },
  { id: 'cara', name: 'Cara', generation: 14, troop: 'marksmen', hasPicture: true },
  { id: 'estrella', name: 'Estrella', generation: 15, troop: 'lancer', hasPicture: true },
  { id: 'hank', name: 'Hank', generation: 15, troop: null, hasPicture: true },
  { id: 'viveca', name: 'Viveca', generation: 15, troop: null, hasPicture: true },
  { id: 'seigel', name: 'Seigel', generation: 16, troop: null, hasPicture: true },
  { id: 'ursar', name: 'Ursar', generation: 16, troop: null, hasPicture: true },
  { id: 'aisling', name: 'Aisling', generation: 16, troop: null, hasPicture: true },
  { id: 'aiden', name: 'Aiden', generation: 17, troop: null, hasPicture: true },
  { id: 'bertha', name: 'Bertha', generation: 17, troop: null, hasPicture: true },
  { id: 'eleanor', name: 'Eleanor', generation: 17, troop: null, hasPicture: true },
  { id: 'sergey', name: 'Sergey', generation: 0, troop: null, hasPicture: false },
  { id: 'jessie', name: 'Jessie', generation: 0, troop: null, hasPicture: false },
  { id: 'patrick', name: 'Patrick', generation: 0, troop: null, hasPicture: false },
  { id: 'seo-yoon', name: 'Seo-yoon', generation: 0, troop: null, hasPicture: false },
  { id: 'bahiti', name: 'Bahiti', generation: 0, troop: null, hasPicture: false },
  { id: 'gina', name: 'Gina', generation: 0, troop: null, hasPicture: false },
  { id: 'lumak-bokan', name: 'Lumak Bokan', generation: 0, troop: null, hasPicture: false },
  { id: 'jasser', name: 'Jasser', generation: 0, troop: null, hasPicture: false },
  { id: 'ling-xue', name: 'Ling Xue', generation: 0, troop: null, hasPicture: false },
  { id: 'cloris', name: 'Cloris', generation: 0, troop: null, hasPicture: false },
  { id: 'eugene', name: 'Eugene', generation: 0, troop: null, hasPicture: false },
  { id: 'smith', name: 'Smith', generation: 0, troop: null, hasPicture: false },
  { id: 'charlie', name: 'Charlie', generation: 0, troop: null, hasPicture: false }
];

export function heroById(id: string): Hero | undefined {
  return HEROES.find(one => one.id === id);
}

const TROOP_ORDER: HeroTroop[] = ['infantry', 'lancer', 'marksmen'];

// The rally leads' heroes a state of this generation has: the newest generation first, each
// infantry, lancer, marksman.
export function leadHeroes(generation: number): Hero[] {
  return HEROES.filter(hero => hero.generation >= 1 && hero.generation <= generation && hero.troop)
    .sort((left, right) => right.generation - left.generation ||
      TROOP_ORDER.indexOf(left.troop as HeroTroop) - TROOP_ORDER.indexOf(right.troop as HeroTroop));
}

// The joiners' heroes found by a typed name, among those the state has (its generations and the epics).
export function joinerHeroes(generation: number, typed: string): Hero[] {
  const text = typed.trim().toLowerCase();
  return HEROES.filter(hero => hero.generation <= generation && (!text || hero.name.toLowerCase().includes(text)))
    .sort((left, right) => Number(!left.name.toLowerCase().startsWith(text)) - Number(!right.name.toLowerCase().startsWith(text)) ||
      right.generation - left.generation);
}
