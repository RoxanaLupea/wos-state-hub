# Work: in progress and waiting on Roxanne

Only what is in progress now and what waits on her, a few lines each. Detail lives in the event's notes/events file;
done work is in git log; every other open item, idea, bug and question is a Jira ticket (project WSH). Update this
file whenever something here changes. She tells you what to do next; do only that.

## In progress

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
  arrows. Live it does not keep its ratios on other screens; the fix (one unit, --tile in fortress.css) is built
  in the workspace, waiting for her yes to push. Still to look at: the Ranges view with dates taller than the screen.
- The frame for every page (her, 7 Dec, set in stone): notes/standards/layout.md holds what she decided, in her words.
  BUILD NOW (her, 7 Dec: "it's time for you to build what we have ... transfers, forts, calendar, use the templates
  ... carefully ... keep the consistency everywhere ... make sure we are not ruining anything"). Computer only; the
  phone keeps what it has. The trial tools/render/eight-three-trial.py is the reference for every value; nothing in it
  is invented again. In order:
  1. The frame, defined once (tokens.css and shared CSS, never per page): 1rem = min(window width / 92.5, height /
     46.25) from 1000px up to 4K (41.5px at most); every px of the frame in rem; two 5.5rem edges, 11 columns, 1rem
     gaps; the top bar full width (content 1.5rem from the window); the 14px gap under the top bar gone.
  2. The rows under the top bar, every page: the tabs row (2.25rem, tabs 0.875rem, 1.25rem apart); a title row
     (2.75rem) where a page has titles, titles in the tabs' type in the section's colour; every control the
     calendar's size (2rem tall, 0.9375rem bold, 0.75rem apart), the generic being the calendar and Invites;
     actions end where the area they act on ends.
  3. Arrows in the edges (round, 2.25rem, the page's colour, clickable over the edge's width and twice the circle's
     height) and the way-back tab (4.5rem wide, 1.25rem under the arrow), on every page with arrows.
  4. Templates: Calendar and Invites 8+3; Transfers Timeline 6 dates, the even fade (x^2.2), arrows step 6; Records
     in halves and SvS Side by side in quarters, a 1rem gap; Fortress Phase a carousel; Fortress Season and Rewards
     one page at 7+4 (her ok, 7 Dec): layout.md "Page templates" and fortress.md hold every point.
  5. Fortress Season's plans: the SvS drafts bar (Published and drafts, + New draft, Edit / Share / Publish /
     Delete, Cancel and Save), Publish asking first; played phases never change; alliances edited as dropdowns.
     Needs the database (drafts for fort plans): say what changes and wait for her yes before writing it.
  Not decided, ask when reached: Invites' corrections (layout.md "Invites on a computer", mockup not accepted yet);
  from when a phase is locked (Thursday's registration close or its battle); screens between phone and computer;
  the size scales. Check every page before and after (panels.txt, scroll-audit.py, renders at 125%, 100%, monitor).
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
