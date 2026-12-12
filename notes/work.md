# Work: in progress and waiting on Roxanne

Only what is in progress now and what waits on her, a few lines each. Detail lives in the event's notes/events file;
done work is in git log; every other open item, idea, bug and question is a Jira ticket (project WSH). Update this
file whenever something here changes. She tells you what to do next; do only that.

## In progress

- The way we work (12 Dec 16:11, her): CLAUDE.md and Claude's notes about her are to be reviewed and fixed in a new chat,
  against notes/mistakes.md (11 and 12 Dec). The 12 Dec rewrite of CLAUDE.md is not accepted by her.
- Frostdragon Tyrant, on the preview (not live): tabs Schedule / Line-up / Info (phone also Map). Schedule on a computer:
  timeline columns 1-5, instructions 6-10, Attack/Defence cards then the map 11-16. Instructions = the rules' items
  (icon, title, points), part 'tyrant-plan', Draft 1 in the database holds her points (she is editing it). Map: only the
  playing alliances, another state's tag + number, colours, pin under ours. Test slider steps through phases.
  Open: on the phone the Attack/Defence cards show nowhere; the phone layout has edge problems (Line-up fixed 15:55; she
  wants the phone fixed in another chat); icons: she will say which go where.
- Trial admin (live and preview, 12 Dec): Discord "ice2thecore" sees all an admin sees, saves nothing
  (src/data/trial-sandbox.ts, supabase/trial-admin.sql).
- The preview (her, 8 Dec, on her "yes"): the site's address + /preview/, from the preview branch; site changes go
  there first and reach users only when she says to release (CLAUDE.md, "The preview and releasing"). Set up 8 Dec.
  The preview has a small "PREVIEW" tab above the logo (her yes, 8 Dec; only the preview shows it): on the preview
  branch, not released. Her phone opens the preview link inside the installed app, which has no address bar.
  For her to check: that the preview opens and that she is signed in there (same address, so the sign-in is shared;
  if signing in on the preview lands on the live site, the preview's address has to be added to Supabase's allowed
  return addresses).
- Christmas event (her, 4 Dec): live; detail in notes/events/christmas.md. Live 5-7 Dec: the tab band and its
  "header" card on Christmas and Harvests (tabBand in event-types.json; no shine on the tab pictures; the Timeline tab
  shows the calendar picture); her review fixes (the tab row keeps its place; timeline rows with an arrow open from
  their words, one at a time; the pop-up in each event's colour; sock numbers on the red; Magic Rings on one line;
  Holiday Greetings centred, labels white and a size up; mission rewards as 30 px item tiles on her one-line rows,
  accepted "for now"); King of the Frost's daily rankings the same as Meadows' (her, 7 Dec); Christmas Symphony in the
  game's order, its four missing icons cut from her screenshot; all 19 Symphony mission icons are vectors
  (public/images/festival/missions/*.svg; tools/images/cut-mission-icons.py then trace-mission-icons.py).
  Waiting on her: her Christmas screenshots on the screenshots branch (she pushes in batches with the loop of 6 Dec).
  With them: check the 23 items matched by look (data/captures/christmas.md, 6 Dec), match the 1h speedup of unseen
  kind and the two gold chests, find the shovel, snowflake points, snow globe and Aurora Express (then ask her for
  their pictures). The emi-wos video (a guide) was never processed; she decides how to send it.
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
  Waiting for the screenshots branch (busy with her push, 5 Dec): her two pack logos of 5 Dec,
  2026-12-05-winters-marvel-logo.jpg and -dream-workshop-logo.jpg, to add under her-pictures/christmas/ (kept in
  Claude's workspace, /home/claude/pending-her-pictures; she has them too).
- All her screenshots (her, 4 Dec: her ~4,000 phone screenshots, "we're still missing a bunch of them"): she shrinks
  them with tools/images/shrink-screenshots.py (tested 4 Dec: 1.3 MB -> 133 KB, OCR and matcher read them the same)
  and pushes them to the screenshots branch, folder phone/. Then scripts comb them: OCR for text, the matcher for
  items; facts into the database as usual. Then the branch is deleted (CLAUDE.md).

- What a guest sees (her, 7 Dec: "the site is public"): calendar with only the event info and packs (no state
  times, legions or results); Fortress only the week/season rewards, no alliance attached; Transfers only the
  timeline; no current event (SvS, Tyrant, TAL); State without leaderboards; no My alliance; no Map. Database
  done 7 Dec on her yes (supabase/access-guests.sql); the pages 7 Dec (shell.ts forGuests: Calendar, Fortress
  Phase and Season with no alliance, Transfers Timeline, State Overview without the SvS/Sunfire history).
  Signed in without a linked 1458 account counts as a guest on the pages (seesAsGuest, auth.ts); the day card asks
  guests to sign in, and them to link their account. Database the same on her yes (7 Dec): only is_state_member()
  reads what guests can't.
- Step head and Fortress Phase (7 Dec), live 7 Dec (standards: site.md, "Moving through dates"). Fortress Phase:
  three cards on a computer, a deep purple head band, the pin marks the phase being played, the way-back tab under the
  arrows. Live it does not keep its ratios on other screens; the fix (one unit,
  --tile in fortress.css) is on branch site-scale (commit dc46328, made before the 8 Dec size rule): to bring over on her yes. Still to look at: the Ranges view with dates taller than the screen.
- The frame for every page (her, 7 Dec, set in stone): notes/standards/layout.md holds what she decided, in her words.
  Steps 1 to 4 built 7 Dec (her: "it's time for you to build what we have ... transfers, forts, calendar"), computer
  only, the phone as it was: the frame in tokens.css (1rem from the window, --edge, --gutter, --column, --main-area,
  --side-panel) and shell.css (top bar full width, the rows under it, every row control the calendar's size, the
  round arrows in the edges, the way-back tab); Calendar and Invites 8+3, Records in halves, Timeline 6 dates with the
  even fade, Fortress Phase a carousel, Fortress Season and Rewards one page at 7+4 (seasonPlanPage; the panels zoom by
  --frame-zoom, set in main.ts). Every other page only moved into the frame, its content the same (checked with
  tools/render/page-geometry.py, row-audit.py, scroll-audit.py before and after).
  Invites her way built 7 Dec too (layout.md "Invites on a computer"; Claude had left it out as "not accepted", her:
  "I want all the changes we made today ... All of them"): Add and Edit in the tabs row, the date in the side card,
  the lists as tables with bands, one view for a row, the side card in her order.
  Claude's calls in the build, for her to check: Invites' way back to the current transfer under the left arrow (no
  row above the lists for the pin); while editing, Invites' rows keep their editing layout; Invites and Records fill
  the window to the frame's bottom; Phase's cards 1rem apart (were 18px); on a computer the Rewards tab is hidden (it
  is the Season page); the row controls' icons grow with their text.
  5. Fortress Season's plans built 8 Dec (her yes to the table; plans for no season and generic places the same day,
     notes/pages/fortress.md): supabase/fort-drafts.sql (fort_drafts, applied),
     src/data/fort-drafts.ts; on a computer the SvS drafts bar in Season's title row, editing a draft with dropdowns,
     Publish and Delete asking first; Publish and editing change only the phases not played yet (the phase being
     played still changes until the lock moment is decided). Still the old way: the phone's Season editing and the
     Phase page's editing write straight to what everyone sees.
  6. Fortress Phase taller with the leads' buffs card, live 8 Dec on her "ok, it looks good" (notes/pages/fortress.md,
     "Phase taller"). Leads seeded in rally_leads from Labyrinth (4 main, 5 junior) on her yes.
     The Fortress tabs read "Phase N" / "Season N" (live 8 Dec).
  IN PROGRESS (8 Dec): her UI review, notes/pages/ui-review-8dec.md. "These 3 things" are the three screens (phone,
  laptop, monitor), not three pages. Her: "our design lost a lot of quality lately"; "It's not one size fits all ...
  maybe we have to increase a little but not too much"; she sent Claude to Bootstrap and asked whether the site can
  use it. Cause found in the code: the frame and the row controls grow with the window (rem) while tabs and almost all
  card text are fixed pixels; 12 different screen-width switches in the styles. Shown to her, a trial in a copy
  (tools/render/bootstrap-frame-trial.css with frame-shots.py; made-up fort holders: add-test-forts.py): sizes as
  designed, the page in Bootstrap's frame (12 columns, 8 + 4, centred container), Invites, Fortress and Calendar on
  the laptop, Invites on the monitor as it comes and one size step bigger. Nothing built in the site, nothing
  decided, except: on the monitor she chose one size step bigger ("3.") over the frame as it comes. Also shown:
  Invites with Bootstrap's own tabs, buttons and tables (bootstrap-look-trial.js); she asked for it ("I want to see
  if we can find one that already has this figured out"). Her answer: "I definitely don't like how it looks. I like the art design better, and I like to change
  the design": her own look stays; no Bootstrap or kit look (Tabler, AdminLTE, CoreUI were named, not shown). Her real goal (8 Dec): not the 9 points but "on every new page I have to do 3 designs at least": one design for the
  phone and one for the desktop, the desktop resizing "but also not in that absurd way that it did before. Like, we
  don't want everything to just grow and look huge". Her "Yes" (8 Dec) to: her look, Bootstrap's grid for the
  arrangement, sizes that stay the same, and one size rule of ours for the steps (the monitor one step bigger); told
  her the size rule is not Bootstrap's and needs the fixed pixel sizes written in one unit first (a script, not
  done). Tablets and smaller laptops: the PC design one step smaller (her "Yes on both", 8 Dec). Open: where each
  step starts and its factor, the page's width (the trial used 1440, Bootstrap's own 1320 cut the Invites and
  Season tables), the top bar (full window or with the page), Fortress Phase's side cards cut in the trial: each
  to decide with her from pictures; she has never seen a tablet or a smaller laptop. LIVE 8 Dec on her "yes" (built on the
  branch one-size-rule, merged; the GitHub build passed): every size in rem (tools/css/px-to-rem.py),
  the size rule and the frame in src/ui/tokens.css, the decisions in notes/standards/layout.md ("8 Dec"). Checked:
  the phone is the same pixel for pixel on 11 pages; the laptop is the same as the pictures she saw; nothing new
  sticks out or is cut on any page; the monitor, a smaller laptop (1366 wide) and a tablet (1024 wide) show the
  computer design a step bigger or smaller. Shown to her: a smaller laptop, a tablet, Transfers Timeline. Claude's
  values to confirm: the monitor step from 2200 wide; smaller windows shrink "to fit", not by one fixed step. Bootstrap's
  grid file is not in the site yet (pages' markup moves onto its classes page by page, later; told her it is a
  clean-up for consistency, nothing on screen depends on it). She checks the live site on her phone, laptop and
  monitor. NEXT: the review's 9 points, each fixed once at the one size, and its open question on the calendar's
  way back; then the top bar's width, Fortress Phase's side cards cut on the laptop. The review's 9 points and its open question on the
  calendar's way back come after.
  LIVE 10 Dec 20:45 on her "this is perfect. I want this look live": the SvS castle map at the game's angle (tiles
  1.56 wide to 1 tall), her ground texture over the whole rectangle, areas light over it, the castle's ground darker,
  her turret on the 4 corners and her castle half the square's width in the middle, none covering a name spot
  (battle-map.ts; pictures public/images/map/, originals her-pictures/map/; preview tool tools/render/castle-map/).
  Still to come from her: the other turrets; the dark scorched ground (Claude proposed drawing it in code).
  LIVE 11 Dec 04:30 (map-names-fit merged): the map on columns 5 to 16, as tall as the window (rules on 1 to 4);
  nothing on the opponent's side (no players, no "Opponent" labels); names white, heavy, centred on their spot with no
  box and no black (her: "I think I might have to forbid you to use black"), each as big as its spot allows,
  decoration dropped (mapWords in plain-name.ts: Ace), every real word kept (DVL Baby, BosS Tiger on two lines), never
  cut with "…". A name too long for one line shows the player's nickname: table player_nicknames
  (supabase/player-nicknames.sql, on her yes 11 Dec), set on the profile by battle planners (her: "Whomever can do the
  planning and put people on the map"). Without a nickname a long single word shows whole, smaller.
  LIVE 11 Dec 04:40: the map zooms and drags like a map on the web (src/ui/map-pan-zoom.ts, shared by any SVG map
  with data-pan-key and data-base-view, for her alliance map planner too): wheel or pinch zooms around the point,
  double tap zooms in, a drag moves it; whole map to 4 times closer, never dragged off; the view stays across redraws;
  in edit, dragging a name still moves the player. Names grow with the zoom (fitMapNames reads the view box).
  LIVE 11 Dec 05:00: nicknames also set on the map, next to the player on the spot picked ("Add nickname", written as
  Lead and Empty are), one element with the profile's (nickname-field.ts); the player search finds a nickname and
  shows it after the name. The map framed as the cards (radius, shadow) with a stronger edge (white 28%, her "a little
  stronger"); its height fitted to the room under it on the page (fitMapHeight), so the edit tools never push it off.
  LIVE 11 Dec 06:20 (map-editor merged): the map always on columns 5 to 16, the same size editing or not; the rules in
  a card as tall as the map; the map's tools over its top (a darker band in the page's colour), both drafts rows at the
  same height; the drafts row as Fortress's (the name in a pick, typed in place while editing, Cancel undoes it; Edit,
  Private, Publish, Delete on the same row, the name ends in "..." first); Private a choice with the lock (Fortress
  too); the spot's card: picture, name, nickname, Swap in, Lead tick box, Remove from spot, a cross to close. Rules in
  notes/standards/maps.md.
  NEXT, her map (notes/pages/map.md): she explains it; nothing built before that.
  WHERE IT STANDS, end of the chat of 10 Dec, 18:50 (read this first; the blocks under it are older).
  LIVE 10 Dec evening (straight to the site): SvS Battle plan sections lit only on battle day; FDT availability asked from a
  week before the run, the pop-up's top line and corner in the event's top-bar colour (tokens.css, .av-box[data-event]);
  Tyrant Roster (attendance + one 4-column list per alliance, combatants 60 over fillers 40, tag + C/F picks per row);
  ICE added as an alliance (main state alliance); events' names on the top bar in one pattern. Loading (her, 18:26:
  "Load them in the background"): src/data/kept-reads.ts keeps each read on the device per person (0.4 MB a read, 2 MB in
  all) and shows it at once while reading again; an open event reads every tab at once (warmEvent in main.ts); a battle
  under way is read 1.5 s after the site opens; the Plan reads its parts side by side; background reads draw once a frame.
  TanStack Query was proposed but cannot be added (npm cannot install here, the build runs npm ci on the lock file).
  Tapping a player's picture or name on Members, Attendance and the Tyrant rosters opens their profile, the same one
  Invites opens (profileOpener in player-profile.ts, shownProfile in main.ts); the ID still copies.
  Officer Project 9-10 Dec saved as the Essence Stone version (her word).
  LIVE 10 Dec 19:2x (her: "Right now, all the work we do goes live"), accepted 19:10: the Tyrant Roster on a computer. Attendance's
  columns Player | Troops | Labyrinth | UTC | Alliance | Role (an alliance pick, ICE by default, and Combatant/Filler
  in full words); sorted by UTC, the longest there first; with two alliances 9 + 3.5 + 3.5 of the 16 columns, with one
  centred; Attendance's spare room shared between its columns; no × on the alliance cards (never approved).
  Still open: the Roster's phone layout.
  LIVE 10 Dec 19:47 on her word ("I still don't like it. But push this one"): My Alliance on a computer, Times and
  Members as one page (alliance cards 4 columns left, member cards 3 columns each, 4 a row); the member card is to be
  redesigned with her (picture, name, ID, power, troops; no wrapping); the working copy holds it in main.ts (alliance-merged), alliance-page.ts,
  alliance-page.css, tokens.css; kept on branch my-alliance-merged (from main, 10 Dec), merged once she says.
  Waiting on her: who picks the Tyrant roster (battle managers only now; R4s not); phone layouts of SvS Battle and the
  Tyrant Roster (Claude's calls); birthday / local time / play times on member cards (discussed, not decided).
  NEXT: Frostdragon Tyrant Plan & Rules as one page (formations, guidelines, instructions, target, maybe a tyrant map);
  then the Tyrant Tuesday/Thursday flow she was describing (in the alliance by Tuesday reset, again Thursday; a snapshot
  of the state alliance 2 minutes before reset; those who can't attend help raise power); then the live maps.
  WHERE IT STANDS, end of the chat of 10 Dec, 14:10.
  RELEASED 10 Dec: everything that was on the preview (profile, Player info, tile outline, Fortress Season on the
  phone), and the Timeline speed fix (layout-predictions.ts placeSnapMarks read each date's place between adding
  marks: 40 full layouts, 2.7 s; now 0.8 s, timed in her Chrome on the real data). main and preview are equal.
  Still slow-ish: Timeline and Invites about 0.8 s (Timeline is about 21,000 elements, every range of 40 dates).
  Nothing in progress; next is hers to say.
  10 Dec, afternoon (straight to the live site, her: the preview "is something i ask for"): R4s plan forts and
  Season drafts; Ace becomes admin when he links 178408442; the Timeline opens on the current transfer until its swap;
  Transfers on the 18 columns (layout.md). Guests see State's Alliances with the alliances' times (her yes;
  supabase/guests-read-alliance-times.sql); a guest's calendar still has no alliance times. The Timeline has no faded
  dates at its edges on the phone either. The way back is one 4.5rem pill everywhere, phone included.
  Event switching: admins, owner and R4s have SvS, Tyrant and TAL as their own tabs in the top bar, in time order, the
  ones not running now a little dim (her, 15:44: "just add the 3 events on the top bar for them"; the arrows and swipe
  of 15:29 taken out); everyone else sees only the current event. Side by side, Attendance and Plan keep the last SvS
  until the next matchmaking (her, 10 Dec). SvS on the 18 columns, LIVE 10 Dec (straight to
  the site, her word): tabs Side by side, Battle, Rules (layout.md "SvS on the 18 columns"); Battle: all three in cards, 5 | 6 | 5
  (her "push it", 17:01); on the phone Claude's call, Attendance | Plan | Formations, one part at a time, for her to check.
  Frostdragon Tyrant: Roster page live 10 Dec (notes/events/frostdragon-tyrant.md, "Roster page"). NEXT: its Plan and
  Rules as one page. Still on the 12 columns: State's Results and Leaderboards, the rest.
  10 Dec, 13:30:
  PROFILE is on the preview (her: "The profile is the profile on the preview"), merged from profile-design.
  Since 04:30, on the preview: hero cards carry the 52 widget pictures (public/images/heroes/widgets/, trimmed with
  tools/images/trim-transparent.py), widget name on 2 rows + "Lv. N" under it; on the phone stars on the name's row
  (name shrinks to fit), widget 4rem; Leaderboards names wrap to 2 lines, kept aligned (subgrid); folds keep equal
  gaps; "Add foundry power" no longer cut. Player info shows and is editable on her own character: site pick lists
  only (never native), time zone (from the device first), birthday day + month, languages from a list, play times in
  half hours (weekdays / weekend, can / ideal); Edit, Cancel, Save in the title row with their words, as Troops.
  Database (her yes, live): refresh order mains, alts, others, farms (supabase/refresh-order-and-current-state-ranks.sql);
  state ranks only from the player's current state; game_accounts time_zone, birthday ('MM-DD'), languages,
  preferred_times (supabase/player-details.sql; readable by everyone, so a birthday is public, told her).
  Pictures: her-pictures/heroes/ on the screenshots branch holds heroes-all-wos-wiki (596) and gen18 (Aisha, Jordan,
  Nikola + 27 hero-source files, still to name).
  Fortress Season on the phone: her note to fix it (e.g. "Phase 1" on one line) was on branch season-phone, never
  pushed, lost. Her words again, 10 Dec 13:24: "We're displaying the season at the top, so no need for the season
  thingy" (the SEASON 16 row with arrows goes); Edit sits on the phone where it does on the other pages; seasons
  change by swiping left and right, "and have the button that we also added on the other ones to go back to the
  current season"; "The dates, if anything, can sit under season 16 under the thing, and that should scroll up too".
  Built 10 Dec on branch season-phone-2, her yes; RELEASED 10 Dec 13:47 with everything on the preview (profile, Player info, tiles).
  Fixed 10 Dec 20:05 (her: "Nothing should be stuck on update"): "Updating" shows only for the 10 minutes the site
  retries (stillUpdating in player-profile.ts, accounts and Admin > Compare); the database keeps asking hourly after that. (Her foundry
  power is empty because she did not enter it, her 10 Dec: not a problem.)
  WHERE IT STANDS, night of 10 Dec, 04:30.
  Tile amounts: outline 0.15em, kept clear of the border: on the preview, her "perfect".
  PROFILE on branch profile-design (since merged into the preview): built from the trial and changed with
  her the same night: columns 1-4 Player + Troops, 6-11 Leaderboards + Labyrinth stages, Arena team from mid 12 to 16;
  hero cards plain glass with a 1px border in the troop colour (her colours: green, blue, gold), as wide as their
  content, gear 3.5rem; on the phone the same card a size smaller (zoom 0.75), full width; mastery level ("Lv.11") in
  the game's yellow; widget names on two lines (one-word names split: Dragon / Slayer); no alliance badge for now
  (her: she adds it when she knows where); on the phone Player, Troops, Leaderboards fold open/closed (Arena closed at
  first); Player icons in the site's stroke style. All of it saved on the branch.
  Player section reads time_zone, birthday, languages, preferred_times from game_accounts: the database fields do not
  exist yet (asked her, no answer yet), so it is hidden for real players.
  Widget and skill pictures (WOS Wiki, guide pictures): her Downloads got widgets-wos-wiki.zip (32 widgets,
  widget-<hero>-<id>.png; none on the wiki for Edith, Gwen, Lynn) and hero-skills-wos-wiki.zip (320: per hero
  exploration-1..3, expedition-1..3, widget-exploration, widget-expedition; Blanchette, Cloris, Freya, Gwen, Ling Xue
  missing). She adds them to the screenshots branch under her-pictures/heroes/; then they go into the hero cards.
  Screenshots: all 5,634 Drive screenshots shrunk on the screenshots branch (drive/), pushed with
  tools/git/push-in-batches.ps1 (written 10 Dec: batches, UTF-8 names, names through a file). Her "drive images"
  originals stay off Git (.git/info/exclude on her PC).
  ON THE PREVIEW (last commit aab8215): packs at most 4 per line; the skill level as hexagon pictures with the digit
  centred (public/images/troops/skill-0..3.svg, made by tools/images/make-skill-hexagons.py); the 12 gear pictures
  (public/images/gear/<troop>-<slot>.png), infantry belt and marksmen goggles cleaned with
  tools/images/clear-light-edge.py. Only pages on the 18 columns count as settled (her, 10 Dec).
  PROFILE, being designed (NOT accepted, nothing of it on the preview): the code started on branch profile-design
  (skill picked like the account kind, exalted and widget level rows removed). The trial design is a layer over the
  built site: tools/render/profile-trial/ (profile-trial.css + .js; shooters: profile-trial-shots.py with the 18-column
  overlay, profile-trial-clean.py without, profile-trial-shots-phone.py, arena-col.py for the Arena column, one-card.py).
  Her decisions: order Player, Troops, Arena team, Leaderboards (Labyrinth stages under the leaderboards, 3 per row,
  not stretched); Arena team in the right 4 columns, hero cards one under another, all 5 fit the laptop screen, no
  outer card; on the phone Arena team collapsible, title on the left, one hero card at a time. Header: text never taller
  than the picture, alliance logo placed sensibly (not inline with the ID, not floating), honours (President) not in
  the header. Player section: time zone, birthday, languages in 3 columns, preferred times under them. Hero card:
  the hero's cut picture uncropped on the orange square, gear on both sides in the site's own reward tile; left: name
  big UPPERCASE, level fancy, the site's stars bigger (missing parts grey), the widget with its name UPPERCASE on 2
  rows; card colour from her gear pictures (infantry #7FAC63 from the boots, lancer #59BCD4 from the glove, marksmen
  #F6C945 from the belt triangle) running into a lighter white-mixed version of itself, never flat or dark. Her
  last look (10 Dec): "Everything else seems to be okay" after the belt and goggles fix.
  NEXT, her request of 10 Dec: the shared tile amount text (.tile-qty, e.g. "8K", "Lv.13"): its black outline is too
  thick, half of it, and never cut by the tile's border. It is every reward tile on the site (she knows). Then the
  profile built properly from the trial onto profile-design, shown, merged into preview on her yes.
  Then the rest of her 17:48 note: picture opens the profile everywhere with no arrow; the link mark.
  Open questions to her: whether Chrome downloads the four widget pictures (WOS wiki) to her Downloads; how she pushed
  the Warhymn screenshots (never reached GitHub); where honours go; when the next expedition week is (to compare the
  Arena team with her main's exploration team 50044, 50047, 50049, 50048, 50046).
  Decided, not built: preferred times (weekday and weekend answers, ideal inside can-do) on a State Statistics tab for
  R4s and R5s; time zone filled from the device, shown as an offset only; languages on the profile; results on the
  profile without an empty look for players with none.

  WHERE IT STANDS, end of the chat of 9 Dec (the detail is right under this block and further down, under 9 Dec).
  Everything built on 9 Dec is ON THE PREVIEW (last commit 0774a29), nothing released except the six logo pictures,
  which are live with their names saved. Only the phone's Season view is not on the preview (branch season-phone,
  not accepted).
  How she works, learned again on 9 Dec: what she asks to be built goes to the preview at once, she checks it
  there; when she points at a problem, bring a drawn proposal, not a decision and not an open question; read the
  standard (notes/standards) before proposing anything it covers; show the element asked about, not a whole page.
  ON THE PREVIEW from 9 Dec: the State page (Alliances with every alliance's card, Results, Leaderboards tabs); tabs,
  titles and cards starting on column 1; Fortress Season (one table, centred when nothing is published, drafts'
  pick in the site's style, draft names typed in place and written by Save, 1ST / TAG turning tags into places,
  academies shown as themselves, pills without arrows, the lowest rows opening their choices upward); Invites (a
  player already in 1458 reads Transferred with the alliance they joined; the Not ready status, Over cap in
  orange, four statuses on the card's first row, all numbers white); troops (a skill level only when one is set).
  NOT CONFIRMED BY HER YET: that changing tags in Season's Edit now works for her; the logos as they show live;
  setting Not ready on the preview.
  NOT BUILT YET, in her order of asking:
  1. Her note of 17:48: the profile (the exalted / skill level row goes, the widget level goes, the skill picked
     with the account kind's pick); a member's picture opens their profile everywhere, no arrow; the link mark for
     people with a linked account.
  2. Draft names typed in place for the battle plan's drafts too (Fortress has it).
  3. The published fort plan shown by its draft's name: the database must remember which draft was published
     (a new column: her yes still needed).
  4. Asked, no answer yet: the eight places' pickers as the site's pop-up; the long alliance names cut with "..."
     and JSV's tag colour on the State cards.
  5. The 18 columns: State's Results and Leaderboards, then the other pages, each shown to her first.
     Her, 20:07 (9 Dec): "only those at 18 columns are ok since that's what we're using now": only the pages on the
     18 columns (Calendar, Fortress, State's Alliances) are settled; every page still on the 12 columns (Invites,
     Records and the rest) is not, whatever was settled for it before. Measured on her laptop window (1864): the
     18-column pages start at 105, Invites and Records at 224 (their 12-column column 1).
  6. Asked 19:56 to 20:00 (her question: "what's wrong with the packs with 5 on a row? do we need to make 4 the max
     and show 3 rows?"): only packs of exactly 5 and of 10 have 5 to a line (event-panel.ts perLine), and on the
     phone they are the only cards with the limit and price under the items. With 4 the max: 10 is 4, 4, 2 and 5 is
     3 and 2, price on the right on every card. ASKED, no answer yet: is the price under the items her problem.
  ON THE PREVIEW 22:08 (9 Dec): packs at most 4 on a line (her "ok, do it" to the drawing; 5 is 3 and 2, 10 is 4, 4, 2).
  ON THE PREVIEW 22:30: the skill hexagon is four pictures, public/images/troops/skill-0..3.svg, drawn by
  tools/images/make-skill-hexagons.py with the digit as a shape in the exact middle (her, 22:15: "create those
  graphics and just add those tiny logos"); measured centred on the profile, phone and laptop. Replaces the drawn
  hexagon and the text-box trim of 22:20 (Firefox had no trim).
  PROFILE, her 22:09 after the pictures: she likes the skill picked with the Lvl. line; "I need us to be able to
  expand the arena team with the gear for each hero. So actually, let's figure out first how we're gonna split this
  page." NEXT: settle the page's split with her (the heroes' gear first), then build.
  PROFILE LAYOUT, her 22:25 (after the profile on the 18 columns, 22:21): "the arena team in its own card, probably on
  the right": each hero a row, top to bottom, "with the 4 gears and the widget"; on the left troops (3), leaderboards
  "3 per row" (3 rows), Labyrinth stages 3 per row (2 rows), top to bottom. New on the profile: their time zone
  ("select a time zone or just tell us a country"), their birthday "with or without the date", and she asked what
  else a profile usually has. Checked (database, 9 Dec): 3,832 heroes of 775 players; every hero has its widget
  (exclusive_gear: name, level; 2,909 above 0); 3,358 have all 4 gear pieces (slot Helmet / Gloves / Armor / Boots,
  name, quality common to mythic, enhancement_level, refine_level, gear_level, red); no gear pictures in the data.
  accounts already has display_timezone and language (text), not used by the site.
  HERO GEAR as the game shows it, matched 9 Dec on her main "Roxanne °" (her pictures of Ligeia, Hervor, Karol, on the
  screenshots branch heroes/, against the game data of the same day, every piece matching): the number on the gear
  is enhancement_level, minus 100 on a red piece (e200 shows +100, e179 +79, e139 +39); "Lv." under it is
  refine_level; the widget's +10 is exclusive_gear_level. Badge colours seen: +100 red, +99 orange, +79 purple,
  +59 blue, +39 green. Tiles: red (red pieces), orange, purple. Each piece has its troop class icon at its corner.
  Experts (her question 00:09, 10 Dec): not in our game data (no expert field anywhere); asked the service once with
  include=base,experts for her main: it answered base only (869 characters), so "experts" is not one of its includes.
  Arena modes (her 00:12-00:20, 10 Dec): Arena now has expedition and exploration weeks; this week is "exploration with
  5 heroes". The service names no mode; daily copies hold one day per player, so nothing to compare yet. Her main's
  team as read 9 Dec (exploration week), positions 1-5: 50044, 50047, 50049, 50048, 50046. In the expedition week,
  read her main again and compare.
  Time zone (Claude's proposal 22:28, her "Yes" 22:29): filled in by itself from their device, shown to others only
  as the offset (UTC+2, UTC+3 in summer by itself), never a country; they can set it themselves as an offset with
  "the time changes in summer". Her 22:29: add the languages they speak; "this is not a dating site, but I do want
  to hold personal information. I'm not sure what's relevant" (no Discord or "about me" decided).
  Results on the profile, her 22:32: "for those who win something in Ice Fire Warhim or Tyrant ... display like the
  results on their profile", "I also don't want those who don't have them to look empty". Only presidents are saved
  per player today (results.president_id). Her Warhymn screenshots ("Thief" = 1252, "Jump Master" and "Tokenot" =
  1458) did not reach GitHub (checked 22:35: no push from her on any branch); asked how she pushed, no answer yet.
  Preferred times, her 22:36: ask players their "ideal" and what "they can do" for Bear, Canyon, "everything", and
  show at state level "the spikes for all the times the state needs". The events with alliance-set times are in
  notes/standards/alliance-times.md (Bear, Crazy Joe, Mercenaries, Foundry, Canyon, TAL legions); SvS keeps its own
  per-battle question (availability-ask.ts).
  DECIDED, her 22:40 to 22:44: "only a preference for us to be able to see what our members all together would
  prefer"; two answers per player, weekdays and weekend (her: people working in the week cannot do their weekend
  times), each an ideal band inside a can-do band (the SvS slider reused over 24 hours, their own time); counted
  per 15 minutes in UTC, per alliance (roster) and for the state, with how many answered; best time = the event's
  length covered by the most, ideal first (Claude's proposal, her "I like this"). It goes on "a tab in the state,
  like for statistics", visible to R4s and R5s (her 22:47: "R5s are always included in that").
  The profile (item 1, first part) is built in the working copy on preview, not committed (shown to her 22:08): the row under
  the troops gone, the skill hexagon on the profile's troop picture (the lists' own, skillBadge in invite-row.ts),
  the widget line gone, the skill picked with the account kind's line.
  DATABASE CHANGES OF 9 DEC (all on her yes): alliances.is_main; the alliance times of the 8 Dec message and JSV;
  logo_file for six alliances; transfer_invites.status also accepts not_ready (supabase/invite-status-not-ready.sql).

  DETAIL OF THE EVENING OF 9 DEC, as it went (the list above replaces its numbering). Everything built today is ON
  THE PREVIEW (last commit b17b7f9), nothing released; only the phone's Season view is not (branch season-phone,
  not accepted). What she asks to be built goes to the preview at once: she checks it there.
  NOT BUILT YET, in her order of asking:
  1. Her note of 17:48: the profile (the exalted / skill level row goes, the widget level goes, the skill picked
     with the account kind's pick); a member's picture opens their profile everywhere, no arrow; the link mark for
     people with a linked account.
  2. Draft names typed in place for the battle plan's drafts too (Fortress has it).
  3. The published fort plan shown by its draft's name: the database must remember which draft was published
     (a new column: her yes still needed).
  4. Asked, no answer yet: the eight places' pickers as the site's pop-up; "Rejected" renamed (Claude suggested
     "Not transferred"); the long alliance names cut with "..." and JSV's tag colour on the State cards.
  5. DONE 9 Dec 21:40 (her, 18:07: "I want to see the logos now so add them"): the six logo pictures are on main
     and live (2107d3a, only those files), and alliances.logo_file is set for sky, ruu, dvl-academy, top-academy,
     sky-academy, jsv. Claude could not open the live site from here to look at them.
  7. Her, 18:06: "i can't change the alliance tags in edit mode in season". Found: with all 16 rows filling the
     screen, the choices of the lowest rows opened under the pill and off the screen (SH4: 4 of 22 choices
     reachable). Pushed to the preview 21:30: the last two fort rows and the strongholds open their choices upward
     (every row tested, laptop and monitor). Not confirmed by her that this was all of it.
  8. Her, 18:08: "i need one more status for those who can't transfer now, like not enough passes or anything ...
     they don't meet the conditions ... so not ready on their side". NOT BUILT: the database only allows sent,
     transferred, rejected, expired (transfer-invites.sql, a check on status), so a new one needs that list
     widened: ASKED for her yes; Claude's name for it: "Not ready".
     Discussed 18:18 to 18:35: she likes six on the card; Claude's idea to fold it into the Over cap slot; her
     line: "not ready for the one who doesn't have passes, but rejected for the one who did but chose to postpone"
     (Not ready = cannot; Rejected = could and chose not to, postponing included). Then her: "can we add 4 on the
     first row in the card?": drawn as a mock-up in the render (a 7th cell, 4 + 3) and measured: it fits on the
     phone (closest labels 12px apart), laptop and monitor. Shown on the phone 22:10. Waiting for her yes to build
     it (7 statuses, 4 + 3, own icon and colour to choose) and to widen the database's list.
     Her, 18:38 to 18:45, on the mock-up where Not ready had Over cap's icon and colour: "not the same colour and
     logo?"; Claude first decided it gets its own, then that it stays the same: "why would we do that, did I ask
     for that?"; "so i brought a problem to your attention"; "so stop standing around and make a proposal?".
     LESSON: when she points at a problem, bring a drawn proposal at once, not a decision and not a question.
     PROPOSED 22:40, drawn as mock-ups (tools: none kept; nothing built): 1. the site's violet (--fc-violet) with a
     pause-in-a-circle icon, on the card, the bar and the rows (phone and laptop); 2. Over cap's red with the same
     pause icon (phone). Claude recommends 1. Waiting for her choice; then build + the database's list.
     Her, 18:48: "then find 2 colors for over cap and rejected"; "orange for over cap?". Drawn and shown 22:55 on
     the phone's card: Over cap in orange (#FF9A45, the orange the page already uses on the level-2 skill
     hexagon), Not ready in violet with the pause icon, Rejected in its red: three clearly different colours.
     Waiting for her yes to build it and to widen the database's list of statuses.
     Her, 18:54, on the orange number in the drawing: "the numbers are all white ffs, can you keep up?".
     BUILT, on the preview since 23:20 (9 Dec): the status not_ready ("Not ready", pause in a circle, violet
     #D070E0), Over cap in orange (#FF9A45) everywhere its mark shows, every number on the card white (the rule
     that coloured Over cap's number is gone), seven statuses as four on the first row and three on the second
     (phone and laptop measured). The pick offers Not ready.
     The database: her, 19:37: "yes and let's start a new chat". DONE: transfer_invites.status also accepts
     not_ready (supabase/invite-status-not-ready.sql). Not tried by her on the preview yet.
  6. The 18 columns: State's Results and Leaderboards, then the other pages, each shown to her first.

  WHERE IT STOOD, end of the chat of 8 Dec evening (everything below is ON THE PREVIEW, nothing released):
  - The 18 columns ("1+12+4+1") on the Calendar and Fortress only; the size rule's design width 116.5rem everywhere.
  - Top bar: logo tabs, the open one named in the cutout, phone too; names Event CALENDAR, Fortress BATTLES, State
    TRANSFER, 1458 STATE, State MAP, My ALLIANCE (alliance's logo and colour), first word white.
  - Fortress Phase: the fort's second version without alliances, no fade on the side cards, "Real / Made-up
    alliances" switch (preview only, never saved).
  - Calendar bars: two-line day names centred, selected border inside, Alliance Showdown in two lines with TRADE
    ROUTE, NEXT UP and THEN open their event, Icefire's tickets (timeline accepted by her; bar with x2 tickets), x2 on
    the League's purple tickets.
  - Arrows and way back: one rule for the Calendar ("Today"), Fortress and Transfers.
  - Phone: every page's row of tabs held under the top bar. Computer: a page taller than the window scrolls inside.
  CHAT OF 8 DEC, 23:00 TO 9 DEC, 01:00: all of it is ON THE PREVIEW since 9 Dec 01:01 (her: "Change it to 35 and then
  it's approved"; both GitHub builds passed), nothing released. She checks it on her phone: the buffs card on
  Fortress Phase, the moving background and the fades on every page, the Calendar scrolled (not testable in the
  render, its copy has too few events). NEXT: what she finds there; then Fortress Season onto the 18 columns, shown
  to her before it is built, then the other pages one by one. (The work was done on the branch lead-buffs-list.)
  - 9 Dec, 07:00 to 14:10, Fortress Season on the 18 columns and the tiles (pushed to the preview 9 Dec 14:10):
    * The split stays 12 + 4 (her: "12 plus 4 looks good").
    * The reward table is one simple table for the whole season, the planning spreadsheet's job (her: "forts and
      strongholds in the same table without the solid header, just a simple table"; "we need to be able to plan for
      the entire season, and having all the forts in the same table and seeing all of them is important. But it's also
      important for them to be visible enough so we don't struggle when we plan"): 12 forts, a line, 4 strongholds, a
      plain row of phases; all 16 rows on screen on the laptop and the monitor, the tile sized from the window's
      height (fortress.css .fp.season-whole; the 13.5rem and the tags' size are Claude's). No fade at its lower edge.
    * Planning on one row (her: "can't we do all of that on only one row, and instead of like writing all the names of
      the drafts, we just put a drop down?"): Current / Next, 1ST / TAG (her: "first or tag instead of DVL", "I meant
      TAG"), the drafts' drop-down ("Season plan", each draft, "+ New draft"; main.ts fortDraftsPick), Share, Publish,
      Delete, Cancel, Save. The places' pickers sit above the totals, two rows of four (Claude's suggestion, built
      after her "Okay"). Check: tools/render/season-check.py (as an owner).
    * The totals: a tint over the whole card glowing from the top-left corner, no header band, "Fort" written out,
      the gold with more orange (her words in fortress.css). Whether the phone keeps solid bands: she decides later.
    * Every tile on the site: the numbers have an outline and a shadow sized from the number (her: "very, very
      visible", "it has to scale with the number", "we want this outline to be everywhere"), and the tile's own
      colour is deeper at its top with no black band (her pick: "I like the second"; "that applies to everything
      with or without a label at the top"). One definition: event-panel.css .reward-tile.
    * NOT on the preview: the phone's Season in the new view, a trial on the branch season-phone (she saw it and
      asked for "Phase 1" on one line, done there; no ok yet). It now differs from the computer's single table.
    NEXT: State onto the 18 columns (her: "we can continue with state").
  - 9 Dec, 14:20, State's Overview (her: "I need this to contain the alliances that have times set, in the way we did
    them for alliance on mobile"; "for each alliance these go on their alliance page too and these will just be
    copies of that to be displayed together for the state"): the Overview is to show My Alliance's card (ap-card) for
    every alliance with times.
    TRIAL, branch state-cards (not committed, nothing pushed), shown to her 9 Dec 15:20, no answer yet: phone, the
    cards under each other as on My Alliance; computer, the Overview on the 18 columns, four cards a row, a card 4
    columns, at the phone's sizes (four a row and no side panel are Claude's). Open, asked: the long names are cut
    with "..." (phone: LoveAndPeace, RUU's, HATTRICKTRINITY; laptop: HATTRICKTRINITY). To tell her next: JSV's tag
    is hard to read in its blue on its own card.
    Her, 9 Dec 15:02: "For the times we're missing for the main alliances we're gonna display dashes where we have no
    times set and r4s will set them"; "Main are first 4" (DVL, TOP, SKY, RUU); "main alliances are always at the
    top". In the trial: the card (allianceCard, so My Alliance too) shows a main alliance's every event and slot, a
    dash where none is set; the Overview lists the mains first. The database has no mark for a main alliance: the
    trial reads alliances.is_main, which exists only in the render's copy. TO ASK before anything is pushed (a
    database change, her yes needed): add the column is_main to alliances, true for dvl, top, sky, ruu.
    Her, 15:04: "and academies under the main alliances". In the trial: on a computer the four mains are the top
    row and each academy stands under its own main (littledvl under DVL, TOPacademy under TOP); on the phone the
    four mains, then the academies, then the others (the phone's order is Claude's reading). JSV has no main: drawn
    after everything, in a row of its own from the left. ASKED 9 Dec 15:30: where JSV goes.
    Her, 15:06: "abc is SKY academy"; "add it without times": in the trial a main alliance's academy has its card
    even without times (abc under SKY, with the card's own line "No event times of its own yet."). Shown 15:40.
    The tabs (her, 15:09: "these are alliance time, we will also have results for the state and leaderboards, how
    should the tabs be named?"): Claude suggested Alliances, Results, Leaderboards; her: "ok, show me on the grid".
    In the trial: "Overview" is named Alliances (same address), a new tab Results holds the SvS and Sunfire
    histories that stood under the cards (not arranged on the columns yet). Shown on the laptop with the columns,
    15:50, with JSV scrolled into view.
    Her, 15:34: "ok, but no empty spaces, academies go under the the main alliances but no empty sports is some
    don't have them": the cards now follow one another with no place left empty: the mains, then their academies,
    then the others (on her laptop the second row is littledvl, TOPacademy, abc, JSV). Shown 15:55. This replaces
    the column-per-main placement and settles JSV's place. Her "ok" covers the tabs' names.
    ACCEPTED, her, 15:35: "ok, i like this"; the database mark, 15:42: "Yes, for that question too."
    DONE 9 Dec: alliances.is_main added, true for dvl, top, sky, ruu (supabase/main-alliances.sql). ON THE PREVIEW
    (pushed 15:45, both builds passed): the Alliances tab with every alliance's card, the tabs Alliances, Results,
    Leaderboards, the six logo files.
    Her, 15:47, on the top of the page: "We don't need a total like that. I never asked for it. There's no point in
    saying what state we are"; "alliances is cut"; "is it aligned with the card or not?". Pushed to the preview
    16:00: the title "State 1458" and the count line removed; on computers the tab row has 0.75rem of room on its
    left (shell.css, every page) so the open first tab's first letter is whole; the tabs did not move.
    Her, 15:50 and 16:17: "Aren't all the cards starting at the same point?"; "Can we start all of them at the same
    column?". Measured on her laptop: the Calendar, Fortress Season, Fortress Phase's row and State all start at 105
    (Phase's first card is the smaller neighbour card, drawn at 80%, so its own edge is 13px in); the tabs' words
    started at 121. Pushed to the preview 16:30: the tabs' words start on column 1 on every computer page
    (shell.css; notes/standards/layout.md). The Calendar's month title too (her, 16:21: "Yes, Titles start at the same
    column too"), pushed 16:45. The titles inside event panels were not looked at.
    Her, 16:19: "--:--": a time not set reads --:-- in the alliance card, in place of the dash (pushed to the
    preview 16:35; Claude's reading of her message, told to her).
    FORTRESS, her, 16:25 to 16:27, pushed to the preview 17:05 (1dd52aa):
    - "when we display fortress without a schedule it should be centered": the Season's one table, with nothing
      published, sat in the left half (Claude's fault: the two-halves rule was left over from before the single
      table). Now it is in the middle at the same size as with the totals (measured: laptop and monitor).
    - "On edit swapping from Tag to 1st should also change the tags from DVL to 1ST and so on": while planning,
      seeing places, an alliance that stands at a place reads as that place (holders and "Reward for"), in a draft
      and in the season's own plan (main.ts shownAs); an alliance at no place keeps its tag. Seeing 1ST is the
      default when Edit is pressed, so the season's plan now opens as places (told to her).
    - "make the dropdown in the site style not windows98": the drafts' pick is the site's pop-up pick (bt-pick).
      The eight places' pickers in the side panel are still the device's lists (told to her).
    - "the academies count towards the main alliance total ... we can set for whom the reward is when we put an
      alliance there that isn't in nap or academy, it can be for one alliance, including themselves, or shared -
      for the state": already how the totals count (fortress.ts buildMatrix); "Reward for" is offered for every
      holder, not only those. Nothing changed for this; told to her.
    - The Season's two titles start on their panel's column ("Titles start at the same column too").
    - "Season plan" in the drafts' pick (Claude's name and addition, 9 Dec morning) stood for the published plan,
      which is empty for every season (checked in the database). Her, 16:48 to 16:50: "what is season plan and why
      doesn't it have any alliances?"; "if we have nothing we show nothing"; "why do we have to name something as a
      published plan?". Pushed 17:30: the line shows only when something is published for the season; with nothing
      published Edit opens on the first draft, or shows "+ New draft" alone. ASKED, open: whether the line goes
      completely (the list only drafts, even after publishing).
    - Her, 16:51: "didn't we say main is !ST and academy is 1st?". The Season table wrote an academy's building
      under its main's tag (an older rule in seasonCell: "Academies are not shown"). Pushed 17:30: while planning
      an academy reads as itself (1st, 2nd; dvl, top, abc); the totals still count it for its main.
      Claude then left the normal view showing the main's tag, on its own; her, 16:54: "I am sorry, what?! who
      decided this?"; 16:56: "how are we supposed to know which alliance will register for the fort like that?!
      only the totals count towards the main". RULE (hers): a fort always reads as the alliance that holds it, an
      academy as itself; only the totals count an academy for its main. Pushed 17:50 (0d87782): the Season table
      and the Phase page, viewing and planning. The old "Academies are not shown" rule was Claude's, never hers.
      Her, 16:55: "stop running commands and express yourself better": explain plainly before building.
    - DRAFT NAMES (her, 16:59 to 17:06): "if it's published then it shows the draft name that was published"; "we
      should be able to name the drafts"; "when we create them, give it the x's draft by default but let us change
      it then or later"; "we're gonna do that here and use it in the other site's drafts too"; no pop-up box: "we
      should just be able to edit in place the name too when we're editing"; on Claude's pencil idea: "are you sure
      this is the standard ui practice or are you creating more standalone solutions?"; "that's how we defined
      editing in our project ... why are you not suggesting the same thing? also, i hope you mean in the approved
      designs" (notes/standards/editing.md: Edit swaps to editing in place, a box in the space the value already
      has, no pencil; the SvS results are the model). Read the editing standard before proposing any editing.
      TRIAL, branch draft-name (pushed as a branch, NOT on the preview), shown 17:40 after her "yes, show me": in
      the Fortress planning row the open draft's name is typed in place on the drafts' pick (same look and size,
      the arrow at its end opens the list). Her, 17:10: "the name is saved when we hit save, cancel cancels it":
      the typed name shows at once but is written only by Save; Cancel discards it (branch draft-name, 2nd
      commit; the write at Save cannot be watched in the render, she checks it on the preview). Waiting for her
      yes to put it on the preview. NOT BUILT YET: the same for the battle plan's drafts
      (battle-common.ts draftsBar; data/battle-drafts.ts renameDraft exists, unused); the published plan shown by
      its draft's name (the database does not remember which draft was published: needs her yes to a new column).
    - Her, 17:13, from her monitor (a picture of the planning cells): "the result is kinda off, did you do something
      with the font size? there's plenty space to have a little room in between the 2nd and the arrow and for the
      dropdown pill to not look as it's overflowing and too close to the reward". Measured: the pill's text was
      not changed; the reward tile is bigger on the monitor since 9 Dec morning (56px, the rows fill the height;
      39px on the laptop), so the pill looked squeezed beside it. Pushed to the preview 18:20: the Season's pill
      3.25rem wide (was 2.875), 0.625rem from the reward (was 0.375); both values Claude's; viewing and planning,
      laptop and monitor; nothing else moved (measured).
      Her, 17:18: "did you remove the arrow? I would too, but clicking on one should still open my alliance
      options, mains, academies, others". Pushed 18:35: the pill has no arrow while planning and is back to its own
      width (2.875rem), its tag centred; a click still opens the choices; the 0.625rem to the reward stays.
    - Still open, asked twice: the eight places' pickers as the site's pop-up.
    INVITES, her notes of 9 Dec 17:42 (not built, no ticket yet: Jira is off in this chat):
    - "If people from the transfer list are already in 1458, it means they transferred, so the status should
      automatically be updated."
    - "Their alliances too, because they joined an alliance for the first time in the new state, so they are part of
      that alliance."
      Her, 17:44: "build them. If they're in 1458, it cannot be rejected. Like, a rejected invite means they did
      not make it, or they did not accept it, or they rejected it ... I know 2 people who couldn't transfer from
      our side ... One because he didn't have enough passes, and the other one because ... she pushed it. So I'm
      not sure if rejected is the right term for it." (The term: open, hers to decide; Claude suggested "Not
      transferred".)
      TRIAL, branch invites-arrived (pushed as a branch, NOT on the preview), shown 19:15, phone and laptop:
      - A listed player is "here" when their ID is on one of our alliances' rosters, or their row's game copy says
        our state (main.ts invitesContext arrivedAt). Then the status reads Transferred whatever was set by hand
        (invite-rules.ts statusOf), it cannot be set, and the counts follow. No time is shown for it (none known).
      - The alliance they joined shows as the site's tag pill after their name; where they are someone's contact,
        the contact's pill is the alliance they are in now (invites-page.ts, invite-row.ts).
      - Nothing is written to the database: it is worked out when the page is drawn. Records (past transfers) are
        not touched.
      In the real data (copy of 9 Dec): 20 of the 27 players on the 6 Dec list already read state 1458, with no
      status set. Tested with made-up roster entries in the render's copy only.
    TROOPS, PICTURES, LINK: her note of 9 Dec 17:48 (NOT BUILT, nothing looked at in the code yet; clarify with her
    first, then build as one generic element used everywhere):
    - The skill: "If someone did not set their skill, they are not at a 0, and I see many people in the alliance all
      having the 0 thing. So only exalted troops have those levels for skills, and not having it set, it doesn't
      mean 0."
    - "instead of the skill level when it's not set ... we're gonna write T11 or T12 ... So we know which troop type
      they have, and when it's T11 with the skill is gonna take its place. Same goes for ... 10 and all of that."
    - "that thing becomes the same everywhere ... we are gonna display it on their profile, on their alliances,
      info, like everywhere in lists. It has to be the same."
    - The profile: "we are gonna get rid of the number of the row where we say exalted and skill level, and we're
      gonna include that in the logo. And we're also gonna get rid of the widget level for now, until I actually
      have time to give you the gear, which I will soon."
    - Pictures: "having the arrow that sends you to their profile in the invite list, it's not the way to go.
      Anytime we tap ... someone's profile picture ... it should open their profiles ... that's something we're
      gonna do without displaying it, and we're gonna do it everywhere. It's something that the main class, the
      main object has."
    - "don't forget about adding a link for those who are connected to the app and have an account linked."
    - 17:50: "no 0. We write T12 for 0."; "let me pick the troop skill like I'm picking the farm alt whatever thing
      ... Just one type of selection" (the profile's skill pick = the account kind's pick; not built).
    - Her, 17:50, on Claude keeping finished work on branches and asking: "it has to be on the preview. How the hell
      am I gonna check it if it's not on the preview? Built as a trial. What the fuck is that?" RULE: what she asks
      to be built goes to the preview at once; she checks it there. No "trial" talk. And: "I don't need a full
      transfer list to see how it looks. I need to see how the 3 troop types look": show the element asked about.
    ON THE PREVIEW since 19:40 (9 Dec): the draft name typed in place (Fortress), the transfer list's automatic
    Transferred with the joined alliance, and the troop badge (invite-row.ts troopIcons, the one drawing every list
    uses: Invites, Records, Attendance, alliance members): a set skill level shows as before, otherwise a small
    dark plate with the tier (T10, T11, T12), never a 0; the plate's look is Claude's and it partly covers the
    roman tier in the game's own picture (told to her, shown as a close-up).
    Her, 17:53, on the dark "T12" plate: "what the fuck is T11 and T12 looking like? Why can't it be in that same
    thing? And why is the three not centered in the thing?"; "Yes, the Roman numeral is perfect."; "write 10, 11 and
    12 in Roman numerals inside the thing instead of 1, 2, 3, which are the skills". Pushed to the preview 20:10:
    with no skill set the SAME hexagon shows the tier in Roman numerals (X, XI, XII), in steel (Claude's colour);
    the digit's ink is centred in the hexagon (measured pixel by pixel: 3.9 above, 4.0 below; it was 1.4px low).
    Seen by Claude and told to her: the game's own troop picture already carries the tier in Roman numerals, so it
    now shows twice side by side. ASKED: keep the hexagon with the numeral, or show no hexagon when no skill is set.
    SETTLED, her, 18:01 to 18:03: Roman numerals in the hexagon were "confusing"; then "wait, I am crazy"; "we are
    already writing it with the numerals, so the only real change to this is not showing any skill level if not
    set and for those who have t12 but no skills they can set 0 but we don't display the 0 if it is not set".
    Pushed to the preview 20:45: the tier hexagon and the plate are gone (the game's picture carries the tier); the
    skill hexagon shows only when a level is set, 0 included. The 0s on the alliance members came from main.ts
    troopsOfAccount turning "not set" into 0: it now keeps it as not set (also the "Skill N" word on the
    availability lists). The digit stays centred in its hexagon. Tested: Invites and alliance members.
    STILL TO BUILD from this note: the profile (the exalted / skill level row goes, the badge carries it; the
    widget level goes; the skill picked with the account kind's pick); a member's picture opens their profile
    everywhere, no arrow; the link mark for people with a linked account.
    Logos, DECIDED by her, 16:23: "we'll add them when we get the preview on main". AT THE RELEASE: once the six
    picture files are live, set alliances.logo_file (sky.png, ruu.png, dvl-academy.png, top-academy.png,
    sky-academy.png, jsv.png), with her as updated_by. Until then the preview shows their letter tiles.
    Logos (9 Dec): RUU, SKY, and the academies top, dvl, abc and JSV, from her; cut, on the preview's branch (not
    pushed), listed in notes/crops.md. alliances.logo_file is NOT set for the six: the database is shared with the
    live site, which does not have the files yet. Ask her when the Overview is pushed.
    The state's EVENT TIMING message of 8 Dec (data/captures/alliance-times-2026-12-08.md), her reading confirmed:
    SAVED 9 Dec with her as the source: DVL Bear 1 15:00 -> 14:30, littledvl Bear 1 02:00 -> 20:00; Foundry and
    Canyon legions 1 and 2 for TOP (19:00, 02:00), SKY (12:00, 14:00), RUU (12:00, 14:00).
    Then, on her answers of 9 Dec 14:37: the Bear days "are gonna match what we set for dvl" (2 Nov, every 2 days):
    Bear saved for TOP (03:30, 14:00; the third, 17:30: "ignore the last one for now"), SKY (12:00, 13:20), RUU
    (12:00, 14:00), top (16:55, 20:30). JSV added as an alliance: HATTRICKTRINITY, id jsv, no main alliance, base
    colour #2F55D4 (her: "similar to royal blue, but different from top"; the exact colour is Claude's), with Bear 1,
    Foundry 1 and Canyon 1 at 12:00. littledvl's Foundry 02:00 removed (her: "let us set it ourselves, remove the 02").
    Crazy Joe and Mercenaries stay empty for the others (her: "so they can set them themselves").
    Waiting on her: the logos for SKY and RUU ("I will send you the logos for sky and ruu").

  - 9 Dec, 04:00 to 06:30, from her phone on the preview (pushed 9 Dec 06:30):
    * "Phase 8" lay over the SH 1 tile: Claude's stray bracket in fortress.css had switched off the phone's rule.
    * "The tabs are somewhere in a wrong position in the leaderboard": that page scrolls inside itself, so the held
      row's offset pushed its tabs down by the bar's height; top: 0 there (state-leaderboards.css).
    * The way back on a phone (her: "the today button is missing completely from the calendar, and then the timeline
      does it differently too"; "Let's use the disappearing thing from the timeline and senter it for the left and
      right", half-way up the edge, "like it does on desktop"): one floating tab at the middle of the screen's left
      or right edge on Fortress Phase, the Calendar ("Today") and the Timeline, fading 2 seconds after the last touch
      or movement (predictions.css; main.ts wakeWaysBack). Left as they were: the Calendar's pin by the month, the
      Timeline's "1458" tab, the way back in the Invites list.
    * "Keep scrolling after you reach the bottom and hold": Android's stretch moved the top bar and showed a line
      under it; switched off on a phone (tokens.css, overscroll-behavior), her yes knowing pull-to-reload goes too.
      Not testable in the render: she checks it on her phone.
  - Fortress Phase, the leads' buffs card, her words: "the phase is not needed", "the logo of the alliance and name
    then what buf it has on the right and the names with the profile pic and tag ... [TAG] Name ... 2 columns if we
    can fit them"; title "Buffs to collect from" (her pick); "Fort 3 and the buff name are ok, the join is not
    necessary"; time left and x2 / x1 stay; then: "the alliance logo can be bigger, 3 lines, the alliance name, fort
    on the next line and then the buff short name, damage up, health up or deployment capacity, the buff pic on the
    right smaller and the timer in a bigger font", "I don't like the x2 on the profile", "I want 2 columns on the
    phone too", "the timer and buff pic should be aligned with the alliance name at the top". Drawn so (fortress.ts
    leadBuffsCard, fortress.css; the lead's row is the Foundry members' row, gameName in player-search.ts; short names
    in en.json "shortName"); sizes of logo, timer, tile and the leads' 12px rows are Claude's. Measured with the 9 real
    leads: 2 names end in "…" on the phone, 1 on the laptop.
    Render: tools/render/lead-buffs-shot.py (RENDER_BACK=1 RENDER_TIME=2026-12-04T19:10:00Z shows a running timer).
  - The card's timer (her, 9 Dec: "We will only know the time after the battle times are set", "We won't display a
    timer before", "we only display it after 30 minutes from the battle with a 24h countdown", then "35 min"): built so
    (fortress.ts timeLeftText); it counted 24h 33m from the battle before (a 1 minute rally and a 2 minute march
    are no longer added). A long name ends in "…" (her: "Yes, the ... is ok").
  - Letters cut above and below (her: "stop giving so little space to text ... certain characters are cut, from aces
    name for example or the p, q, on the bottom", "fix it everywhere"): every rule that cuts a long text now cuts it at
    its end only (tools/css/keep-letters-whole.py, 31 rules; --check fails on a new one). Left as it was: the calendar
    bar's day names (.bar-segment-name, .bar-sub), which layout-bars.ts measures. Checked with page-geometry.py on the
    phone and the laptop: 36 pages unchanged.
  - Phone, the top bar and the held rows (her: "we can see the calendar when we scroll and the top bar is not from
    edge to edge on the phone"; then, on a cover in the page's colour: "when something should fade, you always add a
    dark background ... I ask for the background to scroll because I want the shades in it to move and yet I still
    see a dark band"; "only the tabs should fixed, the text stays fixed, the other text dissapears before that
    point"; "If the shade is invisible then I don't care how it's done, but make sure it's done everywhere"). Built on
    the branch: on a phone the page's background travels with the page (tokens.css, --page-background as a tile; the
    first screen is the same as before) and the top bar, the held row of tabs, the Calendar's row of controls and its
    held day names and dates paint the piece of it that lies behind them (--page-at; main.ts holdDayNames sets
    --page-x, --page-y); what scrolls up fades in the 1.5rem under the held tabs (Claude's value). The bar's cutout
    picture is stretched to the bar (it was drawn 2.5px short at each side). Checked with
    tools/render/background-check.py: every section's top looks the same as before on the phone and the laptop (0
    pixels), and on Fortress and State the held rows equal the page behind them (at most 1 step of 255). Her, on the
    picture: "I still see the darkshade" (it is the page next to the brighter cards; shown with the cards hidden),
    then: "the card should fade a little earlier than the text, with a different pace cause the white makes it look
    like we still have a line cut": built, a card's glass is gone 1.5rem under the held tabs and comes back over 4rem
    (tokens.css --glass-cut, set in holdDayNames; both values Claude's), the text keeps its 1.5rem fade. NOT done: a computer (its
    background stays pinned; under its held tabs a tall page is still cut at a line), the full-screen sheets (day,
    event) keep a still background. She has to judge the movement on the preview.
  - Found: in fortress.css the computer's sizes for the leads' card (0.8rem, 0.6rem, 2.6rem tile) never applied, the
    rules after them win; the card shows the phone's sizes on a computer, as she has seen it.
  NEXT, in her order: she names the problems she sees on the Calendar and Fortress Phase, one at a time; then the
  other pages on the 18 columns ONE BY ONE (Fortress Season next, then Transfers, the event, State, My alliance,
  Map), each shown to her before it is built. Collect changes and push once ("build less"); talk while a build runs.
  Still open: the top bar's size on the monitor (56px "better", not decided); pictures for Admin's tab; SKY and RUU
  have no logo file; the tablet; parked by her: the League's ticket colours calendar against timeline, the phone's
  "Day 1" line on Alliance Showdown.
  THE COLUMNS (8 Dec, before the review's points): she chose 18 columns across the window, "1+12+4+1" (edge, main
  area, side panel, edge), from Calendar pictures; notes/standards/layout.md, "The number of columns". Decided, not
  built: ask her whether it goes on every computer page on the preview. Smaller laptop: the whole design smaller
  (her "9"). Open: the tablet; the top bar: "my main problem is that on the monitor it looks huge"; the monitor with
  the bar at its laptop size: "I think it's better, but now I'm questioning the font sizes ... the font size for each
  tab and the way the active ones are highlighted, what if we used the same thing we do for the special events
  card?", "It doesn't have to be solid, just the cutout". Shown: tools/render/top-bar-cutout-trial.js (Calendar open,
  Transfers open); Claude's calls in it: the bar's lower line follows the hole, the open section's own line goes,
  words, logo and colours as they are. Then her: "try one with just logos and the selected one gets the full
  names"; "maybe the tabs should be aligned to the bottom of the logo and the cutout less tall". Shown (TAB_LOGOS=1):
  logos for Calendar, Fortress, Transfers and the event; State, My alliance, Map and Admin have no logo and kept
  their names; names and logos standing on the site logo's lower edge; the hole 44px tall (12px from the top, Claude's
  value). Her on those: "nah, the name and the logo have to be centered to look good"; shown again with each
  name centred on its logo, the logos still on the site logo's lower edge: her "ok", which was her agreement
  (her: "did you forget we agreed on the cutout?"; Claude had pushed only the names). BUILT ON THE PREVIEW 8 Dec,
  computer only: shell.ts closedTab, shell.css, main.ts drawTopBarCutout. The names' first word pure white on the preview (her: "is frostragon white?", "i need it
  white"; it was the section's second colour). On the preview too (8 Dec): "1458 STATE" and "State MAP" with the game's globe
  (images/wos-logo; her: "state will also use the whiteout logo for now"), "My ALLIANCE" with the logo and accent
  colour of the alliance the page shows ("the dvl/logo and so on for each alliance"; only DVL and TOP have a logo
  file, SKY and RUU show the name). Admin keeps its name. Her, 17:31: "why isn't the width on the preview?": the 18
  columns are to be built on the preview next. PAGES ON THE 18 COLUMNS, one by one (her: "one by one"), trials only, nothing built
  (tools/render/eighteen-columns-trial.css with frame-shots.py): Fortress Phase: "i like how it looks" (laptop;
  monitor, smaller laptop and phone shown after). The side cards: "a little dimmed and lighting up when hovering on
  it like we have it now i wanna keep", "just the fade removed". Without alliances, her element: "i would think of
  Fort x the reward and alliances as an element, so for that view we would display a 2nd version of the element
  where the reward gets slightly bigger and moves at the bottom and the font also gets bigger and stays where it is,
  making a new element in the same rectangle so when the alliance is not displayed the layout still holds"; shown
  (tools/render/fort-without-alliance-trial.css; sizes Claude's; the card came out about 20px shorter than with
  alliances, to make exact when built); "too much space between fort and reward ... the tile higher a little
  the fort lower a little"; then "ok, it's good enough". BUILT ON THE PREVIEW 8 Dec (fortress.ts no-alliance,
  fortress.css --spot-rest): the card measures the same with and without alliances (667.3px laptop, 565px phone);
  the fade removed. This settles the review's point 6. THE 18 COLUMNS ON THE PREVIEW 8 Dec for the Calendar and
  Fortress only (her: "stop ignoring the calendar and do that one too"; tokens.css, :root[data-section]), and the size
  rule's design width 116.5rem for every page (smaller windows show everything smaller). Fortress Season rides along
  on them unseen by her. BUILT ON THE PREVIEW 8 Dec (her "yes, i need to see how it looks when we use it"): on Fortress, a row
  control "Real / Made-up alliances" that exists only on the preview (shell.ts isPreview; main.ts usePreviewSample;
  data/preview-sample.ts): made-up holders for the season on screen and the ones beside it, kept in the browser
  tab only; while they show, every fort write refuses (saveFortAssignment and the fort drafts). HER FIXES ON THE CALENDAR AND PHASE, from what she sees on the preview (18:16: "let's fix
  problems i can see in the calendar and phase first"), each on the preview: two-line bars with named days, computer:
  the days no longer 3px high ("the 2nd line is to high, not centered with the logo of the castle, too close from the
  1st line anyway, and this should be a template for all 2 lines"; calendar.css, a margin without its padding); the
  selected bar's white line drawn inside the bar ("when it's selected the border is not full"; .bar.lit-event).
  Alliance Showdown's bar on a computer, on the preview: two lines, its days on line 2 as SvS's, "TRADE ROUTE" before
  the truck on line 1 (her: "alliance showdown trats it's days as phases and mixes day 1 with the rest when it should
  be 2 rows like svs and have the days written like the days in svs, the truck can be displayed on the first line with
  the name too in uppercase"; catalog flag daysOnLineTwo, bar.ts). On the phone its days read "Day 1" to "Day 6"
  when the names do not fit ("we can use day 1 convention for mobile"; layout-bars.ts shortenDayNames); the line
  between Day 1 and Day 2 is hidden by "Day 1", which has 2px too little room beside the logo: to fix.
  Then: the truck before "TRADE ROUTE", such logos 17 / 14px (were 20 / 16; "just like 2-4 px"), and the name wherever
  it fits, the logo alone where not, on every screen ("for any of these we will display the names if they fit, only
  the logo if not"). Then written as a phase word on line 1, its logo fitting that line (17px computer, 12px
  phone), 8px before the end line ("it should be written as one of the phases ... leave just like one space or two
  before the line"). NEXT UP and THEN open their event's card (next-up.ts, data-open-event). Her, 18:44: "build less
  ... let's go through all the changes and then build once": collect changes, one push. Icefire's ticket line on the preview (her: "What is stopping you
  from adding the tickets entry? ... They are already in the timeline"): catalog part icefire-match-prediction with
  the two windows the timeline already had (day 4, 00:00-10:00 and 10:00-16:00; steps st57, st58), riding on the
  League's dates without a database row (catalog scheduledWith, data/schedules.ts). Then the other rounds
  (her: "we can do predictions during the other one too. And it's the same ticket for all of them. So for Pinnacle
  and all of that"): elimination 3 day 4 16:00-22:00, Pinnacle 1 day 5 00:00-11:00, Pinnacle 2 day 5 11:00-23:00,
  Final day 6 00:00-11:00 (the Final has predictions: her, "we can vote on the final too"). The ticket is the
  Warhymn Testament (captures); the style is the League's own purple line (her: "why are you inventing a new style
  for them? and why are they missing from the timeline?"): in the event's timeline the tickets are a part line left
  of the event's line (the riding part is a day shorter than the event so event-tree hangs it beside); the two plain
  prediction rows (steps st57, st58) removed. Her, 19:10, angry: the ticket must end at its round ("if the game at elimination round 1 ends at 10, why
  ... is the ticket not ending there"), be golden as the ticket is ("why the fuck are they purple if the ticket is
  golden"), and follow the League ("Elimination round 1, round 2, round 3. Match prediction under ... We already
  figured it out ... instead of just using that, we are going to create another bullshit"). Rebuilt on the League's
  model, on the preview: the line in the ticket's own gold (sampled from warhymn-testament.png), ending at each
  round, "Match Predictions" under each round in that gold (steps st4-st9 got the League's detail text), no row of
  its own where a ticket opens. Her, 19:13, on that: "How are we voting for elimination round 1 after the game has been held?
  And like, it's still not matching." Rebuilt again, exactly the League's rows: a round's row where its predictions
  open with "Match Predictions" under it (new steps st114-st119: Round 1-3, Round 1 (top 8), Round 2 (top 4), Final),
  then its "Match" row where the ticket ends (steps st4-st9 renamed "Match"); Claude's two changes to the shared
  timeline code taken back. Her, 19:17-19:18: "It has to be like round 1, then ... round 1 predictions, then the game. That's
  the 6th point ... use the same words you already used in the other one"; "or it's going to be round 1 and then
  elimination 1 or pinnacle 1": the game rows now read "Elimination 1/2/3", "Pinnacle 1/2", "Final" (on the preview;
  "Match 1" was her other wording). Her, 19:19: "why the fuck a prediction is going past the elimination?": the line for a game ran
  on past its row to under the next ROUND, because a ticket's end was placed after every row of its moment; fixed in
  event-tree.ts orderRows (the end goes right after the first row of that moment), the League unchanged in the same
  render. Her, 19:21: "Where ... is the dot on the line for elimination 1? Shouldn't the end of prediction 1
  be there, since they match?": a ticket that closes at a row's moment now ends on that row's dot with no row of its
  own, and the next starts on its round's row with its ticket (event-tree.ts, event-panel.ts openingColumns; the
  orderRows change taken back). Her, 19:22: "You do not have to place this many tickets since the predictions are continuous. It's
  enough to put one ticket at the top and then just go with a full line and put the end times": predictions with no
  break are one line per stage with one ticket at its top and an end mark on each game's dot (event-panel.ts, runsOn).
  Her "On the timeline, yes" (19:24): Icefire's timeline accepted. Then the calendar bar ("make it 2
  rows, add the ticket in the calendar side"; "You can even say round 1, round 2, round 3 ... because you have space"):
  on a computer, phases on line 1 and on line 2 one ticket per stage with its rounds (R1 R2 R3 when "Round 1" does not
  fit its hours), on the preview (bar.ts with-tickets, ticket-row). The League's tickets on line 2 lifted 3px ("are the
  tickets literally stuck to the bottom of the row?"). Her, 19:28, on that row: "what are these lines that I did not ask for ... Why is the ticket at the
  beginning, not at the end? And what is that F coming from? Remove R1, R2, F ... just place tickets on all of them
  and write times how many": now a ticket where each prediction ends with its number of matches, x2 on each (her, 19:30: "those numbers are not right. We get x2 for each of them, like we do with the purple
  tickets"; Claude's x32 x16 x8 x4 x2 x1 were its own arithmetic and wrong). Its rows measured against SvS's and the
  League's bars and moved to match (her: "Is this consistent with the first and second row that we use literally
  everywhere?": it was not; now name 12px, row-1 word 13px, row-2 ticket 29px, the League's values). The League's purple tickets show x2 on its bar too (her: "do i want to be consistent? let me think
  about it, YES!!!"): one catalog setting, ticketCount, on tal-match-prediction and icefire-match-prediction. "Final"
  is written once in Icefire's timeline (her: "do not write final twice"). OPEN, her 19:25: "we are using different colors for the calendar
  than what we have on the timeline, at least for Tundra Arms elimination tickets": not looked at yet. Her question
  "didn't we have the number for the purple tickets? Aren't they ×2?": the texts only hold numbers for the gold
  Champion Prediction (×16 ×8 ×4 ×3 ×2); the purple ones have round names. Parked by her, 19:33 ("we're getting into too much detail ... Let's seriously move on"): the colour
  difference on the League's tickets and the phone's "Day 1" line.
  THE ARROWS (her, 19:36: "It should be centered on that column that is dedicated for the arrows ... in the Fortress,
  the arrows keep jumping up and down ... Put them in the middle of the screen and leave them there vertically ... Make
  one single consistent fix for arrows on state transfer, Fortress Battle, and event calendar ... I have 3 screens, 3
  different mistakes"): on the preview, one rule at the end of shell.css: every page arrow fixed in the middle of the
  screen's height and of the arrows' column (--arrow-middle in tokens.css: the edge column's middle on the 18 columns,
  the edge's middle elsewhere), the way back under its arrow on the same column. Measured on the laptop: arrows at
  y 475 on Calendar, Fortress and Transfers; way back at y 528 on all three. The Calendar got the same way-back tab
  under its arrow; it says "Today" (her, 22:16: "Today is fine"; this settles the review's point 4).
  THE BARS THAT STAY (her, 22:19: "Is the top bar fixed everywhere and the tabs/pages and filters?";
  22:25: "Yes, let's fix them"): on the phone the other pages' row of tabs and controls is now held under the top
  bar as the Calendar's row was (shell.css, main.ts holdDayNames; tested by scrolling Fortress Season and State). On
  a computer nothing needed building: the app and the page are boxes of the window's height with overflow hidden, so
  the window never scrolls and the bar and the row already stay (Claude first told her the opposite from a reading of
  the styles, then measured). Found while testing: on a computer a page taller than the window was cut, not scrolled (Fortress
  Phase in a 1864 x 700 window: 41px of the card hidden); her "Yes" (22:48) to it scrolling inside the page under the
  fixed bars: on the preview, layout.css (.page scrolls, no scrollbar drawn, its row of tabs held at its top; the
  Calendar left as it is). LESSON: before building an element, open the event that already has it (the League)
  and copy it; never design it again. Not as the League yet: no ticket icons on the calendar bar itself. Confirmed by her (8 Dec, 19:07): the prediction window for Elimination match 1 "is correct" (the
  guide's "from Round 2" is wrong). The later windows are confirmed by her too (19:16; notes/events/icefire-warhymn-league.md). Was: THE FOUR LATER TIMES ARE CLAUDE'S, from the pattern of the first two (each window ends when
  its match starts): she has to confirm them. The top bar's cutout and logo tabs are on the phone too on the preview
  ("I hope you know that's for the phone too"; main.ts drawTopBarCutout draws the phone's band on the bar itself). To check with her: the event's
  timeline now opens with a "Match Prediction" row at the event's start and its line is the tickets' purple. STILL TO DO from the same message: "icefire is
  missing the ticket line from the calendar and timeline and the next up and then should also open their cards on the
  right pannel".
  Her words on the made-up alliances: on the preview "allow me to see the other views too, so i
  can select a draft that will not be commited to main, it won't be saved, it's just for my use right on this
  branch". Next pages: Fortress Season, Transfers, the event, State, My alliance, Map.
  Was open before: pictures for State, My
  alliance, Map and Admin (no logo, they show names), the 44px, the bar's size on the monitor.
  ON THE PREVIEW, not released (8 Dec): the open sections' names "Event CALENDAR" (her: "a better name for calendar
  made out of 2 words so it can use white and blue, lowercase and uppercase"; "Event CALENDAR it is") and "Fortress
  BATTLES" (her: "let's do the same for fortress battles, although the fortress is the most important one ther"; it
  was "FORTRESS Battles"); src/ui/shell.ts, openTab. On the phone the open Calendar is wider (182px), so the row
  shows one section less before it scrolls. Trial styles were only in the chat's workspace
  (a few lines over the frame's tokens: --column from 100vw, --container, --main-area, --side-panel).
  Seen in the pictures, not from the trial: on the Alliance Showdown bar an icon covers "FULL-SCALE COMPETITION".
  Live 8 Dec on her "push those too": Phase card no longer stretched (fixed 1.35rem between the lines, as tall as
  its content; she had said "i see no reason for all forts and sh to fit in the screen height"); Season rows 9px
  apart with a line; nothing published: forts left, strongholds right in equal halves (Fort 12 scrolls; she has not
  said whether to tighten the rows so all 12 fit).
  Not decided, ask when reached: the top bar keeps its pixel size (56px) while the rows under it grow with the
  screen; Leaderboards and Side by side keep their own tabs width (their own rule) until their turn; Invites'
  corrections (layout.md "Invites on a computer"); from when a phase is locked (Thursday's registration close or its
  battle); screens between phone and computer; the size scales.
  Later, page by page with her: the rest of the pages (layout.md "Page templates", Claude's reading listed there).
- SvS 5 Dec against 1453 complete (6 Dec): prep (Day I from the game, the rest from WoS Oracle), castle won, Supreme
  President Jazz [TOP]; transfer managers set for 11 Oct, 8 Nov, 6 Dec. Results she sends are written straight into
  the database with everything the site's editor does when it saves (her, 6 Dec). Asked her where she sees the
  "changes count" she wants such writes flagged in; no answer yet.
- Transfers (7 Dec): the live sheet is "2026#12 Transfer" (notes/pages/transfers.md); 2 new players added to 6 Dec.
- Top of the site (7 Dec): SvS leaves when the battle ends (Field Triage never shows there); Tyrant wins a same-day
  tie. Tyrant starts 14 Dec (her countdown screenshot).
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

- Aina (DVL) and Molly (TOP) plan battles (her, 11 Dec: "these two people should be able to plan at state level and
  their own alliances for sure"). Neither is on the site yet. Every account of theirs is theirs; we see their main when
  they link one. Game accounts found 11 Dec: Aina 252209341 Aina（猫）, 493442984 REI x aina x (DVL); Molly 217499513
  molly, 339518222 ᵐᵒˡˡʸ, 779194721 baby molly, 766496190 tiny molly (TOP). When they sign up: battle planner role and
  their alliance's manager role.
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

LIVE 11 Dec 15:20: the SvS map's view from above and Export (notes/standards/maps.md, "Views and export").
LIVE 11 Dec 17:20: Tyrant roster sorting (src/ui/attendance-page.ts): Time (default, header "Time" not UTC) = most hours,
  then troops (tier, FC, skill), then labyrinth; Troops = troops, hours, labyrinth; Labyrinth = score only.
LIVE 11 Dec 19:4x: Tyrant alliance cards: the tag in the title opens the site's list to change it (a label only, the
  picks stay) or "Remove alliance" (its picks go with it); the card in the event colour (tint, tag, power, lines under
  Combatants/Fillers); lists strongest first. One alliance: 9 + 7 columns, each list on two halves of 3 with 1 between,
  filled left, right. Two alliances: 9 + 3.5 + 3.5, one list each.
  Next, in this order:
  1. Alliance order for every alliance list (her, 11 Dec 19:38): "First are state alliances. ICE is marked as a state
     alliance ... Then all the main alliances, then academies, then those who are not even academies. This is how we
     are going to prioritize every alliance list." Marked 11 Dec on her "do it": alliances.is_state_alliance (ICE true;
     supabase/state-alliance-mark.sql). LIVE 11 Dec: inAllianceOrder in src/data/alliances.ts (ICE; DVL, TOP, SKY, RUU;
     dvl, top, abc in their mains' order; JSV); loadAlliances returns that order, and every list uses it (Tyrant tags,
     + Alliance and its cards, Fortress pop-up rows and Rewards rows, pickers, Times/Members, the State page's cards:
     ICE now first there).
     Also hers (earlier): a snapshot of the state alliance shortly before reset would be useful.
  2. Tyrant Schedule tab ON THE PREVIEW (11 Dec 23:12, her word "put it on the preview. Not live"): branch preview,
     src/ui/tyrant-schedule.ts (+ .css), built from the trial; dates and the lit phase from the run's start. Her decisions
     for it: notes/events/frostdragon-tyrant.md "Schedule tab". Phone: Schedule, Crystal Skills and Map tabs (phone only). Chief Chest
     picture in. Still open: battle part not reviewed by her; Champions' Eve points should come from the site's own data
     (16 rows, incl. 38); the instructions section (her Discord post).
  12 Dec (on the preview): Plan and Rules tabs gone for Tyrant; the Schedule's phone edge 0.5rem (as Calendar, Fortress);
  new-version check every minute (live). Map placing built like SvS (her yes): drafts (battle_drafts part 'tyrant-map',
  added on the live database), tap a building's side or an empty spot, pick our alliance or type another state's tag;
  circles drag. Export, frame, tools band, zoom and drag as the SvS map (one drawing, maps standard). Roster renamed
  Line-up. Every draft named Draft 1, 2, 3 (editing standard). Waiting: her check on the preview; the dashed side outlines
  in Edit are new (asked whether to keep them).
  Tabs decided (12 Dec): the event becomes three tabs — the battle-week tab (schedule left, instructions middle, map right;
  name not found yet: not Battle, Plan, Schedule, Briefing, Orders), Line-up (availability + the selected alliances),
  Info (chests, alliance levels and rewards, Champions' Eve trivia; Crystal Skills likely there). Then the schedule is
  cleaned up and reorganised.
     Earlier plan, her words (11 Dec 19:59-20:01): the first tab a SCHEDULE, the site's
     timeline top to bottom, a card per phase (how long, what to do, when and where), battle day in detail (port,
     every Spire round, when Dragonite ores and Escorts show up, Dragonite targets per time); the current card a little
     bigger with a light around it, nothing dimmed. On it too: the map (Capital and the 4 Spires named, our spots
     marked), what each Spire gives, the Crystal Skills with costs and cooldowns, best practice and instructions; tabs
     only on the phone. Second tab the state alliances (today's Roster, renamed). The Plan (heroes, who rallies) later,
     optional. She wants it to discuss with the team on 12 Dec.
     Mockup (not built): tools/render/tyrant-schedule-trial/ (trial.js, trial.css, shoot.py; RENDER_TIME=2026-12-20T12:40:00Z),
     third version 11 Dec 21:0x: 9 + 3.5 + 3.5; left half the whole event (sign-up deadline Tue reset, dispatch back a
     few hours before Thu reset, predictions, battle, rearmament, end cap), right half battle day moment by moment
     (11:00 teleport in, 11:05 move to spots, 12:00 Capital opens, Spires round 1, Escorts; 12:15 Dragonite; 12:30, 12:45
     again; rounds hourly to 16:00; 17:00 Capital closes; 18:00 closes); skills 2 x 4; small map with pins, Add, Export.
     Her word: Spires open at 12:00 with the Capital ("if I'm not mistaken"). Open: a round at 17:00 or not; the trivia
     instructions (she knows which predictions win).
     Facts: data/captures/frostdragon-tyrant.md (game rules from her 18 screenshots; WoSTools skill costs, a guide).
     Pictures: her 8 (Capital, 4 Spires, Escort, 2 ores) in public/images/frostdragon-tyrant/ (notes/crops.md); her 8
     Crystal Skill icons in public/images/frostdragon-tyrant/skills/.
     Roster corrections from her (11 Dec 19:49-19:53), for when it is redone: no Last qualified / This time row and no
     threshold on the cards (cards show power only); Add as the site's add icon (ADD_ICON, edit-button), never "+ Alliance";
     no segmented switch: swipe as Fortress Season does. The threshold (her "Yes", 19:55, to Claude's
     proposal): one number in the row next to Add, never on the cards; last time's until sign-up ends, then this
     time's, set by battle managers.
  Also open: what she dislikes in the SvS map's top row (Game view / From above tabs, Export), asked 11 Dec, no answer;
  slow reload on the phone (4 s+), not looked into further.

## To discuss later (her, 11 Dec: "I'll put it in the notes and we'll discuss it later")

- Showing the signed-in player "you are here": their spot on the map, their row in lists (her idea, 11 Dec). Her
  concern: "we might want to show something from our side to someone else, and we don't want us to be highlighted
  then". Open: all her linked accounts or only the main.
- Snapshots of a part of the site as a picture to post on Discord, without controls or the personal highlight ("just
  the pretty pictures"): the map, state times, a plan. Ready-made tool: html-to-image (a page part to PNG in the
  browser); the map is SVG already. Ways out: copy to paste (computer), the phone's share menu, save; or posted
  straight into a Discord channel by a webhook. Open: share it herself, or post to a channel too.

## Waiting on her

- Ace admin (her, 10 Dec): set 10 Dec in roles_waiting_for_sign_in (supabase/roles-waiting-for-sign-in.sql); he
  becomes admin by himself when he links 178408442. Then he appoints alliance managers on the Roles page (admins
  already can; only people who signed in). R4s (alliance managers) plan every fort and the Season drafts like
  admins: live 10 Dec (supabase/forts-by-r4s.sql, plansForts in auth.ts), straight to the live site (her, 10 Dec:
  the preview "is something i ask for").
- Artisan's Trove Charms (2 Dec): all 5 packs × 3 versions live from her 15 screenshots, with her crates and blue
  chests. The 5 crates are also Dawn of Wisdom's last item (her, 2 Dec); their name is not seen.
- Cut twice, or already pictured? (asked 2 Dec; her, 2 Dec: she needs to see them, so it waits for a review of all
  items together when she has more credits; don't ask again before that): the grey "?" chest (Foundry item-chest, Fishing item-chest,
  svs-hero-chest), the castle on a pad (Foundry item-statue, svs-castle-item), the gold ticket (Foundry item-ticket,
  officer-project-ticket); Mobilization's purple puzzle piece as the Epic General Hero Shard.
- What Harvests and Feasts left open: notes/events/harvests-and-feasts.md.
- Pictures Claude cropped, for her to check: notes/crops.md (Jira WSH-46). Pictures she will add:
  notes/pictures-missing.md.
