# WoSTools: packs, pack values and event windows

Read 30 Nov 2026 from wostools.net through the database (admin_tools.http): /api/shop-packs?status=approved (848 packs:
112 official, 736 sent in by players), the item price table in its Pack Purchase Calculator page (245 items, "baselineUsd"
each) and /api/event-schedule. This is another site's data, not Roxanne's confirmation; her screenshots win wherever they
differ (Roxanne, 30 Nov: "Game is always right").

## How WoSTools works
- Each pack lists its contents; its value is the sum of each item's quantity times WoSTools' baseline dollar value for
  that item, and the ratio is that value over the price. Some packs change with the hero generation (genMin/genMax).
- "seen=DAY" gives the packs WoSTools saw in game that day, one check a day, in a state of theirs (not 1458). Days with
  no check: 4–7 Nov, 11–14 Nov, 21 Nov, and nothing before 23 Oct. Some packs it marks as seen every day even where her
  game showed an end (Exclusive Gear Enhancement Special: every day 23 Oct–29 Nov, in her game 23–29 Nov in its own tab).
- /api/event-schedule gives, for the current day only, every event run with its exact UTC start and end and the game's
  activity id; past days cannot be read, so keeping a history means reading it every day.

## Timed packs: days WoSTools saw them (23 Oct–29 Nov 2026)
Always-on packs (seen on every checked day) are left out.
- Artisan's Trove – Charms: 28–29 Oct, 18–19 Nov, 25 Nov (Sublime also 26 Nov). Wed–Thu.
- Artisan's Trove – Chief Gear: 23 (Sublime only), 24–25 Oct; 30 Oct–1 Nov; 8 Nov; 15 Nov; 20, 22 Nov; 27–29 Nov.
  Fri–Sun, which matches her 29 Nov screenshot (on Sunday, ends 30 Nov 00:00).
- Dawn Market (Gleam of Hope, Protection of Sol, Songs of Sunrise, Blessing of Daylight, Prayers of Dawn): 30 Oct–1 Nov,
  15 Nov, 27–29 Nov. Fri–Sun every 2 weeks.
- Combat Medic Pack: 25 Oct, 1 Nov, 8–9 Nov, 15 Nov, 22 Nov, 29 Nov. Not on 27 or 28 Nov, so a Sunday pack there
  (her 29 Nov 04:03 screenshot: 19:56 left).
- Conqueror Pack: 23–24 Oct, 29–31 Oct, 19–20 Nov, 26–28 Nov (her screenshots: 26–28 Nov).
- Custom Artistry Chest: 29 Nov. Custom Pet Chest: 28–29 Nov (entered by players only then).
- Mobilization Booster Pack: 26–27 Oct, 23–24 Nov. Victorious Mobilization Pack: 30–31 Oct, 27–28 Nov. Full Mobilization
  Pack: 28–29 Oct, 25–26 Nov.
- Mark of Valor Packs (Hall of Heroes): Sun–Tue each week seen (25–27 Oct, 1–3 Nov, 8–10, 15–17, 22–24, 29 Nov).
- Myriad Bazaar I–IX: 16–17 Nov.
- Hall of Chiefs Pack: 23–25 Oct, 8 Nov, 20, 22 Nov. Special Offers – Chief Gear: 24–25 Oct, 22 Nov.
- Fire Crystal Building Pack: 23–24 Oct, 2–3 Nov, 16–17 Nov, 19–20 Nov. Tech Storm Pack, Dream Traveler Pack, Glacial
  Traveller: 23 Oct (Glacial also 24 Oct), 19–20 Nov.
- Expert Treasure (Affinity, Books + Speeds, Frontier Treks, Sigils + Books, packs 1–5): 3 Nov, 17–18 Nov.
- Lucky Chip Packs: 3 Nov, 17–19 Nov. Scaled Crystal Packs: 23–25 Oct. Treasure Search Packs: 23 Oct. Wonder Adventure
  Packs and Resplendent Treasure Pack I: 15 Nov. Craftsman's Treasure: 8 Nov.
- Chief Stamina Pack: 24–26 Oct, 3 Nov, 17–18 Nov, 28–29 Nov.
- Refined Fire Crystal Pack: 25–28 Nov. Tundra Arms Pack: 8–22 Nov. Tundra Hero Pack: 9–22 Nov.
- Vault of Enigma Day 1–5 packs: 2–3 Nov, 8 Nov. Shining City Packs: 18–22 Nov. Vivid Jam Packs 1–3: 18–20 Nov.
  Crystal Reactivation Ember packs: 20 Nov. Fishing Pro Set: 27–30 Oct, 24–27 Nov.
- Event packs: Pumpkin Rhapsody Decoration Pack 29 Oct–2 Nov; Wishful Packs 1–5 25–29 Nov; Fertile Blessing Pack 2 25–29
  Nov; Hope's Villa Decoration Pack 26–29 Nov; Fiesta Sale 28–29 Nov; Blanchette's Precision, Freya's Keenness, Gregory's
  Fortitude 23–29 Nov.

## Official packs: contents and value (WoSTools baseline values)
| Pack | Price | Gen | Value | Value / price | Contents |
|---|---|---|---|---|---|
| Accessory Construction Contract | $5 | 1- | $5.00 | 100% | 2,500 Gem, 2 General Accessory Construction Contract, 10 5m General Speedup, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Advanced Crystal Sale | $100 | 1- | $91.52 | 92% | 50,000 Gem, 20 Fire Crystal Chest, 1,500 Fire Crystal, 1,000 Food 100k, 1,000 Wood 100k, 200 Coal 100k, 50 Iron 100k |
| Arcane Reverie | $10 | all | $15.17 | 152% | 5,000 Gem, 90 Fire Crystal, 12 Lucky Hero Gear Chest, 5 Dream Fishbit, 500 Dreambell, 15 Essence Stones, 15 Mythic Exploration Manual, 4 Mythic Expedition Skill Manual, 3 3h General Speedup, 1 10,000 Hero XP, 7 Gold Key, 24 100 Enhancement XP Component, 36 1h General Speedup |
| Artisan's Trove – Charms (Classic) | $5 | all | $4.99 | 100% | 48 Charm Guide, 48 Charm Design, 130 Food 10k, 130 Wood 10k, 24 Coal 10k, 6 Iron 10k |
| Artisan's Trove – Charms (Exquisite) | $5 | all | $4.94 | 99% | 65 Charm Guide, 30 Charm Design, 130 Food 10k, 130 Wood 10k, 24 Coal 10k, 6 Iron 10k |
| Artisan's Trove – Charms (Sublime) | $5 | all | $4.94 | 99% | 30 Charm Guide, 65 Charm Design, 130 Food 10k, 130 Wood 10k, 24 Coal 10k, 6 Iron 10k |
| Artisan's Trove – Chief Gear (Classic) | $5 | all | $5.13 | 103% | 60 Design Plan, 18 Chief Gear Materials Chest, 130 Food 10k, 130 Wood 10k, 24 Coal 10k, 6 Iron 10k |
| Artisan's Trove – Chief Gear (Exquisite) | $5 | all | $5.02 | 100% | 29 Design Plan, 29 Chief Gear Materials Chest, 130 Food 10k, 130 Wood 10k, 24 Coal 10k, 6 Iron 10k |
| Artisan's Trove – Chief Gear (Sublime) | $5 | all | $5.00 | 100% | 262 Polishing Solution, 26,000 Hardened Alloy, 130 Food 10k, 130 Wood 10k, 24 Coal 10k, 6 Iron 10k |
| Charm Craftsman Pack | $5 | 1- | $1.70 | 34% | 2,500 Gem, 6 Charm Design, 18 Charm Guide |
| Charm Craftsman Value Pack | $5 | 1- | $5.00 | 100% | 2,500 Gem, 2 Charm Secrets, 7 Charm Guide, 7 Charm Design, 130 Food 10k, 130 Wood 10k, 24 Coal 10k, 6 Iron 10k |
| Charm Design Pack | $5 | 1- | $0.97 | 19% | 2,500 Gem, 10 Charm Design, 130 Food 10k, 130 Wood 10k, 24 Coal 10k, 6 Iron 10k |
| Charm Master Pack | $5 | all | $5.96 | 119% | 2,500 Gem, 40 Charm Design, 35 Charm Guide, 10 Random Chief Charm Material Chest, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Chief Gear Enhancement | $5 | 1- | $1.58 | 32% | 2,500 Gem, 20 Design Plan, 9 Polishing Solution, 900 Hardened Alloy |
| Chief Gear Tool Pack | $5 | 1- | $0.74 | 15% | 2,500 Gem, 15 Polishing Solution, 1,500 Hardened Alloy, 130 Food 10k, 130 Wood 10k, 24 Coal 10k, 6 Iron 10k |
| City Construction Pack | $5 | 1- | $1.04 | 21% | 2,500 Gem, 3 1h General Speedup, 36 5m General Speedup, 2 1h Construction Speedup, 24 5m Construction Speedup, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| City Lifeline Pack | $5 | 1- | $0.45 | 9% | 2,500 Gem, 2,050 Food 10k, 2,050 Wood 10k, 410 Coal 10k, 102 Iron 10k |
| Classic Dreams | $5 | all | $7.54 | 151% | 2,000 Gem, 60 Fire Crystal, 5 Dream Fishbit, 250 Dreambell, 6 Essence Stones, 7 Mythic General Hero Shard, 2 Mythic Expedition Skill Manual, 6 1h General Speedup |
| Combat Medic Pack | $5 | 1- | $3.70 | 74% | 2,500 Gem, 40 1h Healing Speedup, 120 5m Healing Speedup, 2,500 VIP Points x 1, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Craftsman's Treasure (Craft) | $5 | all | $6.26 | 125% | 2,500 Gem, 30 Essence Stones, 40 Fire Crystal, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Craftsman's Treasure (Might) | $5 | all | $5.31 | 106% | 2,500 Gem, 17 Random Chief Charm Material Chest, 17 Chief Gear Materials Chest, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Craftsman's Treasure (Valor) | $5 | all | $8.70 | 174% | 2,500 Gem, 30 Lucky Hero Gear Chest, 60 100 Enhancement XP Component, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Dream Traveler Pack | $5 | all | $4.70 | 94% | 50 Dream Fishbit, 200 Dreambell, 2,500 Gem, 3 Mythic General Hero Shard, 36 Fire Crystal, 15 1h General Speedup, 2,000 Lv1 Custom Resource Chest, 2,500 VIP Points x 1 |
| Exclusive Gear Enhancement Special | $5 | 1- | $5.00 | 100% | 2,500 Gem, 5 Custom Hero Widget, 130 Food 10k, 130 Wood 10k, 24 Coal 10k, 6 Iron 10k |
| Expert Gift Set | $5 | 1- | $5.01 | 100% | 2,500 Gem, 8 Sail of Conquest (Affinity Gift), 8 Fiery Heart (Affinity Gift), 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Expert Mark Pack | $5 | 1- | $5.01 | 100% | 2,500 Gem, 8 Common Expert Sigil, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Expert Skill Pack | $5 | 1- | $3.51 | 70% | 2,500 Gem, 500 Book of Knowledge, 8 1h Learning Speedup, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Expert Treasure – Affinity | $5 | all | $7.29 | 146% | 2,500 Gem, 12 Sail of Conquest (Affinity Gift), 12 Fiery Heart (Affinity Gift), 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Expert Treasure – Books + Speeds | $5 | all | $5.18 | 104% | 2,500 Gem, 800 Book of Knowledge, 10 1h Learning Speedup, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Expert Treasure – Frontier Treks | $5 | all | $5.00 | 100% | 2,500 Gem, 25 Frontier Supply, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Expert Treasure – Sigils + Books | $5 | all | $6.67 | 133% | 2,500 Gem, 10 Common Expert Sigil, 100 Book of Knowledge, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| FDT – Healing Pack | $5 | all | $4.90 | 98% | 2,500 Gem, 10 March Accelerator II, 40 1h Healing Speedup, 120 5m Healing Speedup, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Fast Development Pack | $5 | 1- | $4.89 | 98% | 2,500 Gem, 10 Gold Key, 10 1h General Speedup, 240 5m General Speedup, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Fire Crystal Building Pack | $5 | 1- | $5.33 | 107% | 2,500 Gem, 60 Fire Crystal, 35 1h General Speedup, 1,000 Food 10k, 1,000 Wood 10k, 200 Coal 10k, 50 Iron 10k |
| Fire Crystal Pack | $5 | 1- | $1.63 | 33% | 2,500 Gem, 15 Fire Crystal, 4 1h General Speedup, 48 5m General Speedup, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Fire Crystal Shard Pack | $5 | 1- | $2.48 | 50% | 2,500 Gem, 30 Fire Crystal Shard, 10,000 Steel, 4 1h Research Speedup, 48 5m Research Speedup, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Fire Crystal Shard Weekly Card | $5 | 5-9 | $12.58 | 252% | 700 Gem, 208 Fire Crystal Shard, 105,000 Steel, 350 Lv2 Custom Resource Chest |
| Fire Crystal Weekly Card | $5 | 5-9 | $7.25 | 145% | 700 Gem, 62 Fire Crystal, 7 Fire Crystal Chest, 1,120 Lv2 Custom Resource Chest |
| Fishing Pro Set | $5 | 1- | $2.48 | 50% | 9 Essence Stones, 2 Treasure Chart, 2 Horn of Poseidon, 4 Icefisher Voucher, 2,500 Fishing Token, 2 Ocean Scanner, 2 Lantern, 2 Reel Stabilizer, 22 1h General Speedup, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Frontier Supply Pack | $5 | 1- | $3.18 | 64% | 2,500 Gem, 15 Frontier Supply, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Frostdragon Battlefield Rally Speedup | $5 | 1- | $8.79 | 176% | 2,500 Gem, 6 Frostdragon Battlefield Rally Speedup II, 6 March Accelerator II, 1 Advanced Teleporter, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Gear Empowerment Pack | $5 | 1- | $5.01 | 100% | 2,500 Gem, 1 Mithril, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Gear Weekly Card (Hero Gear) | $5 | 7- | $12.59 | 252% | 700 Gem, 84 100 Enhancement XP Component, 42 Lucky Hero Gear Chest, 7 Essence Stones |
| Glacial Traveller | $5 | 1- | $4.90 | 98% | 2,500 Gem, 1 Advanced Teleporter, 6 March Accelerator II, 10 1h Training Speedup, 10 1h Healing Speedup, 2 Troops Attack Up I (2h), 3 Deployment Recall, 2 Random Teleporter, 120 5m Training Speedup, 120 5m Healing Speedup |
| Gleam of Hope (Chief) | $5 | all | $5.64 | 113% | 2,500 Gem, 50 Design Plan, 130 Polishing Solution, 13,000 Hardened Alloy, 2,500 VIP Points x 1, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Gleam of Hope (Essence) | $5 | all | $5.07 | 101% | 2,500 Gem, 33 Essence Stones, 2,500 VIP Points x 1, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Gleam of Hope (Fire Crystal) | $5 | all | $5.26 | 105% | 2,500 Gem, 52 Fire Crystal, 20 1h General Speedup, 180 5m General Speedup, 2,500 VIP Points x 1, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Gleam of Hope (Hero Gear) | $5 | all | $5.45 | 109% | 2,500 Gem, 15 Lucky Hero Gear Chest, 38 100 Enhancement XP Component, 2,500 VIP Points x 1, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Hall of Chiefs Pack | $5 | 1- | $3.47 | 69% | 2,500 Gem, 40 1h General Speedup, 135 5m General Speedup, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Hero Gear | $5 | all | $8.17 | 163% | 8 Mythic General Hero Shard, 25 Lucky Hero Gear Chest, 5 Essence Stones, 10 1h General Speedup, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Hero Gear Empowerment | $50 | 1- | $77.28 | 155% | 25,000 Gem, 10 Mithril, 3 Custom Mythic Hero Gear Chest, 35 100 Enhancement XP Component, 500 Food 100k, 500 Wood 100k, 100 Coal 100k, 25 Iron 100k |
| Hero Gear Mastery | $5 | 1- | $5.60 | 112% | 2,500 Gem, 15 Lucky Hero Gear Chest, 22 Essence Stones, 2,500 VIP Points x 1, 130 Food 10k, 130 Wood 10k, 24 Coal 10k, 6 Iron 10k |
| Hero Gear Pack | $5 | 1- | $1.69 | 34% | 2,500 Gem, 10 100 Enhancement XP Component, 4 Lucky Hero Gear Chest, 130 Food 10k, 130 Wood 10k, 24 Coal 10k, 6 Iron 10k |
| Hero Gear Special | $5 | all | $11.49 | 230% | 2,500 Gem, 30 100 Enhancement XP Component, 1 Custom Mythic Hero Gear Chest, 5 Lucky Hero Gear Chest, 250 Food 10k, 250 Wood 10k, 50 Coal 10k, 13 Iron 10k |
| Hero XP Pack | $5 | 1- | $0.48 | 10% | 2,500 Gem, 30 10,000 Hero XP, 130 Food 10k, 130 Wood 10k, 24 Coal 10k, 6 Iron 10k |
| Legend Transcend Pack | $5 | 1- | $7.49 | 150% | 15 Mythic General Hero Shard, 10 Fire Crystal, 2 1h General Speedup, 12 5m General Speedup |
| Light of Wisdom Pack | $5 | all | $32.13 | 643% | 2,500 Gem, 12 Expert Sigil, 6 Sail of Conquest (Affinity Gift), 700 Book of Knowledge, 16 1h General Speedup, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Lunar Amber Pack | $5 | 1- | $2.87 | 57% | 2,500 Gem, 5 Lunar Amber, 130 Food 10k, 130 Wood 10k, 24 Coal 10k, 6 Iron 10k |
| Mastery Forging | $5 | 1- | $1.76 | 35% | 2,500 Gem, 10 Essence Stones, 130 Food 10k, 130 Wood 10k, 24 Coal 10k, 6 Iron 10k |
| Mobilization Booster Pack | $2 | all | $2.84 | 142% | 4 Custom Mission Voucher, 1,000 Gem, 3 Mythic General Hero Shard, 25 Fire Crystal, 10 Lv3 Custom Resource Chest, 1,000 VIP Points x 1 |
| Molly's Blessing | $5 | 1- | $5.14 | 103% | 2,500 Gem, 10 Molly Shard, 5 Mythic Exploration Manual, 5 Mythic Expedition Skill Manual, 5 5,000 Hero XP |
| Myriad Bazaar I (Chief Gear) | $1 | all | $1.77 | 177% | 500 Gem, 10 Design Plan, 3 Chief Gear Materials Chest, 40 Polishing Solution, 4,000 Hardened Alloy, 500 VIP Points x 1 |
| Myriad Bazaar I (Fire Crystal + Hero Gear) | $1 | all | $2.62 | 262% | 500 Gem, 14 Fire Crystal, 6 1h General Speedup, 3 Essence Stones, 7 Lucky Hero Gear Chest, 2 100 Enhancement XP Component, 500 VIP Points x 1 |
| Myriad Bazaar II (Chief Gear) | $3 | all | $4.93 | 164% | 1,500 Gem, 30 Design Plan, 9 Chief Gear Materials Chest, 100 Polishing Solution, 10,000 Hardened Alloy, 1,500 VIP Points x 1 |
| Myriad Bazaar II (Fire Crystal + Hero Gear) | $3 | all | $7.32 | 244% | 1,500 Gem, 42 Fire Crystal, 17 1h General Speedup, 6 Essence Stones, 21 Lucky Hero Gear Chest, 5 100 Enhancement XP Component, 1,500 VIP Points x 1 |
| Myriad Bazaar III (Chief Gear) | $5 | all | $7.62 | 152% | 2,500 Gem, 40 Design Plan, 12 Chief Gear Materials Chest, 180 Polishing Solution, 18,000 Hardened Alloy, 2,500 VIP Points x 1 |
| Myriad Bazaar III (Fire Crystal + Hero Gear) | $5 | all | $11.51 | 230% | 2,500 Gem, 70 Fire Crystal, 28 1h General Speedup, 10 Essence Stones, 30 Lucky Hero Gear Chest, 8 100 Enhancement XP Component, 2,500 VIP Points x 1 |
| Myriad Bazaar IV (Chief Gear) | $10 | all | $15.47 | 155% | 5,000 Gem, 80 Design Plan, 24 Chief Gear Materials Chest, 80 Polishing Solution, 8,000 Hardened Alloy, 55 Charm Design, 55 Charm Guide, 4,000 VIP Points x 1 |
| Myriad Bazaar IV (Fire Crystal + Hero Gear) | $10 | all | $22.37 | 224% | 5,000 Gem, 140 Fire Crystal, 52 1h General Speedup, 20 Essence Stones, 60 Lucky Hero Gear Chest, 12 100 Enhancement XP Component, 4,000 VIP Points x 1 |
| Myriad Bazaar IX (Chief Gear) | $100 | all | $104.15 | 104% | 50,000 Gem, 40 Mythic General Decoration Component, 600 Fire Crystal, 300 Polishing Solution, 30,000 Hardened Alloy, 200 Charm Design, 200 Charm Guide, 20,000 VIP Points x 1 |
| Myriad Bazaar IX (Fire Crystal + Hero Gear) | $100 | all | $126.94 | 127% | 50,000 Gem, 40 Mythic General Decoration Component, 900 Fire Crystal, 80 1h General Speedup, 200 Lucky Hero Gear Chest, 60 100 Enhancement XP Component, 20,000 VIP Points x 1 |
| Myriad Bazaar V (Chief Gear) | $20 | all | $26.44 | 132% | 10,000 Gem, 160 Design Plan, 48 Chief Gear Materials Chest, 100 Polishing Solution, 10,000 Hardened Alloy, 80 Charm Design, 80 Charm Guide, 6,000 VIP Points x 1 |
| Myriad Bazaar V (Fire Crystal + Hero Gear) | $20 | all | $38.74 | 194% | 10,000 Gem, 280 Fire Crystal, 100 1h General Speedup, 30 Essence Stones, 90 Lucky Hero Gear Chest, 20 100 Enhancement XP Component, 6,000 VIP Points x 1 |
| Myriad Bazaar VI (Chief Gear) | $50 | all | $58.53 | 117% | 25,000 Gem, 400 Design Plan, 120 Chief Gear Materials Chest, 200 Polishing Solution, 20,000 Hardened Alloy, 140 Charm Design, 140 Charm Guide, 12,000 VIP Points x 1 |
| Myriad Bazaar VI (Fire Crystal + Hero Gear) | $50 | all | $87.32 | 175% | 25,000 Gem, 700 Fire Crystal, 240 1h General Speedup, 60 Essence Stones, 180 Lucky Hero Gear Chest, 40 100 Enhancement XP Component, 12,000 VIP Points x 1 |
| Myriad Bazaar VII (Chief Gear) | $100 | all | $114.67 | 115% | 50,000 Gem, 800 Design Plan, 240 Chief Gear Materials Chest, 300 Polishing Solution, 30,000 Hardened Alloy, 280 Charm Design, 280 Charm Guide, 20,000 VIP Points x 1 |
| Myriad Bazaar VII (Fire Crystal + Hero Gear) | $100 | all | $168.92 | 169% | 50,000 Gem, 1,400 Fire Crystal, 460 1h General Speedup, 100 Essence Stones, 360 Lucky Hero Gear Chest, 60 100 Enhancement XP Component, 20,000 VIP Points x 1 |
| Myriad Bazaar VIII (Chief Gear) | $100 | all | $109.05 | 109% | 50,000 Gem, 60 Mythic General Decoration Component, 300 Fire Crystal, 300 Polishing Solution, 30,000 Hardened Alloy, 200 Charm Design, 200 Charm Guide, 20,000 VIP Points x 1 |
| Myriad Bazaar VIII (Fire Crystal + Hero Gear) | $100 | all | $124.79 | 125% | 50,000 Gem, 60 Mythic General Decoration Component, 450 Fire Crystal, 80 1h General Speedup, 200 Lucky Hero Gear Chest, 60 100 Enhancement XP Component, 20,000 VIP Points x 1 |
| Mystery Badge Pack | $5 | 1- | $5.00 | 100% | 2,500 Gem, 2,500 Mystery Badge, 130 Food 10k, 130 Wood 10k, 24 Coal 10k, 6 Iron 10k |
| Pet Energy Pack | $5 | 1- | $1.76 | 35% | 2,500 Gem, 10 Energizing Potion, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Pet Food Pack | $5 | 1- | $2.37 | 47% | 2,500 Gem, 6,000 Pet Food x 1, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Pet Serum Pack | $5 | 1- | $1.76 | 35% | 2,500 Gem, 5 Strengthening Serum, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Pet Weekly Card | $5 | 5- | $14.21 | 284% | 2 Advanced Wild Mark, 28,000 Pet Food x 1, 14 Pet Choice Chest |
| Refined Fire Crystal Pack | $5 | 1- | $2.83 | 57% | 2,500 Gem, 1 Refined Fire Crystal, 10 Fire Crystal Shard, 4 1h General Speedup, 8,000 Steel, 48 5m General Speedup, 2,500 VIP Points x 1, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Resplendent Treasure Pack I | $1 | all | $2.30 | 230% | 500 Gem, 15 Fire Crystal, 2 Mythic General Hero Shard, 5 1h General Speedup, 5 1h Training Speedup, 200 Food 10k, 200 Wood 10k, 40 Coal 10k, 10 Iron 10k |
| Skill Manual Pack | $5 | 1- | $1.23 | 25% | 2,500 Gem, 30 Mythic Exploration Manual, 30 Mythic Expedition Skill Manual, 130 Food 10k, 130 Wood 10k, 24 Coal 10k, 6 Iron 10k |
| Snow Warrior Pack | $5 | all | $7.03 | 140% | 8 Fuel Supply Chest, 2 Rocket V2, 5 Snowbuster Toolkit Chest, 2,500 Gem, 5 Mythic General Hero Shard, 60 Fire Crystal, 25 1h General Speedup, 2,000 Lv1 Custom Resource Chest |
| Special Offers – Chief Gear | $5 | all | $6.71 | 134% | 2,500 Gem, 60 Design Plan, 10 1h General Speedup, 130 Polishing Solution, 13,000 Hardened Alloy, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k, 2,500 VIP Points x 1 |
| Speedup Weekly Card | $5 | 3- | $5.94 | 119% | 3,200 Gem, 56 1h General Speedup, 336 5m General Speedup, 420 1m General Speedup |
| Steel Pack | $5 | 1- | $2.34 | 47% | 2,500 Gem, 40,000 Steel, 130 Food 10k, 130 Wood 10k, 24 Coal 10k, 6 Iron 10k |
| Surprise Exclusive Discount I | $50 | 1- | $44.33 | 89% | 25,000 Gem, 50 Mythic General Hero Shard, 50 Mythic Expedition Skill Manual, 50 Mythic Exploration Manual, 25 Essence Stones, 50 100 Enhancement XP Component, 150 1h General Speedup, 4,000 Lv2 Custom Resource Chest |
| Surprise Exclusive Discount II | $100 | 1- | $96.11 | 96% | 50,000 Gem, 100 Mythic General Hero Shard, 70 Design Plan, 350 Polishing Solution, 35,000 Hardened Alloy, 50 Essence Stones, 100 100 Enhancement XP Component, 300 1h General Speedup, 8,000 Lv2 Custom Resource Chest |
| Surprise Exclusive Discount V | $100 | 1- | $96.69 | 97% | 50,000 Gem, 100 Mythic General Hero Shard, 70 Design Plan, 70 Charm Design, 70 Charm Guide, 50 Essence Stones, 100 100 Enhancement XP Component, 300 1h General Speedup, 8,000 Lv2 Custom Resource Chest |
| Surprise Exclusive Discount VII | $100 | 1- | $93.33 | 93% | 50,000 Gem, 100 Mythic General Hero Shard, 100 Lucky Hero Gear Chest, 70 Charm Design, 70 Charm Guide, 50 Essence Stones, 200 1h General Speedup, 8,000 Lv2 Custom Resource Chest |
| Taming Manual Pack | $5 | 1- | $1.78 | 36% | 2,500 Gem, 35 Taming Manual, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Tech Pack | $5 | 1- | $1.04 | 21% | 2,500 Gem, 3 1h General Speedup, 36 5m General Speedup, 2 1h Research Speedup, 24 5m Research Speedup, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Tech Storm Pack | $5 | 1- | $2.51 | 50% | 2,500 Gem, 20 1h Research Speedup, 180 5m Research Speedup, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Transfer Pass Pack | $5 | 1- | $2.36 | 47% | 2,500 Gem, 1 Transfer Pass, 12 1h General Speedup, 2,500 VIP Points x 1, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Treasure Trio I (Fire Crystal) | $5 | all | $6.56 | 131% | 2,500 Gem, 130 Fire Crystal, 20 Lv3 Custom Resource Chest |
| Treasure Trio I (Hero Shard) | $5 | all | $5.92 | 118% | 2,500 Gem, 12 Mythic General Hero Shard, 20 Lv3 Custom Resource Chest |
| Treasure Trio II (Fire Crystal) | $10 | all | $15.33 | 153% | 5,000 Gem, 210 Fire Crystal, 10 Mythic General Hero Shard, 40 Lv3 Custom Resource Chest |
| Treasure Trio II (Hero Shard) | $10 | all | $12.68 | 127% | 5,000 Gem, 20 Mythic General Hero Shard, 15 3h General Speedup, 40 Lv3 Custom Resource Chest |
| Treasure Trio III (Fire Crystal) | $20 | all | $39.76 | 199% | 10,000 Gem, 420 Fire Crystal, 20 Mythic General Hero Shard, 5,000 Mystery Badge, 80 Lv3 Custom Resource Chest |
| Treasure Trio III (Hero Shard) | $20 | all | $34.45 | 172% | 10,000 Gem, 40 Mythic General Hero Shard, 30 3h General Speedup, 5,000 Mystery Badge, 80 Lv3 Custom Resource Chest |
| Troop Training Pack | $5 | all | $1.04 | 21% | 2,500 Gem, 3 1h General Speedup, 36 5m General Speedup, 2 1h Training Speedup, 24 5m Training Speedup, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Troops Training Pack | $5 | 1- | $3.64 | 73% | 2,500 Gem, 44 1h Training Speedup, 120 5m Training Speedup, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |
| Tundra Arms Pack | $5 | 1- | $6.59 | 132% | 1 Advanced Teleporter, 6 March Accelerator II, 2 Deployment Recall, 1 Troops Attack Up II (12h), 1 Troops Defense Up II (12h), 50 1h Healing Speedup |
| Ultra Value Monthly Card | $10 | 3-9 | $321.24 | 3212% | 14,000 Gem, 6,000 Chief Stamina, 6,000 VIP Points x 1, 4,800 Lv2 Custom Resource Chest |
| Unyielding Dawn (Lv 8+10) | $5 | all | $4.99 | 100% | 2,500 Gem, 10 Gold Key, 15 1h Construction Speedup, 200 5m Construction Speedup, 100 Food 100k, 100 Wood 100k, 200 Coal 10k, 50 Iron 10k |
| Victorious Mobilization Pack | $2 | all | $2.06 | 103% | 4 Custom Mission Voucher, 1,000 Gem, 1,000 VIP Points x 1, 22 Design Plan, 15 Fire Crystal, 10 Lv3 Custom Resource Chest |
| Wild Mark Pack | $5 | 1- | $2.03 | 41% | 2,500 Gem, 2 Advanced Wild Mark, 500 Food 10k, 500 Wood 10k, 100 Coal 10k, 25 Iron 10k |

## Pack tiers read 2 Dec 2026 (/api/shop-packs?status=approved), written to data/catalog/rewards.json as source wostools
- Exclusive Gear Enhancement Special, Tiers 2–5 ($9.99 / 19.99 / 49.99 / 99.99): gems 5,000 / 10,000 / 25,000 / 50,000;
  Custom Hero Widget 10 / 20 / 50 / 100; VIP 4,000 / 6,000 / 12,000 / 20,000; Food and Wood 10k ×260 / ×520, 100k ×130 /
  ×260; Coal 10k ×48 / ×96, 100k ×24 / ×48; Iron 10k ×12 / ×24, 100k ×6 / ×12. Tier 1 is the game's (her screenshot).
- Troops Training Pack, Tiers 1–5 ($4.99 → 99.99): gems 2,500 → 50,000; Training speedup 1h 44 / 88 / 176 / 440 / 880,
  5m 120 / 240 / 480 / 1,200 / 2,400; VIP 2,500 / 4,000 / 6,000 / 12,000 / 20,000; resources as in the table. Tier 1 has
  two entries (Food 500 without VIP, Food 1,000 with VIP 2,500); taken as Food 500 with VIP 2,500, the steps of Tiers 2–5.
- Chief Stamina Pack, $0.99 / 4.99 / 9.99: Tier 1 matches her 1 Dec screenshot (500 gems, 150 stamina, VIP 500, Food and
  Wood 10k ×100) and adds the cut-off Coal 10k ×20, Iron 10k ×5. Tiers 2–3: gems 2,500 / 5,000, stamina 500 / 1,000, VIP
  2,500 / 4,000, Food and Wood 10k ×500 / ×1,000, Coal ×100 / 200, Iron ×25 / 50.
- Not on WoSTools: Artisan's Trove after its first pack; Custom Armament Chest (one player entry, $99.99 chest only).
