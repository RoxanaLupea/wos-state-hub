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

Not known yet: whether the Construction Speed in the game's Bonus Overview already has Zinman's 15% in it; whether
Agnes's hours come off before or after the speed.
