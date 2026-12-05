# Christmas

A special event built on the special-event base (notes/standards/special-events.md), whose design is Harvests and Feasts'
(notes/events/harvests-and-feasts.md; notes/standards/event-panel.md, "One event, many tabs"). Facts: data/captures/christmas.md (emi-wos's video, guide material). Live 4 Dec 2026.
Each part is placed by its day in the event (partDays), so it moves with the event's start; parts are known from 2026 on
(partsFrom), so Christmas 2025 has none.

## Parts, and the part each one inherits

- Penguin Park (days 1-7): new page, the game's park top to bottom: the seven exits with their prize and chance, the two
  Magic Rings' rewards in order, the Fun Point milestones on the target line (King of the Meadows' targets), then its
  rules in small words. Daily Limited Mission: Kasia's mission lines.
- Lost Loot (days 1-3, estimated; her, 4 Dec: "anything else we'll confirm during the festival"): its 35 stages as a
  targets list; Daily Missions as Kasia's mission lines.
- Ice Bomb Frenzy (days 1-7): Gourmet Rally's tracks (Fishing's club) under its three penguins (her pictures); a reward's
  column is its section (free, silver, gold), since Dance of Dreams pays two items a level. Daily Missions as Kasia's.
- King of the Frost (days 1-7): King of the Meadows' page (her, 4 Dec: stage n on day n), from KING_PAGES. Points and
  targets from WoSTools (they match the video's stage 1 points and stage 7 targets). Ranking: only stage VII is in
  the video (rows 11-50 cut off), so only day 7 and Total show.
- Penguin Shop (days 1-8): Kasia's shop, priced in Penguin Coins.
- Christmas Symphony (days 1-7): Fertile Symphony's board, from SYMPHONY_PAGES. The missions in the order the video
  opened them (which card is which is not shown), with Fertile Symphony's icons where the mission is the same. One
  gift's rewards were seen, not which gift: every gift shows them.
- Top-up Benefits (days 1-7): the harvest's track.
- Holiday Greetings (days 1-7): the club with two tracks, Free and Heartfelt Wish (clubNames, written until the trees'
  pictures come).
- Find the Santa (days 1-7): its one line.
- Packs: Winter's Marvel Decoration Pack and Dream Workshop Pack 1, as far as the video shows them (their lists scroll
  further); prices in gift points. Their dates are not known.
- Winter Festivities (from day 2, end not seen): not on the site; a screen of its own, not a tab.

## Items

Items read only from the picture are one catalog item each, named by their look with ", name not seen"
(notes/pictures-missing.md, Christmas): renaming one renames it everywhere. Taken as named: the books (WoSTools' King of
the Frost names them: Epic/Mythic Exploration Manual with crossed swords, Expedition Skill Manual with a flag), EXP =
Hero XP, the tin can "10" = the catalog's pet can, the grey "?" chest with gear = Lucky Hero Gear Chest (the game's text,
210149), the purple gold chest = Daybreak Island Decoration Choice: Sea Shanty (210149).
To confirm with her: the gold puzzle piece is likely the Mythic General Hero Shard (King of the Frost's Total pays it in
the same counts as King of the Meadows' Total, 100/50/25/15/10/8/5).

## Open

- The festival's Timeline: built 5 Dec on Harvests' rule (special-events.md, Timeline): Christmas, Penguin Park and King
  of the Frost on the first row, King's days, Lost Loot's line days 1-3 with its own logo, the Penguin Shop's last day
  dotted. Live 5 Dec (her: "Then make it live").

## Open (audit 4 Dec, tools/render/audit-parts.py against Harvests and Feasts)

- Timeline: see Open above (built 5 Dec, waiting for her yes).
- Penguin Park: the Magic Rings' 7 rewards scroll sideways (334 px in 289 px). The top of the board is missing: the
  three penguins to launch from and the orbs-per-launch sign (capture, frame 205852).
- Ice Bomb Frenzy: fixed 5 Dec: one page under its name, as Gourmet Rally, and its tiles fit (its widest row has 5,
  the track sized for 4). Still open: its labels hold points ("200") where Gourmet Rally's hold a level number; its tab
  picture has a pale square background.
- Holiday Greetings: its labels hold "Day 1".
- King of the Frost: rankings for Stage VII and Total only; days 1-6 are not in the data (the video showed stage VII).
  King of the Meadows' days differ (Days 1-3 and 5-7 share one list, Stage IV has its own). Her idea (4 Dec): when
  every day is the same, show Daily and Total; whatever alternative we pick goes into the special-event standard.
- Packs: Harvests' Packs page since 5 Dec, the two packs by name (no logos yet: notes/pictures-missing.md). Their days
  are estimated from Harvests' same packs (her rule, 5 Dec): Winter's Marvel (island) days 3-7 as Hope's Villa,
  Dream Workshop (marbles) days 1-7 as Fertile Blessing; their lines in Christmas' own two colours until the logos come.
- Logos (her, raised 3-4 times on 4 Dec): the calendar shows Lost Loot's digging logo, the timeline's line Christmas
  Symphony's sock. The event's own logo goes everywhere the event is shown; a part's logo only on that part's line.
- Colours (her, 5 Dec): the festival is the game's red (#DD4E3D to #E93F32, from her pictures' Santa hat and bow) with snowflakes on its bar (barPattern), no green ("Drop the green"); its parts keep their own colours. The pack lines and Lost Loot's line take their logos' colours: Winter's Marvel the boot's crimson, Dream Workshop the tree's green, Lost Loot its sign's orange ("those 3 ... are not gonna be all green").
