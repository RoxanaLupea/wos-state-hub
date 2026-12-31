# SvS Preparation: what changes a construction's time and the points

Source: her screenshots from the game, sent in the chat on 25 Dec 2026 at 05:27 (her account). Each line is what the
game's own panel says.

- Zinman, expedition skill Bastionist (hers Lv. 5, "Level maxed!"): "reduces basic resource consumption (Meat, Wood, Coal,
  Iron) by 15% and increases Building Upgrade speed by 15%". Upgrade Preview: Construction Cost Down 3%/6%/9%/12%/15%,
  Construction Speed Up 3%/6%/9%/12%/15%.
- Pet (Cave Hyena), Builder's Aide: "increasing Construction Speed by 5.00% for 5 minutes. Cooldown: 23:00:00" at Lv. 1;
  7.00% Lv. 2, 9.00% Lv. 3, 12.00% Lv. 4, 15.00% Lv. 5.
- Expert Agnes, Project Management (hers Lv. 2): "Agnes reduces construction time by 3 hours on every new build and
  increases research speed by 2%." Table: Level 1 to 5, Speed Boost (Hours) 2 / 3 / 4 / 6 / 8, Increases Research Speed
  1 / 2 / 3 / 4 / 5, Power 7,000 / 14,000 / 21,000 / 28,000 / 35,000.
- Expert Valeria, Well Prepared (hers Lv. 1): "+2% State of Power's Preparation Phase Point gains, and +1 bonus tier for
  daily Personal Point rewards." Table: Level 1 to 10, Point Boost 2% a level up to 20%, Extra Tier 1 (Lv. 1-5), 2
  (Lv. 6-9), 3 (Lv. 10), Power 30,000 a level.
- Chief order Double Time: "Accelerates building constructions/upgrades started within the next 5 minutes by 20%. (City
  buildings only)". Cooldown 23h, 800,000 to enact.
- Supreme Presidency never applies before the castle is fought (her, 25 Dec 05:24), so the Vice President is 10% and
  the Minister of Education 50% on the preparation days.

Not from the game (guide): WOS Nerds' construction calculator (github.com/wosnerdwarriors/website-index,
calculator/js/calculators/construction.js, read 25 Dec) works a building's time as raw / (1 + speed + Mercantilism + Vice
President + Builder's Aide) x 0.8 with Double Time, and counts 30 points a minute of it. It has no Agnes and uses Zinman
for the resources only.

Not from the game (guide): the official wiki's Building Upgrade Calculator (whiteoutsurvival.wiki/calculator/building-upgrade,
run 25 Dec 06:00). Its inputs: "Construction Speed Displayed" (the number on the construction screen), Chief Order x0.8,
Agnes -2/3/4/6/8 h, Position Bonus +10%, Presidential Bonus +10%, Cave Hyena +5/7/9/12/15%, Active Debuff -%, Other
Bonuses +%. No Zinman. Its note: every speed bonus except Double Time already shows in the displayed speed once it is
active, so a bonus that was active when the speed was read must not be added again.
Runs, Fire Crystal Furnace FC 5 to FC 6 at +95%: 900 Fire Crystals, 60 Refined, 38d 11h 4m 35s (base 75 days). With Agnes
Lv.5: 36d 19h 4m 35s, so 8 h come off each of the five steps, after the speed. With Double Time as well: 29d 2h 27m 40s,
so the time is x0.8 first and Agnes's hours come off after. Our calculator works the same way.
Its "SvS Points" column is 10 a minute of the base time (1,080,000 for that upgrade; 648,000 for FC 1 to FC 2, base 45
days) and does not change with speed or count crystals. The wiki's own SvS page lists the preparation tasks as using
Fire Crystals, Refined Fire Crystals, Shards and speedups, which is what ours counts; ours is not changed to theirs.
Its research calculators (Research Center, T11, T12) take "Displayed Research Speed", Position Bonus +10%, President
Skill +10%, Active Debuff, Other; they say "Points are based on base research time and are not affected by speed bonuses".

Not known yet: whether the Construction Speed in the game's Bonus Overview already has Zinman's 15% in it; which points
the game gives for an upgrade (the wiki calculator's base-time number or speedups and crystals used).

## Chief order Advanced Training (her screenshot from the game, sent in the chat on 25 Dec 2026 at 19:31)

- "Advanced Training. Chief Order Effect: Increases troop training speed by 20% for 2 hours. Cooldown: 1 day(s) 23 hour(s)".
- On the Training calculator as a switch, off until the player turns it on; it adds 20 to the training speed
  (ADVANCED_TRAINING in src/ui/svs-prep-plan.ts). That it adds up with the other training speeds the way they add up with
  each other is taken from how the speeds are already counted, not read from the game.
- Her pictures for it and for the speeds (transparent, cropped to their content, 512 px): public/images/form/
  advanced-training.png, training-speed.png, research-speed.png, construction-speed.png.

## The globe (city skin Frost Sphere), added 31 Dec 2026

- Not from the game (guide): whiteoutsurvival.wiki, read 31 Dec 2026. Training speed for a city inside its domain: +2 / 4 / 6 / 9 / 12 / 15%
  for levels I to VI. Its other bonuses (gathering, defender attack and defense) do not touch the preparation. Only the highest
  globe covering a city counts. Waits for a screenshot of a globe's bonus from the game.
- On the Training calculator only (GLOBE_TRAINING in src/ui/svs-prep-plan.ts), no level until the player picks one.
