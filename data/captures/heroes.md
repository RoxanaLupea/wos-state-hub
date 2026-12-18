# Heroes

## Hero list (sent 24 Nov 2026, from the owner's account)

- The Heroes screen, sorted by Power, with Drill Camp and Recruit Hero at the bottom.
- Each hero card shows the class icon in the top left (the same shield, spear head and bow
  as the camp tabs), a mark such as S5 or S8 in the top right on some cards, "Lv. 80"
  bottom left, and five stars along the bottom.
- The stars are six-petal stars. A full star has all six petals lit blue; an empty star
  is brown. A star in progress has some petals lit, starting from the top petal and
  going counter-clockwise.
- This matches the game data from Whiteout Stats: a hero's star value runs from 0 to 30,
  six steps to a star, labelled for example "4-Star (Tier 3)" for four full stars and
  three petals of the fifth.

## Hero cards (sent 24 Nov 2026, four Heroes screenshots, from the owner's account)

- 50 heroes: legendary on orange cards, epic on purple, rare on blue.
- Each card is cut out and cleaned by tools/mockups/player-page-v2/clean_hero_cards.py:
  the level, the stars, the S mark and the red dot are taken off (the S mark and the red
  dot belong to the owner's account), and the art fades into the card's own colour at the
  bottom where the site writes the stars. The class badge stays.
- 37 cards are saved in public/images/heroes/cards/ under the hero's name, matched
  against the portraits already in public/images/heroes/.
- 13 cards (9 epic, 4 rare) have no portrait to match and are not saved yet; their names
  are still to come from the owner.

## Valeria (her screenshots, 29 Nov 2026; screenshots branch heroes/2026-11-29-valeria-*)

High Marshal, an expert (her page: Acquaintance 3, Lv. 30, Troops' Lethality and Health +7.40%, 2,432,000 power).
Max Affinity Stats: Talent (Lv. 11) all troops' Attack and Defense +30% in State of Power Battle Phase; Expedition
Troops' Lethality +20.00% and Health +20.00%; skills Lv. 10, 10, 20, 20.

Skills:
- Well Prepared: State of Power Preparation Phase Point gains +2% per level, and bonus tiers for daily (+1 at Lv. 1 to
  5, +2 at Lv. 6 to 9, +3 at Lv. 10). Lv. 1 to 10: 2% to 20%; power 30,000 per level (300,000 at Lv. 10).
- Radiant Honor: Sunfire Tokens earned when claiming Medal Rewards +5 per level (5 to 50), and extra items in the State
  of Power Shop (1 at Lv. 1 to 5, 2 at Lv. 6 to 9, 3 at Lv. 10); power 30,000 per level. The chest with cards in the
  shop (Limit 3, 18 coins) is the extra item her account sees (Roxanne, 29 Nov: "we'll keep that for valeria's").
  The shop's coin is the Sunfire Token, by this skill's text (my reading).
- Battle Concerto: all troops' Lethality and Health in State of Power Battle Phase +1.5% per level (1.5% to 30% at
  Lv. 20); power 156,000 per level (3,120,000 at Lv. 20).
- Crushing Force: Rally Capacity in State of Power Battle Phase +7,500 per level (7,500 to 150,000 at Lv. 20); power
  156,000 per level.

## Hero skills from the WOS Wiki (read 18 Dec 2026, a guide)

- data/captures/hero-skills-wiki.json: all 68 heroes on the wiki, every exploration and expedition skill in the wiki's
  order with levels 1-5, and each widget ("Exclusive gear") with its two skills. Wording copied exactly, typos included.
- The Fitz hero-skills registry (WOS Nerds' simulator, last updated July 2025, Gen 1-5 only) has a different first or
  third skill for several Gen 1-3 heroes; the wiki matches later WOS Nerds findings, so the game probably reworked them.
