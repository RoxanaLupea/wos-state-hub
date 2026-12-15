# Work: in progress and waiting on Roxanne

Only what is open, a few lines each. Detail lives in notes/events, notes/pages and notes/standards; what was done is
in git log and notes/work-history.md (the old version of this file, kept in case it is needed).

- Now (14 Dec 05:15): "buggy" meant only the time to load or swap a tab (her, 05:03). Measured in the render: a swap
  takes 50-90 ms on the laptop, 300-600 ms on a phone slowed 4x. On the preview (0c048c1): result cards read only the
  players' pictures (was each player's whole game read, about 740 kB). Foundry card in Foundry green, one piece, a
- Released 14 Dec 06:26 (her "this can go on the live site", 06:22): Foundry card in Foundry green (one piece, ours
  light green, theirs light red #FFA999, alliances and labels white, MVPs title, Members and arrow light green, her
  bullet by the totals, VS turned green, Legion 1/2 light green). Only that went live (cherry-picked).
- Released 14 Dec 06:31 (her "push this one too"): phone sign-in card on the edges with its own inside space again (the
  phone grid of 12 Dec 20:20 had taken both away; she saw it 06:23).
- Released 14 Dec 06:34 (her "Yes"): result cards read only players' pictures. Preview and live the same again.
- On the preview (14 Dec 17:55): every event's card starts on the same line (.foundry-result padding, not a margin
  that folded into the title's on all but Foundry: Championship, Showdown, Winter Siege were 2 px higher).
- On the preview (14 Dec 17:18): result tags without brackets (Foundry, Showdown, Winter Siege). The 8 px legion gap
  and a try moving Foundry's content up were reverted (her, 17:15-17:17: not what she meant).
- On the preview (14 Dec 06:48): on the phone a result panel keeps the computer's width (310 px), centred (her, 06:46).
  Results players matched to IDs: rule in standards/results.md; 18 old MVP entries match exactly, wait for her yes.
  Foundry card green: kept as it is (her, 11:04, after seeing the bar's shades and strength).
  Foundry panel (preview, 11:20): Edit in the head in Add results' place once both legions have results, not on the
  legions' line, which is centred again (her, 11:10). Notes say no Edit in any event's head (by 11 Dec) but Edit in
  Add results' place (28 Nov); she said 11:10 Edit goes where Add results is.
  Championship's Edit moved to the head too (preview, 11:30). Canyon has no results card yet; her Canyon mail
  screenshot (1060 xSK Legion 1, 8 Aug) is read in data/captures/other-states.md.
  Canyon card mockup shown 11:40 (scratch, from that mail): Canyon orange, place badge, three alliances, eight stats,
  eight MVPs, Members with personal points. Then (11:31-11:33): a real podium (2 left, 1 middle, 3 right; tag big,
  name small under it, state), no second rank badge; one line per stat as the game's mail (total, then the MVP and
  how much); podium coloured from the game's rank badges (gold, silver, bronze) until she sends the game's podium.
  12:05: the game's podium shields (cut from her screenshot, public/images/results/podium-1..3.png on the preview)
  rise out of the card's top; stats as two lines (stat and total; MVP under it). 12:12: her own clean shields
  (podium-1..3.png, preview), close together, 1 in the middle bigger and higher, each alliance written inside its
  shield (tag, name, state, points).
  12:16-12:19: shield 1 124 px (moderate, space between wings), text padded, tags without brackets, no glow, 1 rises
  52 px above the card as Victory does; card in Canyon's colours at the calendar bar's strength (was brown at
  Foundry's strength). Every Canyon picture shows the Foundry card next to it (her, 12:18).
  12:22-12:28: shade behind elements between the first and the too-dark one; Accelerator I / II Used; Members place
  numbers white; her pick B: one line per stat (MVP picture, name, the stat small under it; their part / the total),
  a little closer to the shields; right side a lighter orange of the same hue (#E9AB79), not the yellow #E8B85A (12:29). Mockup scripts kept in tools/render/mockups/ (canyon_mock.js, canyon_patch.js).
  12:57: her Foundry Victory / Defeat pictures (cannons and flags; results/foundry-victory.png, -defeat.png on the
  preview) mocked on the Foundry cards in place of the snowflake banners, rising 52 px above the card like the old
  banner, tags and VS moved down under them (tools/render/mockups/foundry_art_mock.js). 13:00: legion on the card,
  left under the cannons, white, only a label (moves nothing), its bottom at the red flag's corner, starting where the
  #1458 [DVL] line starts. Rays: her own picture (16:35) now in foundry-victory.png on the preview. Waits on her.
- Mockups 17:45 (tools/render/mockups): Foundry (her Victory with rays), Canyon and Championship (her podium with the
  top 3 from Ranking Details, her 17:33) side by side: every card starts on one line, every picture rises 52 px above
  it, Foundry, Canyon and Championship cards the same height. Rule from her: cards start at the same point and the
  decoration starts at the same point. Check with line_up.py (one card of each event in a line), not by code numbers.
- Released 14 Dec 02:57 (all preview work since 13 Dec 17:15): results cards (Foundry, Showdown, Winter Siege,
  Championship), My alliance › Results with history, lists scrolling on the PC, 1000-row reading. The State of Power
  banner draft went live with it (she has not designed it); taken off on the preview 14 Dec 04:50 (her: "nothing
  should have changed there"), SvS results as before; released 04:53.
- Released 14 Dec 04:06 (her "push it on main"): everything on the preview since 02:57 (Results arrangement and titles,
  Championship card with rank banner, sub-cards, card endings, event history pages).
- Released 14 Dec 04:22 (her "push it"): Winter Siege card ending, Championship third, history rows aligned.
- Released 14 Dec 04:33 (her "Now"): Members opens fast, MVP and member pictures.
- Released 14 Dec 04:53 (her "Yes"): SvS results restored, Foundry week card results, faster card drawing.

## In order (her, 12 Dec)

0. Results from her screenshots (13 Dec): Foundry Legion 1 DVL saved (results 5). Alliance Showdown banner like
   Foundry's, on the preview: full card with day rows, short card (totals and one MVP line) whose fade is gone before the
   MVP line ends. Showdown long and short APPROVED (her, 13 Dec 19:10). The 20 Battle Record runs (results 6-25) and
   DVL star rating 9 saved 13 Dec 19:11; s-showdown first_date moved to 2025-06-23 so every run opens with its card.
   Winter Siege: 5 DVL runs saved 13 Dec 19:45, start moved to 2026-08-17; no card yet (she designs it). DVL tier saved
   Exalted (was Legendary); level III and 3 gears saved (new columns winter_siege_level, winter_siege_gears). Card: short version only (her), APPROVED 13 Dec 19:53.
   Foundry Battle Record: 100 DVL legion battles (29 Dec 2024 to 13 Dec 2026) saved 13 Dec 20:10, start moved to
   2024-12-23 (data/captures/foundry-battle.md). Tables over 1000 rows are now read in pages (preview), so they all show.
   Lists on the PC (13 Dec, preview): Tyrant Line-up attendance scrolls in its card; the mouse wheel moves rows that
   scroll only sideways (src/ui/wheel-sideways.ts). Swept every page on laptop and monitor: no other list was cut off.
   My alliance › Results (14 Dec, preview): tapping an event's panel opens its history (every saved result, newest
   first, same panels, each titled by its date; Foundry with the legion), Back returns to the latest. Not approved yet.
   Alliance Championship card APPROVED (her, 14 Dec 02:17): Group ranking with the 1/2/3 badge and place first, then
   the rounds (WIN on the winner's side, lane bars), then Ranking details that open and close; inside the banner's V shape going blue to red, the rank badge where
   Victory sits (her, 14 Dec 02:36; not approved yet). Ends just after Ranking details, which fold
   like Foundry's Members; no fade (02:46). KO points written as millions, 41.9M (02:46).
   Cards end just after their last line, no fade: Foundry, Showdown, Championship. Members and Ranking details are
   cards of their own under the main card, one piece blue to red (her, 14 Dec 03:01). Championship: rank badge smaller,
   golden shine behind it, no Group ranking line (03:01-03:03). On the preview. On My alliance › Results
   after Winter Siege (place not said by her), with its history.
   Arrangement (her, 14 Dec 03:29, preview): Foundry once over both legions (2 columns, legion in the card's corner),
   Showdown with Winter Siege under it in the 3rd column, Championship after; each opens its history. Titles: her pick A
   (14 Dec 03:33): as written, white, centred, go-to arrow; legions white just above their cards on the left.
   History page (14 Dec 03:51-03:57, preview): no counter, no logo per result; Foundry legion placed as on Results;
   each card under the shortest column in date order (04:00), the date once over a day's two legions side by side, on each when they
   are apart (phone: each); its name on the same row as Back (04:06). Approved and released (her, 14 Dec 04:06).
   14 Dec 04:11 (preview): Winter Siege card ends after its last line like the others; Championship third, Showdown
   with Winter Siege under it after.
   History (14 Dec 04:14, preview): two short cards take one full card's height, the second ending with it, so
   rows line up at the bottom.
   14 Dec 04:27 (preview): Members opens fast on the history (places again, no redraw of every card: 709 to 22 ms in
   the render); MVP and member pictures read from game_players by ID when the result has none.
   14 Dec 04:34 (preview): cards drawn in read-then-write steps (render: history open 1.4 s to 0.33 s, resize 1.0 s
   to 0.16 s); pictures read in parts, drawn once.
   14 Dec 04:41 (preview): the calendar's Foundry week card (Mon-Sun) shows the results of our legions' day in it
   (it looked for results on the Monday). Showdown, Winter Siege, Championship cards already showed theirs.
   Panel width: 5 a row on her laptop, 6 on her monitor (her, 14 Dec 00:41); least width 310 px.
   On My alliance › Results now: Foundry (both legions), Showdown, Winter Siege. Not approved yet (waits on her): Foundry long (MVPs in the card) and short (totals, members count, one
   MVP), State of Power card: goes on the State page, to be talked about later (her, 14 Dec 00:11); parked.
   Her pictures in (notes/crops.md): Victory/Defeat/ice VS on the banners, foundry power sword, Showdown star trophy;
   Winter Siege star and power wait for siege results with stars/power remaining. All on the preview.

1. Every page on the 18 columns (notes/standards/layout.md), the most natural move for each page we have; pages with
   no content are hidden until they have some. Already on the 18: Calendar, Fortress, Transfers, SvS, Tyrant, State
   Alliances, My alliance Times, the player profile. Fortress Phase keeps its proportions on the small laptop, her
   laptop and the monitor (checked 12 Dec; the old fix on branch site-scale is not needed).
2. Frostdragon Tyrant, live (released 12 Dec 19:15): tabs Overview / Line-up / Info; on the phone each with small tabs
   (Timeline, Instructions, Setups and map; Attendance, Line-up; Champions' Eve, Prediction, Rearmament). A Test box by the
   tabs shows the test slider. On the preview (12 Dec 19:55): Battle setup has the drafts bar too (Edit), the phone's
   Setups tab as well; waits for her release. Detail in notes/events/frostdragon-tyrant.md. Open: icons (she says which go where); which
   level gives the first Preparation buff (she confirms this week); a Dragonite picture for Escorts (ask her).
3. The Hive map (12 Dec, discussing): one state map, saved once; a Hive view per alliance family (its area in full,
   neighbours fainter) and a state-wide view. Where: My alliance Times | Hive | Results and a Map tab under State were
   proposed, not decided. Her facts: no-teleport zones around forts, strongholds and facilities; mountains, lakes and
   alliance mills are fixed scenery; two views, players' current positions and the plan; a globe (Lv. 1-6) comes with a
   player and gives a see-through area around the city, its size by level (she checks). She sends in-game screenshots.
   notes/pages/map.md holds the rest.

Released to the live site 12 Dec 19:15 (was on the preview): every computer page on the 18 columns; empty pages hidden (Map, Rules except
SvS, Plan for Tyrant); State Results as panels (State of Power 1-7, Sunfire 8-11, Tyrant 12-16); State Leaderboards
five a line; My alliance Results (Settings sheet by event, latest Foundry cards by legion); Admin's Settings, Roles
and Alliance requests as three cards on one page.

## Open

- DVL Foundry Legion 1, 13 Dec saved (results id 5, her screenshots). Legion 2 still to come if she sends it.

- Released 13 Dec 17:15 (all of 12–13 Dec's preview work). Earlier note: calendar redraws on a new day; held dates hidden under an open
  day; reward tiles' top line one size (16% of the tile) everywhere; pop-ups plain glass with spaced tiles; Alt needs
  500M power (under it Farm; El Gato and Janice made farms in the database); empty troop slots keep no margins.
- Roles: the database part is done (13 Dec, her yes).
- Limited view (13 Dec 04:01, on the preview): a 1458 player under 100M power or furnace 30 sees Calendar, Fortress
  Phase/Season without alliances, Transfers Timeline, State Alliances and Results, My alliance Times and Members,
  Tyrant Timeline and Info, SvS Rules. Database part done 13 Dec 17:22 (supabase/planning-limit.sql). Good Girl made a farm; mains need 500M.
- Profile on the preview (13 Dec 03:20): alliance badge in the corner, the same person's characters (Main/Alt/Farm) under
  the name, Arena team open; pop-ups frosted white (72%) with dark words.
- Good Girl (902072173, 0.4M) is a main, its owner's only account: waits for her word on mains under 500M.

- Phone grid (12 Dec 20:15, on the preview, waits for her release): 4 columns, 8px edges and gaps; every phone page
  and the top bar measured on the 8px edges.

- Roles (12 Dec 20:00): State manager and Battle planner have the same rights for now (she divides them later). The
  site's part is on the preview; the database's is done.

- Armament and Officer Project: one row on the calendar (her, 12 Dec, live). Runs of 11 and 13 Dec confirmed from her
  in-game calendar (event_occurrences). Still to build: one event each, a tab per version.
- Ice Traveler and Ice Conqueror: a pair, on one row (her, 12 Dec; ids glacial-traveller and conqueror-pack). Ice
  Traveler's 5 packs and their items: to search on the web (live: its logo, 3-5 Dec, pack 1's gems and points).
- Trial admin (12 Dec): Discord "ice2thecore" sees all an admin sees, saves nothing (src/data/trial-sandbox.ts).
- The preview: site address + /preview/, from the preview branch; the installed app on her phone has no address bar.

## Parked (not raised again)

- Christmas: her screenshots on the screenshots branch (notes/events/christmas.md).
- Her ~4,000 phone screenshots: she shrinks and pushes them (tools/images/shrink-screenshots.py), folder phone/.
- Icefire Warhymn League (branch wip-icefire) and Hellfire's availability: when she gets there.
- Pictures Claude cropped, for her to check: notes/crops.md. Pictures she will add: notes/pictures-missing.md.
- What Harvests and Feasts left open: notes/events/harvests-and-feasts.md.

## To discuss later (her, 11 Dec: "I'll put it in the notes and we'll discuss it later")

- Showing the signed-in player "you are here": their spot on the map, their row in lists (her idea, 11 Dec). Her
  concern: "we might want to show something from our side to someone else, and we don't want us to be highlighted
  then". Open: all her linked accounts or only the main.
- Snapshots of a part of the site as a picture to post on Discord, without controls or the personal highlight ("just
  the pretty pictures"): the map, state times, a plan. Ready-made tool: html-to-image. Open: share it herself, or post
  to a channel too.
- 14 Dec 18:21: opponent's score box mirrors ours (number then picture) on Foundry, Showdown, Winter Siege: on the preview. Mockups (not code): Showdown azure #2673B7→#175796, Winter Siege cobalt #4463C3→#3048A6 from their logos, short cards' bottom corners 30, Winter Siege without VS, castle 8rem, white numbers.
- 14 Dec 18:37: Showdown's day MVPs inside the card: on the preview.
- 14 Dec 19:46-19:50: calendar colours on the preview: Showdown #2673B7/#175796 and Winter Siege #4463C3/#3048A6 (logo blues, logoColors), Championship #3E60A8/#BE3C2E with logoColors (blue, purple, red). Mockups: Canyon card ends in #E8B85A; calendar cards 19.375rem on the phone, min(22.875rem, panel - 2.45rem) on a computer.
- 15 Dec 02:35: Tyrant line-up with 3 alliances mocked (tools/render/mockups/roster3.css): Attendance 8 columns, alliances share 8; row squeezed. Waiting on her.
