# Handover: where the work stands

Do CLAUDE.md's setup first. Rewritten 27 Nov, night. Keep this file short and current: what
is live, what is next, what is open. What was done goes to notes/history.md, not here.

## Next chat: every date, event and pack on the site (Roxanne, 30 Nov 00:05)
Her words: "I want to start a new chat and work on having all the dates and events/packs we can get on the site, we have
plenty examples to follow, we're gonna build all of it based on the design we have defined and we also need to add the
missing elements, like, we're missing the fishing even though I told you it's a monthly event, same for dreamscape,
Snowbusters, mergeventure, these are all minigames". "I need the chat to know to look for them using the browser, and I
will tell you when I add ss of events from 1458 on the drive or packs".
- Start here (Jira WSH-57). Every event and pack the game has, with its dates, on the calendar, built on the designs
  already accepted (notes/page-style.md, design-decisions.md); the minigames that repeat (Fishing monthly, Dreamscape
  Memory, Snowbusters, Mergeventure Caravan and the rest) scheduled for the months ahead.
- Look events, schedules and packs up yourself with her PC's Chrome (Claude in Chrome); never ask her to fetch them. Packs
  and future estimates: Torxim (her earlier ask: "we will take the entire schedule for packs and special events and
  estimate the future ones"; prices are the bubble amounts). Guide pictures are guide material, not her confirmation.
- Her 1458 screenshots of events and packs come into Google Drive, folder DriveSyncFiles (id
  1fBA3eyRM7yZJJ8Nx8ltlHRs841DBBNre, synced from her phone); she says when she has added some. Her other accounts (1252
  and others) are in the same folder: check the state shown on each screenshot, and never write another state's
  alliance results or ranks as 1458's. 1458's dates so far: data/captures/game-calendar.md.

### Where WSH-57 stands (30 Nov, 10:40 her time; pushed)
Done and committed: pack cards (design-decisions.md, "Pack cards"), contents for Hall of Heroes, Artisan's Trove (now two
events, Charms and Chief Gear, schedules moved in the database), Exclusive Gear, Conqueror, Combat Medic, Dawn Market (4
categories x 5 packs, category picker), Custom Pet and Artistry Chest (5 tiers, picks shown as the game's "+" then the
options); Kasia's Wish House (catalog, schedule in the database, Rules tab). Her order (05:23): "for all these events, we
need to add the data, correctly, that means all the tabs for each of them and the packs, all of it ... using our templates
... don't show me, build them".
Still to build, in this order:
- Done since: Armament and Officer Project split by version (her yes, 30 Nov 05:30; schedules moved in the database), with
  points and targets; Brothers in Arms targets. Source data: data/captures/wostools-daily-brief.json (4 Furnace tiers of 4
  targets each; her tier is the second, it matched her Officer Project screenshot).
- Done since: Ranking | Target Points tabs on every event with both (her words, 30 Nov); Brothers in Arms ranking (guides);
  King of the Meadows (special event, KoI timeline, rules and Total Ranking from her 2026 screenshots, targets from
  WoSTools; its 24–30 Nov 2026 run is in the database, sp-meadows-2026, her yes 30 Nov).
- Done 30 Nov evening: Kasia's Wish House board (cqw, same on every screen; the middle opens the Sincere Wish); her own
  item pictures replace Claude's crops (notes/crops.md); packs of five on one line; free packs show limit and "Free".
  Still without a picture: Gourmet Rally's infantry troop-up, chest and 3-day item; Fantasy Aquarium is still Claude's
  cut; not seen yet: troop-down items, the 14-day city skin, Kasia's 400-wish chest.
  Later 30 Nov: every item at 75% of its tile; rates always in the "i"; Lucky Wheel drawn as the game's wheel on her
  picture (boards/, kept at 1000 px by make-webp.py), its hero the state's own generation's (Karol from Gen 12).
  Icefire Warhymn League is 7 days in the database (her yes, 30 Nov).
- Handover 1 Dec 00:05 (her words: "I want to do a handover").
  Icefire Warhymn League is built but NOT approved, so it is on branch wip-icefire (pushed; main does not have it).
  - Built there from her screenshots (data/captures/icefire-warhymn-league.md, every fact with its screenshot):
    - Requirements and rules, laid out like Tundra Arms League's.
    - Rewards: Ranking (Season Ranking Rewards and State Rewards), and Victory Rewards, each tab with its own note.
    - League Missions and the League Shop (16 items, Warhymn Testaments).
  - Names from Torxim and the WOS Wiki are marked "From guides" in the capture file; she has not confirmed them.
  - Pictures Claude cut, on notes/crops.md for her to check: Icefire Way, Frostflame Knight, Frostflame Gloria.
  - Waiting on her, ask again:
    - The timeline. Its old content has no recorded source and does not match her 30 Nov schedule screenshot. The
      proposed change is rendered and was shown to her: the Qualifier from Wed 00:00 with no 12:00 row; Elimination
      Round 1/2/3; Pinnacle Fri-Sat with Round 1 - Top 8, Round 2 - Top 4, Round 3 - Final; the separate Final phase
      and the two plain "Predictions for elimination match" rows removed. She has not said yes.
    - Then predictions as TAL's side line: a new part event and a database schedule row, so it needs her yes. Her
      screenshots do not show when predictions open. The WOS Wiki says from Elimination Round 2 through the Pinnacle,
      closing when each match starts.
    - Then whether to merge wip-icefire into main and push.
  - Lessons from her (1 Dec):
    - Compare every tab, the timeline included.
    - Never name a source without pointing to the file or screenshot ("I don't know" otherwise).
    - Never claim to have held back when a change was blocked.
    - Nothing is approved without screenshots.
  - Not on the screenshots branch yet: Kasia and Gourmet Rally (27 and 29 Nov) and Icefire (29 Nov B098, 30 Nov
    B121-B122).
  - Screenshot sweep: read to B098 plus B121-B122. Still to read: B060-B097 except B097, B099-B120, B123-B126 (partly
    read), and the 5 King of the Meadows screenshots from 30 Nov 07:48 UTC.
- Now (30 Nov): going through all her Drive screenshots burst by burst (data/captures/screenshot-index.md), then guides
  for what they don't show, then data/captures/game-vs-guides.md. Done so far: B009 Snowbusters, B010 Alliance
  Mobilization (Legendary monuments, Baldur's Acclaim, Ranking tab), B013 Mix & Match, B097 Gourmet Rally, B098 King of
  the Meadows.
- Left out until seen in 1458 (told her 30 Nov): Hall of Chiefs, the other King of ... events, Champions' Eve, Plan your
  City, Working Overtime, Power Up, Develop new tech, War Preparation, City Development, Grow your heroes, Stand of Arms.
  Their data is in data/captures/wostools-daily-brief.json; King of the Meadows was built from it the same way as King of Icefield.
- Packs whose contents are not known: Custom Armament Chest (picks unknown), Mix & Match (picks unknown), Kasia's Wishful
  Packs, the Harvest packs, Value Hero Pack. The grey crate in Dawn Market and Artisan's Trove has no item or picture yet;
  Pet Food has no picture.
- Events and packs only WoSTools has seen (data/captures/wostools.md): add as estimated, source WoSTools.
- Before any push: list the open items, check Jira "accepted" tickets, update this file and Jira.

## Why we are redesigning

The site was first built squeezed into narrow widths, and poor decisions were made for lack
of room. On 26 Nov Roxanne set the common screen, 1920 x 1080, as the resolution we design
for, then the site is made to look the same on every screen ("take back all the poor
decisions we made because we didn't have enough width"; design-decisions.md, "Redesign for
the common screen"). We go through the site screen by screen with her, phone first, and fix
each one for that resolution. That is the list below. It must not be forgotten.

## How to work (her words, 27 Nov night)

"Your job is to be a better chat and be thorough, professional and systematic." The last two
chats applied her rules only on the page she was looking at; she found the gaps herself.
- A rule for panels holds for every event. Build it once in the shared code and data, never
  in one event's branch, and check it on every event: `python3 tools/render/panels.py /tmp/rb
  OUT` renders every event's every tab and writes every timeline row to OUT/panels.txt. Go
  through all of it before showing her anything.
- "Every event" in her words means every event: state events (SvS, Sunfire, Tyrant, TAL),
  alliance events and personal events alike.
- Don't say something is done or live unless it is on main and the build is green.

## Branches

- main (live): everything up to 27 Nov night, pushed with her yes: the panel audit (results on every
  event, timelines without mail rows), the shops as game cards, SvS results from the numbers, ticket
  lines, Flame and Fangs (Timeline and Shop, its plan with preparation dots and cores, the shop's
  extra day dashed, red colours, its preparation on the calendar as growing dots).
- Pushed 28 Nov, 16:10 (her yes, build green): DVL and dvl times from Ace007's chat, other alliances' placeholder times
  removed, Foundry's battle-day card opens its panel, and the alliance-times feature on Foundry's and Canyon's Battle row
  (follow with the eye, Edit, add with only free choices, remove with the pop-up). Mockups and her words in the notes.
- Pushed 28 Nov, 04:31 (her yes, build green): Foundry (plain panel, Buildings tab, Rules, Rewards split 4 and 3 by
  colour, no rule line, no Mine, no Alliance times; result banner and times not built), Fishing's rewards as tabs
  (Club bright, skins first), Showdown's Rewards as Daily / Star / Ranking tabs with Daily by colour and Victory Points
  kept for results only, her crops list (notes/crops.md), the mockups (Foundry result, Foundry tabs, Showdown Results).
- wip-27-nov: behind main; delete it once the live site is checked with her.
- screenshots: her game screenshots, a folder per event (no code).

## Open work: Jira (since 29 Nov)

Every open item is a ticket in Jira, project WSH on wos-state-hub.atlassian.net (Atlassian connector, cloudId
60a08eef-fc1d-44cc-92ba-072907f5e96a), moved there 29 Nov from these notes (Roxanne, 28 Nov: "link these to a Jira
project and have everything there with different categories like bugs, features, improvements ... it goes into the
ticket descriptions with pictures and everything, data, requirements").
- Types: Bug; Feature; Task labelled "improvement" (redesigns); Task labelled "question" (waiting on her answer or
  screenshots). Other labels: the area (calendar, rewards, results, svs ...), "waiting-on-roxanne", "discuss", "idea",
  "to-check" (from older notes, not checked since).
- A new idea, bug or question becomes a ticket at once, in her words with the date. A ticket is closed when its work is
  live (on main, build green) or she settles it.
- Accepted designs not built yet: a ticket labelled "accepted"; before any push, search them and name them to her.
- Still asked in the chat when it comes up: a ticket never replaces asking her.

## Where the work stands (29 Nov night)

- Live since 29 Nov, 01:29 UTC (79404f1, her yes, build green, WSH-51 done): SvS > Side by side (first SvS tab, only while it
  is SvS) with one "1458 vs 1453" title; State > Leaderboards with 1458 alone; the boards' list as one filter for phone
  and computer, hidden boards grey, boards dragged (three lines on a computer, long press on a phone); on the phone the
  filter line stays and only the boards scroll, with the states at its left. Her screenshot of the matchmaking is on the
  screenshots branch (pushed). The old question on the board title's arrow is settled: the title is plain.
- Live since 29 Nov, 02:20 UTC (3afbe80, her yes, build green, WSH-52 done): separate filters for State > Leaderboards and Side by side (Side by side starts
  from the old shared one), the computer's Side by side title kept bigger and centred (the left title is the phone's
  only), and every filter panel solid with a 24 px bottom fade (WSH-52). Next to discuss: WSH-53, the admin comparison of
  any 2 states (Tif has no role on the site yet).
- Live since 29 Nov, 02:37 UTC (99f3136, her yes, build green, WSH-53 done): Admin > Compare. "Build it" (her answer when asked whether the
  Admin tab holds only Compare or also Settings, Roles and Alliance requests): the Admin tab at the end of the top bar is
  the admin section itself, Compare first, the other three for admins only; the gear in the name's menu is unchanged.
  One pair of states for everyone, kept and overwritten when someone types other states, read once and then only on
  Refresh ("we're gonna store it, but overwrite it when we type other states", "we manually refresh them"); its own
  filter; "No leaderboards for state N." when the game has none. Tif gets the role state_comparer (Compare only).
  supabase/compare-states.sql run with her yes (29 Nov, 02:36 UTC): the role, Tif's role, table state_comparison,
  compare_states, read_comparison every minute; tested with 1458 vs 1453 (26 boards each), which is the pair now.
- Live since 29 Nov, 02:48 UTC (dbac05e, her yes, build green, WSH-54 done): every pop-up from the bottom of a phone (filter lists, Invites details
  and profiles, Records profile) closes when dragged down, from its grab bar or from anywhere once its list is at the top
  (src/ui/sheet-drag.ts). Her words: "When i have a pop-up open from the bottom on the phone, closing it by dragging it
  down from the top doesn't work".
- Live since 29 Nov, 10:41 UTC (18c6465, build green), all accepted by her:
  - Reward rows span the line under the panel's tabs: the label is a 7th column as wide as a gift, starting where the
    first tab starts; the 6 gifts and a peek each side share the rest (sizeLabelSlots in main.ts). Phone gifts 41,
    laptop 51, monitor 59. On a computer rows with 6 move half a peek right so both sides are equal; a page with no
    row of 6 moves half a gift right (placeRewardLines). The 7th gift fades (watchSidewaysEdges runs after sizing).
  - Labels fill their slot, each on its own size (36% of a gift on the phone, 30% on a computer), ranges on one line,
    short forms only: ×10, W, L, L/D, WS, a tier change as "+4".
  - Daily Chests: a tab per day, each chest with its points, Baldur under every day (Lv. 6 / Lv. 10 notes).
  - KoI's stage tabs read Day 1–7, Day 1, Days 2–7.
  - Live since 29 Nov, 11:17 UTC (71bca93): every panel's tabs scroll up with the page (the name stays); Fishing's
    reward tabs show only their rewards; Ice Fishing Club columns have stronger glass.
  - Open, WSH-55: SvS's and other events' daily chests are not recorded yet.
- State page Leaderboards (WSH-50, done): live since 29 Nov (e86ba0c): src/ui/state-leaderboards.ts (+ .css), the SvS
  opponent on the Matchmaking line src/ui/svs-opponent.ts (+ .css). The opponent's boards are read by the database as
  soon as it is set (supabase/svs-opponent-state.sql, already live), then daily; ours every hour.
- Renders of the leaderboards need "game_states" rows in tools/render/data/main.json ({state_number, read_at,
  data: {boards}}); the stand-in answers "boards:data->boards". Renders run at a fixed 26 Nov clock: fast-forward 60 h to be inside SvS.

- Live since 29 Nov, 22:00 UTC (e9f50d3, her yes "finish it with what we have, we'll update after", build green): the 22 Nov
  events, SvS rewards (Preparation, Battle, Castle Battle Ranking, Grants; WSH-13 done) and the merged SvS shop (exclusive
  items in orange, Valeria's in red, the rest blue; the Common Expert Sigil's price shows "?", WSH-56), Officer Project,
  Mercenary Prestige stage reward data, the epic shard and Mercenary Contract pictures, and the notes. Screenshots branch
  pushed too (21b80d7).
- The Mercenary Prestige panel mockup is on the branch mercenary-panel (not live; WSH-16's comment says what is open); work
  on it there only when she picks the Mercenary panel up again. The next chat's work (WSH-57) is done on main. Its
  switches window.__mercMock and window.__moreLook (look 'count') are mockup only and come out when it is built.

## Renders

tools/render/README.md. Phone 384 x 832 at 2.8125, her laptop 1536 x 864 at 1.25, her monitor
2560 x 1440 at 1. Whole panels: tools/render/panels.py.
