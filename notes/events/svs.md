# State of Power (SvS)

Follows notes/standards/. This file holds only what is particular to this event.

## Game rules (confirmed in game unless marked)

- SvS Battle is won through Castle Battle.
- Invaders, alliances from another state marked "(Invader)", only take part in the SvS
  Castle Battle. Sunfire is fought inside the state.
- In Sunfire the president is agreed in advance; the state plays it for the points.
- A state starts with a Sunfire battle every 2 weeks. After 2 to 3 months SvS starts,
  and from then every other castle record is an SvS Castle Battle. A drawn SvS shows
  a numbered President, so the first SvS can come before the first Supreme President.
  In 1458 the first SvS was 12 Oct 2024 (DVL's Glory Path), four weeks before the
  first Supreme President.
- Each alliance's Glory Path (Alliance Info) lists every Cross-State Castle Battle in
  which it took final control of the castle, with the enemy state and the date.
  Holding our own castle counts, so a drawn SvS missing from every alliance's Glory
  Path means we won Preparation and lost the Castle Battle at the opponent's castle.
- An SvS record in the Hall of Fame tells the result. A Supreme President from our
  state: we won both Preparation and Battle. A Supreme President marked Invader: we
  lost both. A numbered President: we lost one of them. If we lost Preparation, we
  won the fight for our own castle; if we won Preparation, we lost the battle for the
  opponent's castle.
- The castle keeps an Occupation Ranking (rank, alliance, leader, total occupation)
  and a Hall of Fame (President No. N or Supreme President, name, alliance, state
  for an invader, date in office). After a state merger, Previous Presidents keeps
  each old state's list.

## Decisions

- SvS records the opponent state once, for all its phases. Preparation records a win
  or loss. Castle Battle records a win or loss, the president and the president's
  alliance. SvS Battle has no result of its own, because it is won through Castle
  Battle.
- Castle Battle (SvS) records the win or loss, the Supreme President (name, alliance,
  date in office) and, for each alliance in the Occupation Ranking, the alliance,
  whether it is marked "(Invader)" and how long it held the castle. The rank follows
  from the times. The invaders' state is the SvS opponent, recorded once per SvS.
- SvS results panel (25 Nov, from the game screens; accepted as the last mockup showed it,
  states and VS at the top): the results are
  for the entire SvS event; opened from Preparation or from SvS Battle, only that part
  shows. WIN and LOSS are written in caps.
- The split bar's meeting point is a line, not a fuzzy dot; on the total it is a line
  that pulses a little light (25 Nov).
- The president is always known from our castle records, never "not recorded": if the
  opponents win both, the invader is the president; if we win both, we get the Supreme
  President; if we win Preparation and lose the battle, we are the president. "Supreme
  President" never shows on a win and a loss: the title is the game's, Supreme
  President or President No. N (25 Nov).
- Check history has an arrow that shows it jumps to another page (25 Nov).
- Alliances in the SvS results take the state colour, not their own: ours blue, the
  opponent always red. DVL shows blue because it acted as the state alliance. "Do this
  for now" (25 Nov).
- The president shows with the alliance they are part of, not the one that won the
  castle. If it is our state (DVL, TOP or whoever), it shows with the alliance's logo and
  all of that; if it is them, just a normal red pill (25 Nov).
- State of Power's stages are Matchmaking, Preparation, Battle and Field Triage: the
  results say Preparation and Battle, not Castle Battle, and the timeline writes the
  stages in uppercase (25 Nov).
- The two states in the results drop the word "State": just the number, a little bigger.
  The castle logo sits next to the state where the battle was fought, on the inside
  (25 Nov).
- The state numbers are bigger than the small label (tried much bigger; she asked for them
  and the castle logo smaller again), and the castle logo is the same height as them, with
  no black shadow. Everything from our side is blue, everything from their side red
  (25 Nov).
- The SvS result and the president show only on the whole State of Power, never on the
  Battle. Its line is "STATE OF POWER" with WIN, LOSS or DRAW (not "SvS result": we are
  already in the results). Under it the president: the game's icon for a President or a
  Supreme President (Roxanne is finding the two icons), then the alliance and the
  president's name written as in game ([DVL]name), blue for ours, red for theirs. No
  title text, no "(Invader)", no alliance logo (25 Nov).
- Points or an Occupation Ranking that are not recorded are simply not shown; no line
  saying they are not recorded (25 Nov).
- Part titles and their results (PREPARATION, BATTLE, WIN, LOSS) are the same height and
  aligned (25 Nov).
- SvS results are entered from Roxanne's screenshots of the game; editing from the page is
  for when someone wants to change them. No form: editing is in place, in the same layout
  as the results, tapping the numbers or selecting them to change them (25 Nov).
- Admins change SvS results ("when I say me I mean admin, I will say owner when I want
  something locked that tight"), so nobody else can ruin these entries; admins will be
  selected carefully (25 Nov).
- Editing the SvS results: the # stays outside the opponent's field (it is always added in
  front of the number); the Battle starts with one field and a + button (25 Nov).
- While editing, every number is the same colour: we only know the winner of a day after,
  same for the Battle. We add the numbers and they get sorted when we save (25 Nov).
- She can't check the full SvS on a phone: tapping its parts shouldn't open the phase but
  the entire event, in the panel on the right (25 Nov). Castle Battle opened with the SvS
  timeline under a Castle Battle header: "it's not correct, if it opens only castle battle
  then it will show only the results from castle battle during svs, otherwise it's svs".
  Built: every stage opens State of Power, its whole dates, timeline and results.
- "In matchmaking we will record the opponent, so the line with vs, that will give us the
  state we need to see the data, as soon as that is set we will request the other's state
  data" (25 Nov). Prepared in supabase/svs-opponent-state.sql: the opponent's state is
  read within the minute, then daily until Field Triage ends.
- "During preparation, I will insert the full numbers for each day, even if they're
  displayed in short form, we'll keep the full numbers in the database, and the total is
  calculated from that, so for the first day the total will be the first day score, the
  win or loss will also be added based on the total after we put in the result of the
  last day of prep, so where we have the daily detail the phase totals and win/loss is not
  an input but a result, same for battle, we put in the times for all alliances and if
  the alliance with the biggest hold is from our state then it's a win, if not, it's a
  loss" (25 Nov). Built: worked out live while editing and again on saving; a full number
  typed in shows in a slightly smaller font in its box, and its short form once left.
- "Make the font small enough or normal weight to fit the billions we're gonna insert,
  the box can be slightly wider as long as it has a small padding from the widest stage,
  it doesn't change the way we display it, but it will be less confusing when we insert
  it" (25 Nov). Built: while editing, the days show the full numbers in boxes up to a
  small gap from the widest day name, in a normal-weight font that fits ten digits.
- The SvS results: "the #1458 vs # should be moved lower and MATCHMAKING added above, to
  be consistent, there's plenty unused space there that makes that part a little
  awkward" (25 Nov).
- The 7 Nov and 10 Oct SvS days came rounded from WoS Oracle: "add the missing amount to
  the days without changing the rounded numbers, so split that between the 5 days to make
  sure we have the correct total and the short numbers are unchanged, this will only
  happen for those results, we're gonna record them properly moving forward and won't
  take them from wosoracle.com" (25 Nov). Done in the database; their source says so.
- Preparation's totals are shown in full (11,028,870,560): "if the font is a little
  smaller and the text closer to the totals bar it would probably look better" (25 Nov).
  "Then the other numbers for the daily totals and the time from battle have to match
  that font size, it's ok if they're smaller, but not bigger" (25 Nov): the totals' size
  is --total-size; the days and the times never go above it.
- "Keep the same style for SvS Records/Sunfire Records instead of check history" (25 Nov,
  with a picture of the open-in-new icon): the edit button's style with an open icon.
- The Battle's times are in a smaller font; the winner's stays bigger than the rest, but
  only a little (25 Nov).
- Each SvS also has one overall result: win (Preparation and Battle), loss (both lost)
  or draw (one of each). 1458's results so far, read from the Hall of Fame and the
  alliances' Glory Path, are in seed/svs-results.json: 28 SvS from 12 Oct 2024 to
  7 Nov 2026, with the opponent state, Preparation and Castle Battle results and the
  alliance that took the castle wherever they are known.
- SvS bars (25 Nov): "state of power bar, wouldn't it look better with the colours we use in resouts?", "svs is an exception since it has 2 colours, can we also do the oblic split they do in game?", "now just make the blue and red slightly darker near the left right edges". SvS bars are our blue against their red from the Results, split on a slant in the middle, each side darkest at its own end.
- SvS's BATTLE on a phone (Roxanne, 27 Nov): asked whether BATTLE may stay smaller or be cut
  like other names that don't fit: "Yes, it was for battle being an exception". BATTLE stays
  7.5px; every other smaller word on a phone bar is 9px.
- SvS results are worked out, never chosen (Roxanne, 27 Nov night): "please tell me the win or loss
  is determined, not chosen, because it's gonna be based on the total of preparation, whoever has
  the bigger total. And then battle ... whomever the state that has the winning alliance, that's the
  winner. So you don't add the times for every single alliance ... you only keep track of the
  biggest time. If the alliance that held it the most is from our state, then we won. If not, we
  lost."
- SvS results only from their numbers (Roxanne, 27 Nov night): "I do not want it to be chosen by win
  and loss ... I want the details. Without the details, we have no records. Not from this point on.
  We have that for old records, but that's because that's all we had ... From now on, we do things
  right." Built: no WIN / LOSS to tap in the editor; Preparation from the days (or the two totals),
  Battle from the longest hold; the old records keep their results.

## Castle Battle planning (discussed and built 3 Dec)

What the state posts for it (her examples, 3 Dec): the SvS rules (no attacks in the red/grey zones after a set
UTC time, the zones free for all 10 minutes after the castle closes, outside them free to attack, violations
settled by leaders, no porting into the red area: spots are assigned); the pet schedule (in hour slots from the
castle opening, 0-2, 2-4, 3-5, per alliance and team, who uses pets in each, the swaps at the 3-hour mark, the
substitutes, sometimes two versions); a map of the castle with the spots named per player and the alliances' areas.
Her flow: availability from the first prep day, everyone who answered is the roster, and from it the plan: pets,
leads, spots on the map, and which sides of the castle are ours and the enemy's (split in 2 or in 4), drawn like
the game.

Availability (her decisions, 3 Dec):
- Not a page: "just a question that can sit on top of every other page in that period", from the first day of
  prep until the fight. The castle starts at 12:00 UTC and lasts 5 hours; each player says when they arrive and
  when they leave, or that they cannot attend.
- A pop-up asks it: the times, cannot attend, or answer later; "we bug them with the same question every day"
  until they answer. A red dot on their photo while they have not answered.
- It must not take space on the page for the week ("we don't want them to have to deal with this for a whole
  week"): once answered, nothing shows on the page. The photo menu holds "SvS availability" with their answer for
  the period; it opens the same pop-up to change it. Not in the SvS event panel (it has no part per person).
- They can change it at any time ("things can come up at any time"). When the account is in the plan in any way
  (a lead, a pet slot, a spot on the map), the SvS planner gets a red dot and the change shows on the plan with the
  old and new times; when it is not, nothing ("we shouldn't get spam"). A red dot is enough for now, no phone
  notifications.
- The times (her, 3 Dec: "half an hour can be important", then "What about the slider being those 5 hours? ...
  Especially if it goes from 30 minutes to 30 minutes", "And then we have both times, UTC and their time"): one
  slider over the castle's 5 hours in 15-minute steps ("15 it is", 3 Dec; 10 is too fiddly on a phone), with an
  Arrive and a Leave handle, starting at the two ends (the whole battle). Each time shows in UTC and in the player's
  own time. The handles never cross (Leave at least 15 minutes after Arrive); a tap on the track moves the nearest
  handle. Arrive reads "there by", Leave "still there until", so a 12:40 arrival picks 12:45. Then Can't attend, Later, Save. A player with alts answers per account.
- Today's Event > Availability page (whole hours 0-23, a form on that page only) is replaced by this.
- Built (3 Dec; supabase/battle-availability.sql, src/ui/availability-ask.ts, src/ui/attendance-page.ts): the question
  opens by itself once a day while an account (main or alt) has not answered, from the first preparation day until
  the castle ends; Later puts it off until the next day; a tap beside it is Later. The accounts sit at its top, a tick
  on those answered; Save moves to the next one still to answer. The menu shows "SvS availability" with the answer
  of the account the player is on. A changed answer keeps the one before it (for the plan's old and new times).
  Attendance reuses the Invites row (Details look), with only the Labyrinth among its numbers and the times where
  the status stands; sorted by Times (default), Troops or Answered. For SvS the Event tabs are Side by side,
  Attendance, Plan, Battle map; Availability and Roster stay for the other events.
- SvS's pages in the Event section (her yes, 3 Dec): Side by side, Attendance, Plan, Battle map. Attendance is
  everyone who answered, with their times or "can't attend"; Availability goes as a page. Each battle event has its
  own pages on top of the shared ask and answers: "Tyrant and Castle have a similar format"; Hellfire is different
  (parked, notes/work.md).
- Attendance shows per account (her, 3 Dec: "a name and then each troop type and a labyrinth score ... that and the
  times"): the in-game name, infantry, lancer and marksmen (tier and Exalted skill level, from the game), the
  Labyrinth score (the player page's board), and the times or can't attend. Sorts as notes/what-this-is.md says.
  Read as a list, not cards (her, 3 Dec: "players are one row, name and id under, lab score, troop types and
  availability, no copy button, smaller profile pic, this has to be read as a list instead of big individual
  elements"): one line per account, the troop icons shared with the Invites row (troopIcons in invite-row.ts).

Plan (her, 3 Dec; how it looks starts from her Discord posts, "I have no idea" yet):
- The battle has 3 time sections, set per battle: 2h, 2h, 1h, or 2h, 1h, 2h. During the battle the current section
  is highlighted, and the next lights up when it starts.
- Pets: once activated they last 2 hours, then a cooldown; each lead carries the pet icon, and no one is planned to
  activate twice ("it's only going to be active once"). That is why the sections split by 2 hours.
- In each section: the main lead with pets holding the castle (rallies of the alliance that holds it), always there;
  counter rallies from the counter alliance, added wave by wave (1, 2 or more rounds); handover rallies (a separate rally from the main alliance's 3 or 4, landing after the counters; her, 3 Dec); exchanges
  between alliances at a section's change (some leave the main alliance to help with counters, some come the other
  way); the exact time each lead uses pets; notes on the side.
- Whoever plans adds and deletes waves, and puts 2, 3, 4, 5 leads on a wave: "don't restrict it too much".
- Her better pet schedule post (3 Dec), the format to start from: a heading per section with its UTC times
  (12:00-14:00, 14:00-15:00, 15:00-17:00); under each, "Main alliance - <alliance>" and "Counter alliance", each with
  its leads, the pet icon after the lead using pets in that section, "(1h)" when the pets cover only one more hour.
  Then "Pet activation": the time and who activates (12 UTC: two leads; 14 UTC: one; 15 UTC: one "& everyone
  else"). Then "Alliance swap": who goes from main to counter and back, and reserves ("pet saved for whichever gap
  opens").
- Everything in a plan is set by whoever makes it, each time; nothing is fixed (her, 3 Dec: "all of these are
  variables that we need to set, because that's what the plan means ... The times, the heroes, the leads,
  everything, including notes. Including the joiner heroes."). Besides the sections, waves, leads, pets and swaps,
  it holds the battle setup (her "setup draft" post): the troop ratio (infantry/lancer/marksmen); the rally leads'
  heroes for attack and for defence; the joiners' heroes; and notes wherever the planner adds one (her example:
  weaker leads can use another hero). Heroes' pictures are in public/images/heroes (Seo Yoon and Patrick missing).
- Plans are kept: every battle's plan stays recorded to look back at what was used ("It's not an information we want
  to lose"). A new battle's plan starts from the last one; the planners reset it or change what needs adjusting.
  Notes can be added to any part. Past plans are for the planners, not for players (her, 3 Dec).
  Mocked 3 Dec (a timeline with chips and a "what to send" column, past plans under "This SvS"): she called it bad,
  "I don't understand anything by looking at it". Dropped. What was wrong (her words, 3 Dec): "I have to look and think about what
  everything is instead of having a clear picture about what I'm gonna do drawn to me"; side notes (pets for
  everyone else, a swap) are not as important as the rest and must not shrink it; no past-plans button for players;
  the ratio must use the troop types' own colours; the joiners are 4 (in "Hendrik (Ligeia)" Ligeia is Hendrik's
  alternative, not a fifth); rally leads come before joiners; attack and defence each have their own ratio, leads'
  heroes and joiners, never assumed the same.
- Attack and defence setups (her, 3 Dec): the planner decides whether they share the joiners or the ratio, edits
  them and displays what they want: "we can have more variables or less variables". They do not belong to an
  alliance: both alliances rally on the castle, and when we hold it we swap, "if we swap, because sometimes we might
  attack with what we defend. Sometimes only the lead with the pets will use the defense ratio, and all the rest
  will use the attack."
- Later mockups (3 Dec, in a copy, never in the repo): plan on the left, attack and defence compact on the right;
  one row per wave with its leads side by side. Her verdict: "the best you've did so far", but "the plan is a bunch
  of names ... we are just gonna read a bunch of names", "it's still a fucking list of names". Also from her: leads
  show as picture and in-game name (as Invites); two counter waves must not look the same; who has pets in each
  round must follow one clear pattern; names not big. Still open: a plan that is not a list of names.
  Later drawings (3 Dec: a matrix of avatar bubbles, a castle with rings of rallies) were rejected: "We are only
  discussing a page layout that is easy to read for the user. That means that we can have 4 names one after another
  if they're not all big text in the same bubble that says nothing and only makes me look for a name in ... 4 by how
  many things that look the same." A plain page layout, no diagrams.
- Plan layout accepted (her "Ok", 3 Dec; the mockup she accepted, 1920 x 1080: screenshots branch
  svs/2026-12-03-plan-page-pc-mockup-accepted.png): plan on the
  left, Attack and Defence cards on the right as her mock. A section per time block: start time big, end time under
  it. Under it one row per rally, in landing order: a small icon and label (Main, Counter 1..n, Handover), then the
  leads as plain text, no bubbles or borders; the first name is the rally's main lead, in bold; colour shows only the
  alliance (main purple, counter blue). Pets: one paw icon in one colour after each lead popping them, "1h" after it
  when one hour is left. A handover can follow any counter wave; waves are added freely (5 or more). Swaps: one line
  at the top of the section, "At 14:00 Woody to counter, Lordy to main". Notes under the section. Only the current
  section has a background and a line on the left, with a red dot by its time; past sections dimmed; future plain.
  Reserves on one line at the bottom.
- Rally pictures (her, 4 Dec: "For defence rally, attack rally, and the bow for the handoff rally"): the sword for
  attack (Counter waves, the attack mark), the shield for defence, the bow for the Handover, in place of the drawn
  icons everywhere (battle-common.ts).
- Setup cards (her, 4 Dec): "use them for attack and defense, where we set the ratios": the crossed swords before the
  Attack title, the sun shield before Defence (by title). The first formation's ratio on the title's row, "not only on
  PC, in all cards"; an "or" formation keeps its own. The rally pictures have nothing behind them.
- Rules (her, 4 Dec): sections move up and down while editing ("I want to be able to move the sections from rules up
  and down"); Attack and Defence are icon choices ("we are gonna have rules about attacks ... maybe it's a rule to
  defend something"). The leads' attack and defence marks use the same two icons (visual-language.md).
- On the phone (her, 3 Dec): the same plan, with 2 tabs, one for the left side (the plan) and one for the right
  (the Attack and Defence cards), named "Plan" and "Ratio & joiners" (her, 3 Dec).
- Battle map, her pictures (3 Dec, screenshots branch): svs/2026-12-03-1005-sunfire-castle-1458.png (Sunfire Castle at
  X:599 Y:599 in 1458), svs/2026-12-03-1005-castle-zone-border-1458.png (the zone's red border), and her example
  her-pictures/svs/2026-12-03-castle-map-spots-example.jpg: an isometric grid, the castle in the middle, a turret on
  each side, alliance areas in colour, a player's name per 2x2 spot. She asked whether it can be built in the app
  so players can be added to the tiles.
- Map areas (her, 3 Dec): "The split can be made on every diagonal, my split was unusual because it was one alliance
  and then the rest of the state, but we should be able to add 2 or more alliances and select which tiles are for them".
- Map over time (her, 3 Dec): "on a timeline, someone might leave and someone else might come so they would swap
  places".
  The planners set when people swap spots, in 15-minute steps; the map shows a snapshot only at the times when a
  change exists (her, 3 Dec: "we only show snapshots when changes do exist").
- Battle map accepted (her "Yes", 3 Dec; mockup at her laptop size: screenshots branch
  svs/2026-12-03-battle-map-laptop-mockup-accepted.png; script tools/render/mockups/svs-battle-map.py). "Everything will be
  refined after it's built": build it, then refine, phone included. Pictures still to come from her: the castle and the
  section icons (location, battle, other).
- Nothing is between the turrets (her, 3 Dec): the whole square between the four turrets is empty, spots only outside
  it, so the map shows exactly what is available. Her example is followed as drawn: names on the spots, the areas
  coloured as she coloured them (deeper near the castle), nothing added.
- The areas will most likely be split at the corners (her, 3 Dec): the borders run from the turrets to the map's
  corners. The grid lines show on every spot, coloured ones too. "We want it to look game-like".
- The rules as she posts them (her Discord post, 23 May, screenshots branch her-pictures/svs/2026-05-23-rules-post-1060-vs-1175.png):
  a title with the SvS icon, "SvS RULES - <state> vs <state>"; sections LOCATION, BATTLE, OTHER, each with an icon; bullets
  with the key words in bold. Her words on my plain list (3 Dec): "yours look like shit"; follow her post.
- Rules, her decisions (3 Dec): no SvS logo in the title; "1458 vs <state>" in blue and red as on other pages
  (ours, theirs); she provides the pictures for the sections (location, battle, other). Not a fixed list: the planners
  add as many sections as they want, each a title with as many rules under it, and bold what they want ("these are
  going to be written"). Everything on the page is edited in place, the map included.
- Edited in place and live (her, 3 Dec): more than one person works on it at once; only those with the battle roles
  can edit. The site has no live updates yet and no battle roles yet (only named on page-plan.ts placeholders).
  Who edits (her, 3 Dec): "Only battle planners, the president can edit the rules": battle planners edit the plans and
  the map; the rules are edited by the president.
  The president is whoever the last Sunfire Castle result names as president (her, 3 Dec: "It's the president after
  the last sunfire castle"), matched by in-game ID to a signed-in account: never given by hand. The battle planner
  is the role kept as battle_manager, given on the Roles page.
  The player search for the plans and the map is the site's shared one (src/ui/player-search.ts): it already goes
  through every alliance's members list (all alliances' rosters of the state), and an in-game ID finds anyone else.
- Picking players (her, 3 Dec): few people will be on the site at first, so the planners pick from everyone in the
  state, not only those who answered the availability.
  Each alliance has its own members list on the site; the search goes through all of them and finds anyone (her, 3 Dec).
- Drafts and publishing (her, 3 Dec): players never see the changes live, only what is published. The battle roles
  work on drafts: a draft can be collaborative (2 or more people on it at once) or individual, so there can be 2 maps
  and 2 drafts to pick from; the final one is published and everyone else sees it. From when work starts until it is
  published, players are told it is a work in progress.
  Built (3 Dec; supabase/battle-drafts.sql, src/data/battle-drafts.ts): each battle has three parts drafted and
  published on their own: the plan, the map and the rules. A draft starts private, seen only by its maker, until they
  share it; then every battle role sees and edits it (her, 3 Dec: "maybe we can make the draft private until it's
  ready or we can chose to share, so we decide if we work by ourselves or collaborate"). Only the maker shares it or
  makes it private again. Publishing copies the draft: editing it afterwards
  changes nothing for players until it is published again. Each element of a draft is its own entry, so two people
  editing different elements never overwrite each other; changes arrive live. A new draft starts from the last
  published one of the same part. Each battle's published parts are kept.
- The map's snapshots sit at the top right, in the map's empty corner: "we are not making the map smaller to add labels"
  (her, 3 Dec).
- Battle map page layout (her, 3 Dec): the SvS rules on the left, the map on the right, taking more than half the space.
- Built (3 Dec, straight to live, her: "I need the entire SvS thing live"; fixes after): src/ui/battle-planning.ts (state,
  live changes, every edit), battle-plan.ts (Plan), battle-map.ts (Battle map and rules), battle-common.ts (drafts bar).
  Plan and map are for the next Sunfire Castle not over yet, so planning can start before the preparation days.
  Players see what is published, "Work in progress." once a draft exists, otherwise "No plan yet." The battle roles
  pick Published or a draft, start a new one (private; the first plan starts as 2h, 1h, 2h with a Main rally each and
  Attack and Defence with 4 joiners; the first rules from her 23 May post), share it, publish it, delete it (two taps).
  Editing is in place: leads added with the player search, a tap on a lead's name makes it the main lead, the paw
  cycles none, pets, 1h; heroes from src/data/hero-list.ts. Map: Players mode (tap a spot, put or swap a player, Lead,
  Empty, at the snapshot picked; "+ Time" adds a snapshot) and Areas mode (an area per alliance, a side given at
  once, spots tapped one by one). Rule icons are emoji until her pictures arrive.
- Her fixes (3 Dec, from the live page on her phone: "Things are unnecessarily big and not easy to fill in, all fonts
  seem too big, why are you not checking the sizes used in other pages, +Rally is actually a rally wave, the selection
  between main counter and handover are not even a popup, the map should be there at all times even if not set"):
  editing now follows notes/standards/editing.md: Edit swaps the same layout to the site's small glass boxes (svs-field)
  in the page's own sizes, Save goes back; "+ Wave"; a wave's kind, Earlier, Later and Delete in the site's pop-up pick,
  heroes, snapshot times, areas and rule icons too; times in the site's time box; the map is drawn even when empty.
- Her changes (3 Dec, 14:49 and 14:53), built:
  - Swaps are a lead going to another alliance, picked (lead from the player search, then the alliance), not text.
  - Lead heroes keep the state's generation: newest generation first, each infantry, lancer, marksman
    (src/data/hero-list.ts; Gen 15-17 classes not known yet, Gen 0 = epics). Joiners are typed and searched, limited
    to the state's generations and the epics.
  - Each lead shows two marks: pets (paw, 1h) and whether they start with attack or defence (drawn sword or shield).
  - The section's time is on top of the section, not in a column on the left. Main waves use the Sunfire Castle logo,
    counters the attack icon, drawn as the site's buttons are.
  - The page "Battle map" is named Rules and holds the rules and the map (her, 3 Dec: "you moved rules away from the
    battle map when I only said that should be named differently ... Let's make it at rules, and the location is
    there too for now"). The split into two pages was undone the same day.
  - Map areas are defined by the planners: "+ Area", tap spots to add or take them off, or add a whole side
    (North-West, North-East, South-East, South-West: the turrets as the game names them, North at the top); each held
    by an alliance typed in, or the opponent. Each side has 40 spots, the border spots shared out going round.
  - Rule icons drawn: pin (location), Sunfire Castle logo, battle (crossed swords), global (globe); the maker picks.
  - Waves and sections are dragged by their grip (a section keeps its length, the times follow the new order); on
    the map a player dragged onto another spot swaps places with whoever is there, at the time shown.
  - Choice tabs keep their place when another is picked (every page that uses them).
- Lead and junior lead (her, 3 Dec): "the people who will mostly be in these plans and first rows at castle, and they'll
  be the ones moving each time for buffs too". A state role, kind of: given by the battle people, on players, who need
  not be on the site ("it doesn't need them to be on the site for us to use them, or like mark who has to go where").
  Players who are on the site will later see what is for them by their role ("on your timeline, you have to go to
  this alliance to get this buff, or you are in this plan"): "that will be defined later" (Jira).
  Not set in Attendance (her, 3 Dec: "it's a role that carries for all events, so this is not an SvS thing. All events
  and forts and all of that"). Set on the State page, when it is designed (her, 3 Dec: "Somewhere on the state thing
  when we design it"); nothing built for it until then (Jira).
- A lead holds one row, in one wave at one time (her, 3 Dec): a player already in a wave of the same time block is
  not added; the words "<name> is already in <wave> at this time." show under that wave.
- A wave's leads fit on one line, with their pictures (her, 3 Dec: "They should be fitting in one row. And have the
  pictures too. We're wasting space on the left"): only the wave's icon on the left (a counter with its number); each
  lead a picture and name, the paw and attack/defence marks on the picture; on a phone the picture over the name.
- A setup is two rows (her, 3 Dec: "I said I want 3 heroes for the lead, one per each type and then the joiners, that's
  2 rows"): Leads, three slots infantry, lancer, marksman, each picked from its class only; Joiners, one row, each
  typed in its slot with the hero that can stand in under it.
- A setup holds one or more formations, "or" between them, each its own 3 leads, ratio and joiners (her, 3 Dec: "the
  leads that will use these 3 heroes will have this ratio and will have these 4 joiners. Others will use these other
  3 leads with this other formation and these other 4 joiners").
- Map areas each have their own colour from the start, held or not (her, 3 Dec: "If we have 4 areas, they have to be
  4 different colors, even if we don't assign one alliance to them. We might not want to assign alliances like that,
  only states"); an area is held by 1458, the opponent, or one of our alliances (then the alliance's colour).
  The opponent is red, 1458 blue (her, 3 Dec: "The opponent is red ofc, we're blue"); any area's colour can be picked
  by hand ("some of our alliances have the red colour"). The four sides are on their own row. An area's name stands on
  each side it holds, not once in the middle; the opponent's name is bigger.
- Editing a draft can be cancelled and deletes ask first (her, 3 Dec: "if I by mistake hit delete on a section ... I
  cannot cancel or undo ... I should be able to cancel all my changes and still have the latest draft. Can we be more
  careful with those delete buttons?"): Edit shows Cancel and Save, as everywhere on the site; Cancel puts back every
  part changed since Edit. Deleting a section, wave, setup, formation, area or draft asks in the site's pop-up
  (as main.ts removeAskMarkup); × on one lead, joiner or swap does not, Cancel undoes it.
- The page's own tabs (Plan / Ratio & joiners, Players / Areas) are drawn as the event panels' tabs in SvS's colour
  (her, 3 Dec: "those need to be more clear because they get lost"; "Tabs are fine, do that"): pageTabs in
  battle-common.ts.
- The battle map is not on the Plan page: "The rules and the map go separately" (her, 3 Dec). The Battle map page
  holds the map and the SvS rules.
- Designed for the computer too, and from the player's side (her, 3 Dec): a player needs the leads, the rally with
  priority (the lead with pets; maybe a note that the highest troops go to it) and the joiners' heroes to send. Her
  idea for the layout: 3 big sections, or by time, or left and right: the rallies, leads, schedule and pets on the
  left, the joiners on the right.

## Packs and special events schedule

- SvS shop (Roxanne, 29 Nov): "Merge winner and everyone shop, keep the special format for the winner items". One grid;
  the items only the winner may buy come first, each in a gold card with a crown on top as in the game, with the game's
  line "Only the State of Power winner can purchase the exclusive items" on hover. A shop row marked section
  "exclusive" is drawn this way on any shop. Drawn after her screenshot of the winner's shop: bright orange cards, the
  crown standing on the top edge, "Exclusive Item" under it.
- SvS shop colours (Roxanne, 29 Nov): "The normal ones are blue. We have to much red tint, we'll keep that for
  valeria's". The State of Power Shop's cards are blue (SHOP_COLORS); the extra item Valeria's Radiant Honor adds keeps
  the event's own blue-to-red colours. The shop is paid in Sunfire Tokens.
- Valeria's shop items (Roxanne, 29 Nov, asked whether to add the Lv. 6 and Lv. 10 items without a price until a
  screenshot: "Yes. And I'll send a ss later"). All three show in the red-tinted card; an unknown price shows "?".
- SvS Rules (Roxanne, 29 Nov: "Yes" to the Rules tab written from her Rules screenshots): Overview, Matchmaking,
  Preparation, Battle, Winning, Presidents, Field Triage, Other rules; every SvS phase panel shows the whole event's rules.

## Preparation page (title appointments), on the preview

- Brings her old "SvS Appointments Form" (sheet "1060_SVS Prep") onto the site, under SvS > Preparation (src/ui/svs-prep.ts).
- The buffs are the state buffs: the President's skills (her, 23 Dec 19:48: "Yes, those are the state buffs I was talking
  about"). Mercantilism +10% construction speed, Research Advancement +10% research speed, Mobilize +30% training speed,
  all State Chiefs for 24 hours (her President Skills screenshot). R4s set the day of each with the gear; Construction and
  Research may share a day, Training stays on Thursday.
- Titles: Vice President for Construction and Research; Minister of Education for Training, Vice President for the overflow.
  Her pictures: public/images/titles, public/images/president-skills.
- Points: speedup minutes x 30 + FC x 2,000 + RFC x 30,000 + FCS x 1,000, each item counted once; no Normal / Helios /
  Exalted (her, 24 Dec 03:28: "It's only about how many of those items they use"). Training: troops x points per tier (T10 60, T11 75, T12 94), a troop's
  time = original / (1 + training speed + title buff), promotions first up to the troops to promote; exact, only the total
  rounded; the promotions' points shown on their own (her, 24 Dec 03:33). Open: whether Mobilize's +30% adds to the
  training speed players enter.
- Her decisions of 24 Dec 03:28-03:40: the banner "State buffs" at the left, the days centred, each day once with its
  buffs. Players apply without filling anything in; their application follows what they type, and opens under the spot
  they applied for. No steps, no Taking part switch: everything at once, speeds on one line, items on the next, "days"
  inside the box. One way to place: R4s open a spot and confirm; Add appointment (player search, title, day when the
  title has two, time) is for anyone who did not apply. After a spot is confirmed, R4s still see how many applied when
  more than one, faint. Every list header three lines, the title picture as tall as them. Lists on 4 columns, on 3 only
  with four lists. Each buff day its colour from its skill picture, shared by its card and lists. The computer first;
  the phone follows.

### Preparation: her needs, checked before every picture (24 Dec 04:38)

Every change is checked line by line against this list before it is shown; a line that fails is fixed or said.
- Buff schedule: an announcement, apart from the application, no box; dead centre; "Buff schedule" at the left, bigger,
  centred with the buffs; one thin line under; each day once, written in front of its buffs; weekday and date two pieces.
- Settings (gear, R4s): the day of each buff (Construction and Research Monday or Tuesday, Training Thursday); Training day
  Vice President on/off.
- The application card per day keeps what she asked after the form (04:40: "If you're just gonna copy the form I already
  had and ignore everything I said after that, how is it gonna be helpful"): times are picked with Apply on the lists, not
  in the card. Missing from her form, open: the title it is for, seeing that it is saved. No steps. A player can skip a day. Speeds on one line, items
  on the next; "days" inside the box; general speedups every day; Training: speed %, troops to promote, promotion points
  on their own; no Normal/Helios/Exalted, no Training/Promotion/Both, no troop tier text.
- Players can apply with nothing filled in; their application follows what they type; it opens under the spot they
  applied for.
- Lists as the game's appointments: half-hour spots, Apply on each, R4s open a spot and confirm one of those who applied.
  Header 3 lines, same height on every list, the picture as tall as the 3 lines; the Vice President's Construction and
  Research on Monday and Tuesday. Applicant count for R4s only, a circle at the right; once confirmed, faint, when more than
  one. No names for players until confirmed. Lists on 4 columns, 3 only with four lists (open: "4 is too wide").
- Add appointment (R4s), once for the page: player search, title, the day when the title has two, the time.
- No empty space on the page (no L under short cards; no big card with nothing in it).
- Estimates only from what a player can actually do with what he has (open: the calculator).
- Colours: heads blue as at the start, cards at most a hint of red, rows alternating, neutral. No day colours.
- Buttons look like buttons; readable text, not grey; no extra rows, labels or lines she did not ask for.
- The computer first; the phone follows. Never move what is established without her okay.
