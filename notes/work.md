# Work: in progress and waiting on Roxanne

Only what is in progress now and what waits on her, a few lines each. Detail lives in the event's notes/events file;
done work is in git log; every other open item, idea, bug and question is a Jira ticket (project WSH). Update this
file whenever something here changes. She tells you what to do next; do only that.

## In progress

- Christmas event (her, 4 Dec): live 4 Dec, every part built on its Harvests model with the names we have; items known
  only by look are one item each named by look (her yes, 4 Dec). Detail and what is open: notes/events/christmas.md.
  Next: her fixes from what she sees live; the audit of 4 Dec is in notes/events/christmas.md, "Open".
  5 Dec live: Christmas colours and card background, festival timelines without pack lines, the picked pack's dates
  under the picker, festival parts written as phases. The tab band (her example "version 2", accepted on
  phone, laptop and monitor) and its card (her "header" idea, 6 Dec: the band's colour runs up through the header, a
  calm body under it) live on Christmas (snow) and Harvests and Feasts (the King of the Meadows leaf red); tab pictures
  get a thin edge so they don't vanish into the band. Each event's colours are tabBand in event-types.json. The other
  festivals have no parts yet; ask her their colours when they are built.
  Her review of the Christmas pages (6 Dec), to fix together once her list is complete:
  - Holiday Greetings: day labels white (size: too small or too big? asked); columns move right (two tracks sit left
    in a grid sized for three). The grid is shared (Fishing, Gourmet Rally, Ice Bomb Frenzy).
  - King of the Frost: day numbers on the socks a little left and lower, on the red part; days 1-6 of the Ranking are
    not shown (only Stage VII is known); the "?" items are the gold puzzle piece (no picture); the Name Card shows a
    black square on the live site though its PNG is clear (cause not found yet).
  - Ice Bomb Frenzy Daily Missions: rewards drawn as words and small icons, some with no picture; she says they
    should be items like the other events.
  - The rewards pop-up (Target Points, Symphony board) is Harvests' gold on every event: give it each event's own
    colour, Harvests keeping its gold.
  - Missions lists (shared): an item with no picture shows only its number (Lost Loot's 10 shovels, Ice Bomb's
    snowflake points); draw rewards as items, a "?" tile with the name where the picture is missing.
  Waiting on her yes: the tab row jumps back to the start when a tab is tapped (every tap redraws it); fix is to keep
  the row where it was and move it only when the tapped tab is partly hidden. Shared by every event's tab rows.
  Special-event base (her plan 4 Dec; live 5 Dec): the parts' kinds and Harvests' designs for every festival,
  notes/standards/special-events.md. Harvests came out identical; Christmas has Harvests' timeline, Packs page and
  track. Still open: "holiday events"
  as the festivals' category (maybe); special offers (Myriad Bazaar) not recorded yet.
  Cutting tool: when the border is not pure white, read its own colour (her idea, 4 Dec).
  Her 21 clean pictures (4 Dec): originals on the screenshots branch (her-pictures/christmas/, picture-01 to 21);
  live 4 Dec: which picture is what is in notes/crops.md (several are my guesses; picture-19, penguin with a
  sack, not placed). She wants the pictures and some pages changed (4 Dec). She sends the
  pictures (notes/pictures-missing.md, Christmas).
  Item matcher (tools/items/match-items.py, built 4 Dec): parked until she uploads the 92 frames to the screenshots
  branch (christmas/) from her PC; not there on 5 Dec (its last change 4 Dec 18:33); she checks her push.
  Her Christmas pictures re-cut by the item (5 Dec): what she fixes is listed with paths on notes/crops.md.
  Her screenshots push (5 Dec): 2.36 GiB failed (GitHub takes 2 GB a push); she pushes in batches. Asked her to run
  `git diff --name-only origin/screenshots HEAD | ForEach-Object { ($_ -split '/')[0] + '  ' +
  [IO.Path]::GetExtension($_) } | Group-Object | Select-Object Count,Name` for the batch plan; no answer yet.
  Waiting for the screenshots branch (busy with her push, 5 Dec): her two pack logos of 5 Dec,
  2026-12-05-winters-marvel-logo.jpg and -dream-workshop-logo.jpg, to add under her-pictures/christmas/ (kept in
  Claude's workspace, /home/claude/pending-her-pictures; she has them too).
- All her screenshots (her, 4 Dec: her ~4,000 phone screenshots, "we're still missing a bunch of them"): she shrinks
  them with tools/images/shrink-screenshots.py (tested 4 Dec: 1.3 MB -> 133 KB, OCR and matcher read them the same)
  and pushes them to the screenshots branch, folder phone/. Then scripts comb them: OCR for text, the matcher for
  items; facts into the database as usual. Then the branch is deleted (CLAUDE.md).

- Harvests and Feasts is done (2 Dec); what it left open: notes/events/harvests-and-feasts.md.
- NOW / NEXT UP cards: full names, what doesn't fit its line shrinks to 9 px (WSH-67, live 2 Dec). Redesign later: WSH-68.

- SvS Castle Battle planning (3 Dec): everything is live: roles, player search, drafts and publishing, the availability
  pop-up, Attendance (a one-line list), the Plan page and the Rules page (the rules and the castle map), with her
  rounds of changes the same day (notes/events/svs.md, "Castle Battle planning", her words for each). Next: her
  fixes from what she sees live (4 Dec: her rally and attack/defence pictures, Rules sections moved up and down).
  Lead and junior lead roles wait for the State page (WSH-76, WSH-75).

- Alliance pages (3 Dec, live): Times (the alliance card) and Members (cards by rank); notes/pages/alliance-page.md.
  What is left: WSH-77.

## Next, when she says (her decisions already taken)

- Armament and Officer Project, ask her (3 Dec: "next time I'll see them on or you estimate them, tell me to check if
  they're on and what version of each we have"): estimated Officer Project 9 Dec (Wed), Armament 11 Dec (Fri),
  Officer Project 13 Dec (Sun). From 9 Dec, ask her at the start of the chat.
- Armament and Officer Project: one event each, a tab per version. Packs with versions (Artisan's Trove; Dawn Market /
  Dawn of Wisdom): one event each, each run with its version's logo on the calendar and its own packs. Mock up first.
  Whether Dawn of Wisdom is a version of Dawn Market is not known (her, 2 Dec: "I don't know, it might be the expert
  version"; its packs are Expert Treasure Packs 1-5, five crates). Its logo and crates are in public/images/packs/.
  WoSTools saw the Expert Treasure packs on 3 Nov, 17-18 Nov and 2 Dec (every 2 weeks, Tue-Wed), and her screenshot has
  Dawn of Wisdom ending 3 Dec 00:00 UTC; Dawn Market runs Fri-Sun every 2 weeks, so they look like two events (2 Dec). Added as its own pack, dawn-of-wisdom (her ask, 2 Dec),
  with its schedule s-dawn-of-wisdom (1-2 Dec, every 14 days, estimated).
  Dawn Market (her screenshot 2 Dec, screenshots branch packs/2026-12-02-dawn-market-gleam-of-hope.png): its tab logo is red
  boxes with a gear; "you can purchase 1 Pack from each category"; 5 packs (Gleam of Hope first), each in 4 versions shown
  as the grey crate with an item on it (fire crystal, a stone, a scroll, a gear part). Her words: "This also has the 5
  different boxes with versions like the other one for experts".
- Parked (3 Dec): her 1 Dec 02:05-02:06 screenshots, not filed: Frostfire Mine (guide, rewards, overview, registration times). Its
  Top-up Center shots (02:06-02:08) are read: Dawn of Wisdom's 20 packs are in the catalog (2 Dec).
- Packs: Exclusive Gear Enhancement, Troops Training and Chief Stamina tiers are in (WoSTools). Before any pack work,
  read the Decisions at the top of notes/standards/shops-and-packs.md (packs she ignores).
- Parked, never raised (her, 3 Dec: "you could be waiting for weeks, no point in mentioning them every time"): Artisan's
  Trove Chief Gear after pack 1 and the Custom Armament Chest (her screenshots, she doesn't have them); limits of
  Exclusive Gear Enhancement 2–5, Troops Training and Chief Stamina (not known). She brings them up when she has them.
- Parked, too costly to go through now (her, 3 Dec): her Frostfire Mine and Icefire Warhymn League
  screenshots; Frosty Fortune, Crazy Joe, King of Icefield's points, Mercenary Prestige (branch mercenary-panel:
  emblems and captains mockup, never merged).
- Pairs on one row (her, 3 Dec: "all pairs should be displayed together"): the two Dawns, the two Artisan's Trove
  events, Armament's and Officer Project's versions. Live (3 Dec).
  The Dawns take turns week by week (Market Fri-Sun, Wisdom Tue-Wed the week after), so they never share a week.
- Artisan's Trove Charms chests: each pack its own (iron, silver, gold, red, blue), from her 12 pictures (3 Dec).
- Parked (3 Dec): Icefire Warhymn League, branch wip-icefire: redo its timeline on TAL's model; on her yes merge (Jira WSH-59). Its dates
  come from her 1252 account; whether 1458 runs it the same days is not known.
- Parked, she explains it when we get there (3 Dec, "Next one is in like 4 months"): Hellfire's availability, where
  players rank the best times from those on offer and set priorities. Side by side for Hellfire: WSH-74.
- Every date, event and pack on the site (WSH-57): data/captures/screenshot-index.md marks the bursts not read.
- Confirmed dates and game data into the database (WSH-60).

- Special events follow a yearly rule (WSH-70, built 2 Dec): see notes/standards/game-data.md. The moon holidays are
  listed up to 2030-2031; add more before then.

- Glacial Traveller (her, 3 Dec: "it has 5 packs anyway so we will do a search on the Internet tomorrow"): search
  the web on 4 Dec for its 5 packs and their items. Live now: its logo, 3-5 Dec, pack 1's gems and points.

- Alliance pages (WSH-77): ask her later about the hidden Academies and Opponents tabs (her, 3
  Dec: "Ask me about both later").

## Waiting on her

- Artisan's Trove Charms (2 Dec): all 5 packs × 3 versions live from her 15 screenshots, with her crates and blue
  chests. The 5 crates are also Dawn of Wisdom's last item (her, 2 Dec); their name is not seen.
- Cut twice, or already pictured? (asked 2 Dec; her, 2 Dec: she needs to see them, so it waits for a review of all
  items together when she has more credits; don't ask again before that): the grey "?" chest (Foundry item-chest, Fishing item-chest,
  svs-hero-chest), the castle on a pad (Foundry item-statue, svs-castle-item), the gold ticket (Foundry item-ticket,
  officer-project-ticket); Mobilization's purple puzzle piece as the Epic General Hero Shard.
- What Harvests and Feasts left open: notes/events/harvests-and-feasts.md.
- Pictures Claude cropped, for her to check: notes/crops.md (Jira WSH-46). Pictures she will add:
  notes/pictures-missing.md.
