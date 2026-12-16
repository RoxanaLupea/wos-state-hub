# Frostdragon Tyrant

Follows notes/standards/. This file holds only what is particular to this event.

## Game rules (confirmed in game unless marked)

- Starts Monday, repeats every 8 weeks. Sign-up days 1 to 2, combatant dispatch 3 to 4,
  eve of battle 5 to 6, battle day 7, rearmament 8 to 9.
- Being in the alliance when alliance registration closes is what makes someone
  selectable, regardless of the dispatch phase two days later.
- Up to 60 combatants. The state takes 100 into the alliance: 60 joiners and 40 fillers,
  of whom only the 60 are registered.
- Alliances are ranked by overall alliance power within a zone, and only the top
  qualify. The number is not published and varies with how many states are in the zone,
  so it is recorded per run. Default assumed: 100.

## Decisions

- Tyrant and TAL follow how the state played. If a state alliance played (a shell
  like ICE, or one of ours named as the state's), it is a state result entered by
  admins. Otherwise each alliance records its own if it wants, through its R4 or R5.
- Tyrant records the alliance's rank with its points, and every player from 1458 who
  ranked in the top 100, with how long they held the capital.

## Roster page (her, 10 Dec; live 10 Dec)

- Her words: "attendance for fdt in the same way we do it for svs"; "we have to select 60 people who will play, we
  also have room for 40 fillers ... the roster, they might be better on the same page"; "we also have to select 1 or 2
  or more alliances that play, so ICE and another one ... when we select people to play we select them for 1 alliance,
  we also need a total power for those alliances shown because we qualify based on power and we need to remember what
  the power was for the last alliance that qualified in the last event"; "on pc we might be able to fit all 3".
- ICE is the main state alliance (her, 10 Dec), added to alliances on her yes.
- Attendance: players answer their arrive and leave times in the same pop-up as SvS, from the run's first day until the
  battle ends; the window is the battlefield on day 7, 11:00-18:00 UTC (catalog step "Battlefield open"). Answers are in
  battle_availability with event_type_id 'tyrant' (supabase/tyrant-roster.sql, her yes).
- Roster tab (her, 17:50-17:54): Attendance on the columns the alliances leave; each playing alliance a list of 4
  columns (Combatants n/60 on top, Fillers n/40 under, adding stops at the limit), one line per player ("the rows
  shouldn't be too tall"): picture, name (ID on hover), power (the × taken off, her 10 Dec 19:07: never approved; a player is taken off with the lit role in Attendance); its tag and power on top. Picking: at the end of each
  attendance row a group per playing alliance, its tag then C and F ("we have to select the alliance and the role"); the
  lit letter is where the player is, tapping another moves them, the lit one takes them off. The run's "Last qualified"
  and "This time" and "+ Alliance" in the row under the top bar. Picking is for battle managers, as the rosters were.
  The Availability tab is gone for FDT.
- Live 10 Dec 22:07 (her "that looks okay"): Attendance's columns Player | Power | Troops | Labyrinth | UTC | Alliance |
  Role, sorted by UTC with the longest there first; the alliance and role lit only once a player is sent, the alliance a
  role would send them to outlined before; on the phone Power, Alliance and Role on a second line under the name.
  Computer: 9 + 3.5 + 3.5 columns with two alliances, centred with one.
- Open: Plan and Rules as one page (her: formations, guideline information, instructions, the target, maybe a Tyrant
  map); the phone of the Roster page (Claude's: the three cards one under another).

## Schedule tab: what she has decided (11 Dec; check every change against this list before showing it)

- One timeline top to bottom; the line starts at the first dot. Dates left, cards right. Battle in detail on the same
  line, quarter-hour points. Current phase lit, nothing dimmed.
- Titles are the biggest text in a card; the line under a title is smaller. Text: only what a player needs to act on,
  written from the game and her procedure post; no filler, no R4/R5 anywhere.
- Sign-up: "Join the alliance before Tuesday's reset." / "Members who join after sign-up can't be dispatched."
- Dispatch: "Join the alliance before Thursday's reset." (the line about the 60 is still to be written well).
- Parts that start with a phase sit inside that phase's card, written as a category (uppercase, section colour), no
  lines between, no indent.
- Tyrant prediction (Wednesday, in dispatch): its title, then one row under it: Dragonmarks 1K x 3, green check 10K, red cross 500.
  Not folding. Dragonmarks: items/dragon-mark.png (hers). No we/our/us, no naming ICE: chests are opened in the state alliance.
- Champions' Eve (in dispatch, from when sign-up ends): a title, not folding; only its points fold, closed; the
  points come from the site's own Champions' Eve data (16 rows), not hand-written. Levels start at 1, shown as a
  graphic that makes sense, never a table. Chest picture to add when she sends it.
- Eve of battle: the chest deadline; Trivia (one name, folds, closed) with its reward written once, beside the title.
- Trivia questions in the game's exact words, two answer tiles each as in game.
- Folds start closed. Only what she named folds.
- Instructions (target, spots, battle, gathering) are a separate section, from her Discord instructions post.
- Phone (her, 11 Dec 23:17): the schedule alone in its tab; the rest (Crystal Skills, the map) each in its own tab, never all in one tab.

## Schedule tab, her feedback on the trial (12 Dec 06:04, first picture: phone Schedule)
- Cards: Alliance sign-up, Combatant dispatch, Eve of battle, Battle (one card), Rearmament (one card). Nothing else.
- Sign-up (2 days fine): "Join ICE" (or "Join ICE or <second>"): the alliance names come from the alliances selected
  in Line-up, one or two. "before Tuesday's RESET" in red, RESET uppercase.
- Dispatch (2 days fine): same for "before Thursday's RESET". The chests note goes, or something very short. "Members
  who join after sign-up can't be dispatched" moves to this card, smaller, in red.
- Eve of battle: the last-chests line goes ("We're gonna figure out how we're gonna put the open chests, but not like this").
- Battle: "Battlefield opens", one short line. "Take the spots": far shorter; say there is this time (55 min, without
  saying 55) to free up spots and get a better one. No "Spires close" rows (open 30 min, known): only when they open.
  Then Escorts, Dragonite, Escorts, Dragonite. No "Battlefield closes" (Rearmament starts at that time: one time once).
- Rearmament (55 h in game = 2 days 7 h): inside a card; its buffs; in eloquent words: they can leave the battlefield
  and keep the troops in the infirmary even over capacity, but must heal before using troops again, since anything
  injured after that point dies at once; enough time to heal, only don't use troops until the infirmary is under capacity.

## Info tab, her feedback on the trial (12 Dec 06:09)
- Champions' Eve: "Open your Chief Chests only in ICE" (the selected alliances' names; ICE by default; "the state
  alliance" only if none) goes under the title, the chest picture lower. "Each chest adds 50 points ... raise the
  alliance's healing" is not the official explanation: use the game's words. The Lv. 1 to Lv. 6 track is not clear:
  her two healing icons (crosses, syringe; her-pictures/frostdragon-tyrant) are to be used. "Points (15)" becomes "How
  to get points" (or similar), its arrow right after the words, not at the line's end.
- Tyrant prediction, its own card: explain it properly (bet on the alliance you think will win, up to 3, the cost,
  what a right and a wrong prediction pay), nicely worded.
- Spacing between cards must be even (Champions' Eve to Tyrant prediction was bigger than to Trivia).
- Trivia: "1K for each right answer" written properly. Planners (admins, battle planners) pick an answer per question
  with an Edit in the card; everyone sees the picked answers selected; saved.
- Battlefield card is bad: write Escorts and Dragonite properly; she will find the Dragonite picture.
- Rearmament leaves Info (it is on the Rearmament card). Crystal Skills is its own card.
- Laptop (12 Dec 06:11): the Schedule's map tiny in a corner is "a problem for another time". Info: all the cards on
  the page, spread over the columns; never empty columns while cards run off the bottom.

## Schedule, her idea (12 Dec 06:28)
- Late-joiner note in white, not red. Battle's first rows: the game's names (Battle Preparation Time 11:00, its end
  11:05); no filler line. Eve of battle is a card. Rearmament text: one precise thought.
- The week's battle card: small; Battle Preparation Time, its end, Capital opens with Spires round 1, each Spire
  opening, Capital closes. No Escorts or Dragonite. Times on the timeline on the left, never inside the card.
- Later (her idea): on battle day the Schedule swaps to a timeline of the battle only, card by card, the current one
  highlighted. Each phase gets a countdown once it starts (sign-up, dispatch, Eve counting down to the battle); until
  then "2 days" etc. During the battle, announcements at the top: "Dragonite available in 2 minutes", "Escorts
  available in 2 minutes", "Spires open in 2 minutes".

## How the event flows (written 12 Dec 08:30, after her corrections): the timeline follows this chain
1. Mon–Tue, Alliance sign-up: R4/R5 register the alliance; everyone in the battle alliance (ICE; Line-up's picks)
   before Tuesday's RESET.
2. Wed–Thu, Combatant dispatch: leaders pick who fights; anyone who joins after sign-up can't be picked.
3. Wed–Sat, Champions' Eve alongside: personal points earn Chief Chests; each chest opened in the battle alliance
   raises its preparation level = its healing bonus in the battle; chests opened through dispatch and Eve of battle.
   The planners set the level reached; the timeline shows the current level only.
4. Predictions through the week (Tyrant bet, trivia).
5. Fri–Sun, Eve of battle: the last chests, getting ready.
6. Sun 11:00 Battle starts (everyone teleported in at random; one item with the Battle card); 11:05 Securing spots
   (her name); 12:00 Capital opens (CAPITAL OPEN once open). These three stay on the card for good.
   Then the cycle, her words (08:29): 12:00 Escorts, 12:15 Dragonite deposits, 12:30 Escorts, 12:45 deposits, ...
   "at 12:45 we are gonna go gather. We're not hunting the escorts anymore": the current row shows the Spires' status
   (open, round N, or closed) and the one that came last, Escorts or deposits, never both. Spires open on the hour,
   12:00 to 16:00, 30 minutes each. 17:00 Capital closes.
   On the card: the current row lit; Next with a countdown in minutes and seconds on its own line, lit in its last 3
   minutes (to announce the next action); Then without a time. Times always on the line on the left.
7. Sun 18:00–Wed 01:00, Rearmament: the healing bonuses on the timeline; the infirmary note on Info.

## Instructions, her decisions idea by idea (12 Dec 13:30), from her Discord post "FDT Instructions" (15 Mar 2026)
Editable like the SvS plan (drafts, Publish). In the middle of the Schedule; Attack and Defence formations under the
map on the right if they don't fit (they may be wider).
1. Target, written and on the map: a Spire or the Capital ("the middle"), and the side: NE, NW, SE or SW.
2. Allies, written (by state), "because we need to not hit them".
3. Securing spots, 11 to 12: enter the battlefield as soon as possible; teleporting starts at 11:05; the rest of her
   text stays ("It's written well"): first 3 rows, else any close spot; reinforce, say when attacked; be online in
   voice or chat while spots are shuffled so the leads are closest to the Spire with room for as many as possible.
4. Battle: full T12 with the highest kills to the rally lead who has active pets; "alliance notice updated every 2h"
   she is not sure of; the pet schedule named (the leads in order), not developed like SvS's.
5. Rally leads and joiners are the Attack and Defence cards (the SvS plan's setups: ratio, 3 lead heroes, joiners);
   Defence too, when a Spire is held and defended.
6. The goal: secure a Spire.
7. Gathering & hunting: extremely important; "prioritise gathering & hunting" is fine; the lower tiers / non-Helios
   line needs better words; Dragonite tiles and Escorts are announced in alliance chat and found with the
   magnifying glass.
8. The map picture is the map.

## Her review of 12 Dec, 18:17 to 19:23 (each point as she said it; all built 12 Dec)

- A Test box by the tabs turns on the test slider; without it the column is headed TIMELINE. Small, never a big button.
- The timeline ends before its column so the lit card's glow and colour fade show on the right.
- Column titles TIMELINE, INSTRUCTIONS, BATTLE SETUP in one row above the cards; the cards start at the same height.
- One card look on the whole event: the timeline's cards. Each instruction (Allies, Securing spots, Battle, Gathering,
  Hunting Escorts) is its own card. Instructions' Edit / Private / Publish sit on its title line.
- The draft name shows only once a second draft is added.
- The map: no "Where we go" title; Export in the bottom-right corner of every map, visible.
- "Schedule" is the wrong name: the main page of the event is Overview.
- Line-up: the last line-up shows until a new attendance starts; the new list already holds ICE (state alliance by
  default). The threshold: words then the number, no box ("Last threshold" until sign-up ends, then "Threshold"), lined
  up with the first alliance's card, Add beside it. Cards reach the page's bottom; no row cut in the middle.
- Info: Battlefield under Champions' Eve. Champions' Eve written better, the levels drawn bigger; each level shows only
  what it adds (+100%, then −10%, then +150%, then −20%, then +200% and −30%); which level gives the first she confirms.
  Battlefield lined up, each with its picture; an icon never has its name written beside it. Rearmament with its two
  bonuses and a better sentence. Predictions stay as they are for now.
- Phone: three tabs, each with small tabs under it (Overview: Timeline, Instructions, Setups and map; Line-up:
  Attendance, Line-up; Info: Champions' Eve, Prediction, Rearmament).
- Chief Chests on the timeline: no title of its own; CHIEF CHESTS in capitals in the page's colour inside the line.
- Dragonite: the ore picture stands in until she has the Dragonite picture.
- Text weight (19:30): sentences in regular weight, names a little heavier, titles and numbers bold. Nothing bold that
  doesn't need it ("It just makes it aggressive").
- Rearmament on Info, a rule that stays when the content changes (19:31): under the Battlefield if it fits on the screen;
  if not, above the Championship Prediction if it fits there; if not, in the third column. Code: placeTyrantRearmament.

## Line-up, her notes of 16 Dec 13:00
- Add player and Answer for a player open with the cursor in the player box. Answer for a player opens the attendance
  pop-up at once, the player typed where the name sits. The box is compact.
- Keys on the Line-up (her, 13:06): Ctrl+P add player, Ctrl+A add alliance, written on their buttons on a computer; Ctrl+H answer for a player (hours; her 13:09, Ctrl+T cannot be taken), also on SvS's Attendance; Enter in the player box
  takes the first player listed.
- A player added who has not answered shows his picture and power from the state's rosters.
- Each alliance's card shows its power on the game's Alliance Battle Roster once sign-up closes (rosters.game_power).
- 16 Dec 13:04: Add player's panel and Add alliance's list close with a click outside or Escape.
- 16 Dec 13:18: in Add player, Enter picks the player and a second Enter adds him; the alliance and role stay as the last player added.
- 16 Dec 13:20: in every player search box the first player listed is lit; the arrows move the light, Enter picks (player-search.ts).
- 16 Dec 13:43: players picked into a list who have not answered are in Attendance with No reply for their time, after those who answered.
- 16 Dec 13:44: one alliance-and-role choice for Attendance's rows and Add player: the last used (outlined on every row
  not picked yet), else ICE or the first list, as a Combatant.
- 16 Dec 13:45: no-reply players show the game's power, troops and labyrinth (read from game_players and
  exalted_skill_levels, as the attendance reads them); NO REPLY in orange (--notice-orange, added to tokens.css).
