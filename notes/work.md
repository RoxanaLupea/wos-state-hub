# Work: in progress and waiting on Roxanne

Only what is in progress now and what waits on her, in order. Done work is in git log; every other open item,
idea, bug and question is a Jira ticket (project WSH). Update this file whenever something here changes.
She tells you what to do next; do only that.

## In progress: Harvests and Feasts 2026 (handover, 1 Dec 12:40 local)

Live (1 Dec 20:22, her ok): the top row as icons only with the open part's name under it, and the Menu's Dishes and
Rankings (skin banner in orange glass under Personal; no rules, only the leftover note; no boxes behind the dishes; panel
spaces). Every other part waits on branch harvest-build for her review, one screen at a time; main shows only the parts
listed in APPROVED_FESTIVAL_PARTS (event-panel.ts). Next to review: King of the Meadows (its Total gets the Name Card
banner, 40,000,000).
Live (1 Dec 20:45, her ok): King of the Meadows as Points (leaves 1–7, centred; the targets on Kasia's line, rewards
on tap) and Ranking (leaves 1–7 and Total; Total opens with the Name Card banner, no note).
Accepted (1 Dec 20:50): Gourmet Rally, the club grid with levels as numbers and one note at the bottom.
Live (1 Dec 21:19): Kasia's Wish House: the milestone line to 1,000 wishes (no title, solid bar, light dots, the voucher before
each count; the Gear Boost Custom Chest picture), two notes instead of rules, missions each in a full-width glass card.
Live (1 Dec 21:44): Fertile Symphony as the game's board in glass: 15 missions with the game's icons and short words in a
golden frame, pouches on the right and below, the turkey in the corner with the golden band hanging from it; rewards on tap.
Live (1 Dec 21:47): Top-up Benefits, the line only between the nodes, glass nodes, one note.
Live (1 Dec 22:05): Gourmet Quest, her four pictures, each card in peach glass with its rate and a small note, no rules.
Live (1 Dec 22:36): the feast (venues as the game's map, names in the awnings, tables drawn, no rules); the Menu's two notes
with the dates (alliance link on Dishes, feast eligibility on the Alliance ranking); the venues' pictures as ranking rewards.
Open: notes/standards/game-data.md says notes name the weekday, never a date; she then asked for dates (22:29, 22:35).
Live (2 Dec 02:13): Packs (picker without glow, logos without glow, Extra Course tables as large as the game's with the
limit and price under them on the phone, no timeline of its own); the timeline with the packs' lines beside the main one,
left to right Hope's Villa, Kasia then Extra Course on one line, Fertile Blessing (01:43); Kasia's circle; no "starts" row.
Every festival part is now live. Still open: the Menu's and King of the Meadows' own lines on the timeline (17:53 review).
Tyrant shows on the calendar (2 Dec 01:22, the detailsOnly flag removed), in its logo's navy into turquoise with a
turquoise edge (borderColor, 01:37).
The feast runs 1-3 Dec 00:00 UTC (the Banquet Pavilion one more day, her 2 Dec), saved in the database. On the calendar
Harvests and Feasts' bar carries the feast, and under it only one line: Kasia (purple) then Extra Course (white)
(calendarLines, 2 Dec 15:23).
Waiting on her: which alliance is the 1458 account's Menu rank 7 (her screenshot 2 Dec, data/captures/harvests-and-feasts.md),
before saving the Menu results; whether notes/standards/game-data.md should say notes give dates at 00:00 UTC (she asked
for dates on the Menu's notes, 22:29-22:35). To build next: the Menu's and King of the Meadows' own lines on the event's
timeline (her 17:53 review above), shown as a screenshot first.

The first special event; it "sets the tone for the rest". Facts: data/captures/harvests-and-feasts.md. Standard:
notes/standards/event-panel.md, "One event, many tabs".

What is live now (commit "Special events show the festival's timeline on top…", 1 Dec 12:25) and she called wrong:
1. The timeline sits under the festival's name and its Packs under it, closed. She wants both as tabs: "Timeline has
   never been underneath an event like that. It was always a tab ... The packs that are for the entire event, again,
   they are a tab."
2. King of the Meadows' 7 stages (Power Boost ... Chief Gear) are drawn on the festival's own line, because King of the
   Meadows runs exactly as long as the festival; beside Kasia's line they read as Kasia's. They belong under King of the
   Meadows.
3. Harvest Festival Menu and King of the Meadows are bare names under "Harvests and Feasts", no dot or line of their own.
4. Kasia's line starts with no dot ("All other lines start with a dot"). It is the same side line as Trade Route's in
   Alliance Showdown (approved), which also starts without one: changing it changes Showdown too; say so.
Also live in that commit and not questioned: the parts as logo tabs (the open one with its name) in the game's order;
under a part, only the tabs we hold for it; Bountiful Blessings and Gratitude Messages removed (WoSTools only);
Kasia's start named on the timeline (src/calendar/event-tree.ts); the Menu (sp-harvest-menu-2026, 24 Nov, 7 days) and
the feast (sp-harvest-feast-2026, 1-2 Dec 00:01) written as schedules.

Shown to her as mockups, not built (her rule now: a layout change is shown as a screenshot first):
- A: Timeline, Packs and the parts' logos in one row. Too wide: 358 px of 330 on the phone, 467 with Kasia's name
  open; 493 of 410 on the laptop. The row scrolls.
- B: Timeline and Packs on the first line, the logos on a line under them. Fits everywhere.
Her answer (1 Dec 12:37): Timeline and Packs are icons too, one row of icons: "timeline impacts really can be icons ...
we have so many gifts, icons in game that it's not hard to get a gift for packs and a timeline." Inherit what the site
already has: the gift the calendar draws on pack bars for Packs; for Timeline, an icon the site already uses, or one
from the game. Mock it up first (phone, laptop, monitor) and show it; nothing built before her yes.
Her answer (1 Dec 12:42): every part has its own dates; those that start with the festival share its dates, Kasia
has its own. In the database (corrected 1 Dec 12:55, her words in standards/game-data.md): the festival 24 Nov -
2 Dec 00:00, the feast being its last day; the Menu and King of the Meadows 24 Nov - 1 Dec 00:00; Kasia
s-kasias-wish-house 25 - 30 Nov; the feast 1 Dec 00:00 - 2 Dec 00:00 (the game's 00:01 is reset); the Rally, Fertile
Symphony, Top-up Benefits and Gourmet Quest take the festival's dates.
"Do not ruin the UI more than it already is": no timeline change until she asks.
Her review of the live site (1 Dec 13:13), "a very, very bad job", each to fix with her, shown in mockups (she can't
check the site and the images at once, so every point comes with its screenshots):
1. Fixed 1 Dec 13:26: the timeline showed only one day after the festival became 8 days (the Menu and King of the
   Meadows became side parts). event-tree.ts now keeps a part that starts with the whole on its line when another part
   (the feast) fills the rest, and puts the feast last; the other 60 panels are unchanged (panels.py, before and after).
2. Packs: two kinds of packs in one scroll with nothing telling them apart. Hope's Villa Decoration Pack (the island
   building, as far as Claude can tell) starts later, 26 Nov (captures line 66-68), and the Fertile Blessing Pack with
   the festival: "One starts at the start of the festival, one later. We should know that."
3. Mockups: give her options to compare, rendered, not one version.
4. King of the Meadows is "different from everything we have built on the site": one day's points shown for the whole
   event, and its rewards laid out as Day 1 through 4, then 5: "That's horrible. That's no."
Her review of every tab on the phone (1 Dec 17:53; the 20 screenshots 01-20 from /tmp/hf-mock/every-tab.py), all to
be mocked up for the phone before anything is built:
- Order of the top row: Timeline, Harvest Festival Menu second, ..., Packs last.
- 01 Timeline: "if we have lines on the calendar, then we have lines in the timeline". The orange line is Harvests and
  Feasts; Harvest Festival Menu gets its own line between it and King of the Meadows; King of the Meadows a line of its
  own to the right, starting under the Menu and running to the last day, with everything of it shifted right. "That's
  very important." Its daily points leave the timeline (they go to the King of the Meadows tab, below).
- 02 Packs: "very hard to read. I don't understand which packs come together or not ... each pack comes with its own
  tab". A series from free to 50,000 is one pack; a single 50,000 is another. She thinks a 2,500 pack is missing from
  the last one (she bought the first Hope's Villa pack) and that the island building is the missing item ("?").
- 03-04 Harvest Festival Menu: rules and rewards "have no business being separate". Redraw it: the 6 dishes, each drawn
  with its cost underneath and the points it gives (the chef hats: personal and alliance; "you have all the icons"), how
  many points one liked item of the day gives, the daily target (2,500, with its reward). "100,000 K, I don't know what
  that is" (the 125K row). The ranking is missing ("this is an important one"); the Menu's skin is one of the event's
  two big prizes.
- Menu, her decision (1 Dec 18:13): "Harvest festival menu will have 2 tabs, dishes and rankings, rules in the dishes
  tab, it should cover the daily request of 50 items and how much it gives to donate" (each ingredient sent: +10
  personal, +10 alliance, her screenshot). Mockup 03 redone to that.
  Her changes 19:02: King of the Meadows' days keep their drop-down arrows in the timeline; Kasia's line starts with a
  purple circle; no date on the packs (Fertile Blessing's two 50,000 packs are fine "if that is how it is"); dishes 2 a
  row and bigger, ingredients as pictures (placeholders until we have them); target points drawn as "that bar that you
  made on another" (which one: asked).
  Packs (19:16-19:17): the feast's Extra Course Packs drawn like the game's cards ("because this is a special event, try
  to mimic the way their packs are done"; mockup 11). "there's 3 packs at 3 different times ... the packs will have a
  timeline, and it will show when each of them is available, and then the 3 packs": Fertile Blessing, Hope's Villa,
  Extra Course. Logos (her, 19:26): the cart is Fertile Blessing, the pumpkin house is Hope's Villa ("the decoration"),
  the cloche is Extra Course. Extra Course runs 1 Dec to 3 Dec 00:00 (her timer). The Extra Course cards: the game's
  layout on the site's glass ("the layout is good, but it has to be the same glassy thing"), in Packs with the others.
  Her rule (19:33): "we already defined how packs look, we're adding a new type on the last one": Extra Course uses the
  defined pack card (snow, no title, no %, grade colour), only the table and "+" are new; the three packs are switched
  with the defined pack picker (logos on top). Mockup 02 rebuilt that way (19:40).
  The ranking (18:19): "2 tabs, personal and alliance, with all of them displayed, not a million tabs for each rank".
- 05-06 Gourmet Rally: no Rules/Rewards split; all the things we can get, its 3 kinds, first; the rules at the end in
  smaller text ("this is how the event works ... the things that you get for free and buy, and the other information is
  just sitting in there"). The rewards label is wrong, "very big".
- 07-11 Kasia's Wish House: starts with the Wish House (the rewards), then Wish Milestones ("perfect"; "I don't know
  what the 400 images"), then the Make a Wish square, then the rules. Missions as small cards as in game ("login for a
  day, you get this"), rewards a little smaller: "Just text, picture, it's bad." Packs 1-5 "are good"; the shop "also
  looks good".
- 12-13 King of the Meadows: one tab, King of the Meadows, no Rules/Rewards/Ranking/Target split ("I don't know what the
  hell you did here"; "You didn't even generate all the things"). Day 1 to Day 7, each day: the points (moved here from
  the timeline), the day's target points with them, and that day's ranking rewards; then the total, which gives the
  event's card ("one of the big things from the event").
- 14-16 Fertile Symphony ("I think, is the Matrix"): drawn like in game; tapping, hovering or clicking each item tells
  its mission; and the rewards for each, with what the total gives at the end. One screen, no Rules/Rewards/Missions.
- 17-18 Top-up Benefits: the same, one screen, drawn like in game, and explicit: "This is how much we want to top up
  to get this."
- 19 Gourmet Quest: "I have no idea what a gourmet quest is" (the Gourmet Bags from what we do?). If so, drawn like in
  game: the 4 things that give the pouches, each drawn with how many pouches it gives.
- 20 Harvest Festival (the feast): "I don't understand why it's written like that when we have the visual graphics":
  displayed like in game.
- "None of these have to be rules, rewards, missions ... Everything should be in one screen."
Phone mockups of all of it shown 1 Dec 18:00-19:00 (01 Timeline, 02 Packs, 03 Menu, 04 King of the Meadows, 05 Rally,
06 Kasia, 07 Fertile Symphony, 08 Top-up, 09 Gourmet Quest, 10 the feast); waiting on her. Scripts and the Menu's
rankings (added from her screenshots) are on the branch harvest-design (tools/render/mockups/harvest/); nothing on main.
The icon row (Timeline, Packs, the parts' logos) is built and live (1 Dec 17:00); see standards/event-panel.md.

Pushed with this handover (her facts and her rules, nothing of layout):
- Gourmet Rally: Lv 1-2 are the 10K Secured Resource Supply Chest; Lv 3 Fine Dining is Action Emote: Yawn; Lv 5 and
  Lv 15 are City Skin: Golden Kingdom Ruins (3-Day / 14-Day). The two skins have no picture: the Lv 5 tile in her
  screenshot is claimed (green tick), so no clean tile yet; the 14-day tile is not in any screenshot.
- Fertile Symphony: the 15 missions (each a 10K secured resource), the right column chest (Mythic Expedition Skill
  Manual ×4); labels "Each row's chest (5 rows)", "Left and middle column chests".
- "From guides, not checked in game yet." taken off the site everywhere (her rule, standards/visual-language.md).
- tools/images/cut-game-tile.py: cuts an item out of a game reward tile (count painted over, tile background off).
  Tried on the Menu's gold chest and the three feast halls (2026-12-01-menu-personal-ranking-1.png,
  -menu-alliance-ranking-1.png); the halls came out soft. Not placed, not on crops.md.

Still to put on the site from the captures (all facts are filed in harvests-and-feasts.md):
- The Menu's Personal Ranking (1 to 51-200) and Alliance Ranking (1 to 26-50). Items missing in items.json: the gold
  chest (Custom City Skin: Harvest), Golden Kingdom Ruins (30-Day), Feastmaster's Hall, Celebration Square, Banquet
  Pavilion. Rankings are stored as King of the Meadows' are: list "ranking", band, rowLabel = the rank.
- The feast's Table Reward rates (Lavish, Elegant, Classic, Rustic) and the tables per venue. Stored as Kasia's rates
  are: list "rates", rowLabel = the percentage. Missing items: Random Chief Charm Material Chest, 100 Enhancement XP
  Component (enhancement-xp-component exists, check its amount).
- The Menu's 125,000 target item: name it City Skin: Golden Kingdom Ruins (Permanent).
- Kasia's 400-wish milestone: cut off in every screenshot; unknown, ask her.
- The Rally's troop items with arrows: no names in any screenshot.
- Kasia's own schedule (s-kasias-wish-house) repeats every 28 days from Torxim; now that Kasia is a part of the
  festival, its standalone runs may be wrong. Not raised with her yet.

## Next, when she says (her decisions already taken)

- Frosty Fortune, Crazy Joe, King of Icefield's points, Mercenary Prestige (branch mercenary-panel: emblems and
  captains mockup, never merged).
- Armament and Officer Project: one event each, a tab per version. Packs with versions (Artisan's Trove; Dawn Market /
  Dawn of Wisdom): one event each, each run with its version's logo on the calendar and its own packs. Mock up first.
- Her 1 Dec 02:00-02:08 screenshots, not filed: Frostfire Mine (guide, rewards, overview, registration times) and Dawn of
  Wisdom (Top-up Center, Expert Treasure Packs 1-5, ends 3 Dec 00:00 UTC).
- Icefire Warhymn League, branch wip-icefire: redo its timeline on TAL's model; on her yes merge (Jira WSH-59). Its dates
  come from her 1252 account; whether 1458 runs it the same days is not known.
- Every date, event and pack on the site (WSH-57): data/captures/screenshot-index.md marks the bursts not read.
- Confirmed dates and game data into the database (WSH-60).

## Waiting on her

- The Harvests and Feasts questions above.
- Her pictures not placed yet: the maple leaf, the scroll with a tower, the turkey-shaped bag (screenshots branch).
- Pictures Claude cropped, for her to check: notes/crops.md (Jira WSH-46). Pictures she will add:
  notes/pictures-missing.md.
