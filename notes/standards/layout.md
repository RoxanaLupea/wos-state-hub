# Layout: the frame every page sits in

Set in stone by Roxanne, 7 Dec 2026: "We're going to implement all of them. Those are set in stone rules from now on."
They are the web's established practice (Material Design, Apple's guidelines, Bootstrap and the like). Her elements keep
their designs; this frame decides where they sit. Every value below is decided with her, one at a time ("you're going
to ask me to fix one by one every of them"); a value not yet decided is marked open, and nothing open is invented.

## 8 Dec: one size rule, and the frame on Bootstrap's grid (replaces the 7 Dec sizes below)

Her words, 8 Dec: "our design lost a lot of quality lately"; "on every new page I have to do 3 designs at least";
"it's okay if the desktop resizes kind of, but also not in that absurd way that it did before. Like, we don't want
everything to just grow and look huge". She designs a page once for the phone and once for the computer; every other
screen shows one of those two, smaller or bigger, everything together.

Decided with her from pictures (8 Dec):
- Her own look stays; Bootstrap's own buttons, tabs and tables are not used ("I definitely don't like how it looks").
- Bootstrap's grid for the arrangement: a centred page of 12 columns, 8 for the main area and 4 for a side panel.
- Sizes no longer grow with the window. The computer design shows at the size it is drawn on her laptop; on her
  monitor one size step bigger (she chose that picture over the same size with wide margins: "3."); on tablets and
  smaller laptops smaller ("Yes on both").
- The size steps are our own rule, not Bootstrap's (told to her; Bootstrap never resizes a design).

The number of columns (8 Dec, later the same day; decided, not built yet): her, on the Calendar: "i want a wide view,
what we have is narrow"; "I want to decide how many columns we use". From pictures of the Calendar on her laptop with
the columns drawn (tools/render/columns-overlay.js; alliance events shown: "the state events don't show us enough") she
chose "1+12+4+1": 18 columns across the whole window with 1.5rem between them, one column for each edge, 12 for the
main area, 4 for the side panel (on her laptop: a column 81px, the calendar 1235px, the side cards 396px, 60px narrower
than designed; the day card's 23:00 line wraps). Over 12 columns of 8 + 4, 9 + 3, 14 columns of 10 + 4 and "1+10+4+1".
Her reason for more columns: "displaying 4 or 5 leaderboards or 6 depending on width".
Transfers on the 18 columns (her "ok to push", 10 Dec): Invites as it was (lists on 12, side card on 4: "the invite
is good as is"); Timeline 6 dates over the 16 columns with the grid's gap, no dates peeking in faded at the edges
("I don't like them anymore"); Records 3 on a line, each 5 columns wide, the spare column shared out as the two gaps.
The phone is unchanged.
SvS on the 18 columns (her, 10 Dec), three pages instead of four ("i don't want 4 pages"):
- Side by side: each of the three tables 5 columns wide, "placed correctly" on the grid.
- Battle (her, 10 Dec, after trying the slide): all three side by side, each in cards: Attendance one card on columns
  1-5, the Plan on 6-11 with each section a card and the one being played lit, the formations on 12-16 with a card per
  setup and its sets one under another, a set after the first headed "Alternative" with its ratio where the setup's
  title is ("5, 6, 5"); all start at the same height, the Plan's drafts bar in the row under the top bar. Attendance:
  its column heads sort it (Troops, Labyrinth, UTC; the lit one again: the order they answered in), centred over their
  columns; the troops right after the name. Ratios: the troop marks in their colours, the numbers white ("ok for now").
  Phone, Claude's call for her to check: Attendance | Plan | Formations, one at a time.
- Rules: the rules on columns 1-5, the map from column 7, 10 columns wide ("rules and map can sit on their own").
(The slide with an Attendance | Formations switch was tried and replaced the same day.) Not asked yet: whether it goes
on every computer page now; what the other pages do with the 16 columns between the edges.
Other screens, from pictures (tools/render/columns-trial.py): the monitor shown, no remark from her. A smaller laptop
(1366 x 650): "i like 9 more": the whole design shrunk to fit, the design drawn at her laptop's width (116.5rem in
the size rule, was 101), over today's sizes on narrower columns (side cards squeezed). The tablet: not shown yet.
The top bar: "i don't like the what we change the top bar across sizes"; asked how she wants it: "i don't know, how
are top bars treated?" Shown: the smaller laptop with the bar kept at its laptop size (TOP_BAR=fixed). Not decided.

Built on the branch one-size-rule (not live until her yes), src/ui/tokens.css:
- Every size in the styles is in rem (tools/css/px-to-rem.py; 1px lines and @media widths stay in pixels). 1rem is
  16px on the phone and at the computer design's size; 20px from 2200 wide (the monitor); on a computer window
  narrower than 101rem or shorter than 46.25rem the design shrinks to fit (Claude's choice of "to fit" over one fixed
  smaller step; the 2200 and the 101rem are Claude's values, to confirm with her).
- The frame: --container 90rem (Bootstrap's own 1320px cut the Invites and Season tables), 12 columns, 1.5rem between
  them, --main-area 8, --side-panel 4; the two edges are what is left of the window, never under 5.5rem.
- The phone's grid (her, 12 Dec 20:09, "8 it is"): 4 columns, --edge and --gutter 0.5rem (tokens.css); the page holds
  the edge (layout.css .app > .page), page wrappers add no side space, the top bar uses --edge too.
- Still open: the top bar (full window, or with the page); moving each page's markup onto
  Bootstrap's row and column classes (its file is not in the site yet; the frame has its measurements).

Below: the 7 Dec frame. Its rules 1 to 6 and her placing decisions stand; its sizes (1rem from the window, 11 columns,
edges of 5.5rem, "Words that keep their size") are replaced by the above.

1. One container for every page: the same side margins and the same rule for how wide content may get, defined once.
   Tabs and content start in the same spot on every page. Values: a computer's decided (edges and top bar, below);
   the phone's side margins open.
2. One layout grid: a fixed number of columns with fixed gutters; every page places its parts on it. Values: a
   computer's decided (11 columns, 1rem gaps, below); the phone's open.
3. A few breakpoints, the same everywhere (phone, laptop, wide screen); components keep their design, and a wider
   screen shows more of them (more cards to a row), never wider or spread-out ones. Values: open (today 1000px is the
   only one shared; the step between phone and computer open).
4. Fluid type and spacing within bounds: text and spacing grow smoothly with the screen between a smallest and a
   largest size. On a computer decided (1rem from the window, up to 4K, below); the lower bound and the type
   scale open.
5. Design tokens for sizes, as for colours: one spacing scale, one type scale, one radius scale in tokens.css, and
   every size on the site uses them. Scales: open (values met so far: 1rem gaps, the row under the top bar 2.75rem
   and its controls 2rem, not yet approved).
6. A few page templates (for example a full-screen board, a main area with a side panel, a single column for forms);
   every page uses one of them. List: being sorted (below).

Her decisions on the frame (7 Dec), in her words; the details marked open are still to settle with her:
- Tabs: "the way the tabs of a page are sitting on it is the same on all". What the calendar's tabs would be is open;
  her idea: views the players set themselves, presets of the filters they can swap between ("maybe we think about
  this").
- Edges: "a certain spacing on the edges, like, something that allows us to add arrows where we need them and remove
  them from the top": arrows live in the side spaces, not next to the title. The size of that space is open.
- Navigation, one rule everywhere: "use the pin to show the current month/event/phase and a date button under the
  arrows to jump to the current one, so the same rule everywhere for navigation".
- The main area: the same container size on every page ("calendar and invites - they should have the same container
  size"); today Invites overflows, with huge spacing between its parts and other margins and padding.
- "filters, buttons, they should be assigned to the same areas" on every page. Which areas: open.
- Top bar: "full width": its content (logo to the player's button) runs to 1.5rem from the window's edges, not on the
  page's columns; its band runs across the whole window, as before.
- Grid on a computer: "i like 8+3 with the edge": 11 columns between two edges, 8 for the main area and 3 for the
  side panel, gaps of 1rem; each edge is 5.5rem, the room the arrows and the way-back tab ("Phase 4", the longest)
  need, and holds them. Her own idea: "8 + 3 and the rest becomes padding on the right and left and also creates the
  space we need for <>". Trial: tools/render/eight-three-trial.py. The phone has no edges.
  Placed on it (her points, 7 Dec; "For the other two, I like this division" for the calendar and Invites): the
  page arrows sit in the edges, ‹ left and › right; the calendar's filters and the Invites lists end on column 8.
  Transfers Timeline: 6 dates over columns 1-10, the dates either side peeking in over half a column and fading
  ("6 with the event fade. That's what we're gonna go with"). The fade looks even, "equal proportion from 100%
  visibility to 0": opacity on a curve (x^2.2), not a straight line. The arrows move as many dates as are shown in the
  middle ("the step when we use the arrows left and right are how many columns we display in the middle"): 6.
  Edge arrows: round buttons in the way-back tab's style, the page's colour as fill and the tab's ink for the arrow,
  2.25rem ("the arrows look good"); clickable "bigger ... than just that circle": the edge's full width and about twice
  the circle's height. The way-back tab: "standard size ... so it doesn't change size when the text is longer",
  4.5rem wide, 1.25rem below the arrow ("What we have so far is good").
- Elements side by side (7 Dec): they share the 11 columns in equal parts with one gap between them, not a column
  ("1 column might be too much in between records and half a column too much in between leaderboards, so let's
  establish a spacing in between elements instead?"). The gap is 1rem, the same as the grid's gap and the gap between
  the main area and the side panel (her yes). Records: two transfers side by side, in halves. SvS Side by side:
  "11 split in 4".
- How big everything is: on a computer, every size grows with the screen from her laptop at 125% (1480 x 740, where
  1rem is 16px): 1rem = the smaller of the window's width / 92.5 and its height / 46.25. No maximum width below 4K: she
  chose this over sizes that stay fixed and over a frame that stops at a width ("1st. 2nd and 3rd are horrible"). The
  upper bound of rule 4 sits at 4K, 3840px wide ("Yes, that seems appropriate"): past it nothing grows (1rem at most
  41.5px). The lower bound, between phone and computer, is still open (point 4).
- Where things go (her yes, 7 Dec): one row under the top bar; the tabs or the title start at column 1; filters and
  buttons end where the area they act on ends (column 8 over the main area, column 11 when there is no side panel);
  a side panel's own buttons stay inside its card. Invites: the transfer's date at column 1, Add and Edit at column 8.
- The row under the top bar (7 Dec, shown in the mockup, not yet approved): one height on every page, the calendar
  toolbar's (2.75rem), its items centred, the panels starting right under it. Every filter, toggle, checkbox and
  button in it one size, the calendar's (2rem tall, 15px bold), 0.75rem apart, the last ending where its area ends
  (her: "make the filters and buttons the same size ffs and place them in the same spot"; "how many times do i have to
  go to each element and ask you to make them the same?": same means every element of a kind, everywhere). A page's
  title in that row is written like the open tab (her: "the December is much bigger than the tabs and very
  different"): the tabs' type, in the section's colour. Text in the row and in panels starts 1rem in from column 1.
  CHANGED 9 Dec for the tabs (her, on State: "is it aligned with the card or not?"; "Can we start all of them at the
  same column?"): the tabs' words start on column 1 itself, where the cards start, on every computer page; the
  first tab grows from its left edge when open, so its word stays on the column. The 1rem inset was Claude's, never
  approved. Titles too (her, 9 Dec: "Titles start at the same column too"): the title row (the Calendar's month
  title) starts on column 1. Rule: on a computer the tabs, the titles and the cards all start on column 1.
  The generic for controls is the calendar's and Invites', not an older page's (her question, 7 Dec: "Is svs the
  approved generic one or calendar and invites?"): an element reused from an older page (the SvS drafts bar) keeps its
  parts but takes the calendar's size and spacing, and its actions end where its area ends.

## Page templates on a computer (7 Dec, being sorted with her)

Before a page's mockup: read its notes/pages file and its code for everything it already does (editing, picks,
navigation, guests), and the mockup carries all of it. Her, 7 Dec: "i already asked you not to be clueless as we've
built plenty so far" (Fortress Season's editing, built 23 Nov, was drawn as new dropdowns).

27 pages (shell.ts): Calendar (Week, Month, Year); Fortress Phase, Season, Rewards; Transfers Timeline, Invites,
Records; Event: SvS Side by side, Attendance, Plan, Rules, and for other events Availability, Roster, Plan; State
Overview, Leaderboards; My alliance Times, Members, Results; Map Territory, Facilities; Admin Compare, Settings,
Roles, Alliance requests; the player page (sign in, profile); Submissions.

Decided by her:
- Main area and side panel, 8+3: Calendar and Invites.
- Transfers Timeline: the dates over the columns, arrows in the edges (above).
- Equal parts with the 1rem gap (above): Records in halves (two transfers side by side), SvS Side by side in 4.
- Fortress Phase: a carousel (one phase's cards, the arrows in the edges).
- Fortress Season and Rewards become one page, Season left and the reward tables right: "6+5, or 7+4" (which, open).
  What they hold (code, 7 Dec): Season, 16 rows (12 forts, 4 strongholds) by the building names and 8 phases, each
  cell a reward tile and the alliance pill; no reward names (her, 7 Dec). Rewards, two tables (forts, strongholds),
  the alliance tags down the side (a 140px column today) and one equal column per reward, tile and amount, no names:
  9 for forts, 6 for strongholds in the catalog (fort-rewards.json; hero shards follow the generation, so a season
  may differ). At her laptop at 125%, one grid column is 104px: 6+5 gives 704 + 600px (about 78px a Season column,
  51px a reward column), 7+4 gives 808 + 496px (about 90px and 40px; the game's tile is 44px).
  Mockup (7 Dec, eight-three-trial.py, page "season", SPLIT=6 or 7): Season keeps its 52px tiles; Rewards as designed
  (44px tiles, the 140px Alliance column) with the frame's 1rem inset does not fit its 9 fort rewards even at 6+5
  (they touch and the last is cut); at 7+4 they overlap. Shown to her; what to change is hers to decide.
  Her points on it (7 Dec): "you are using too much space for Fort 1, Fort 2, Fort 3"; "The alliances also do not need
  that much width, and they should be centered in the space they have"; "I do not care about dates in this thing";
  it is "a tool for planning": the alliances are changed in each phase and "we need to see the totals for the season
  update on the right side"; no other text ("absolutely unnecessary. It doesn't respect any of our layouts"); the
  tabs are Phase and Season; "2 panels, one for Fortress, one for Stronghold. So purple and golden", the same on the
  left side; the Edit button, the alliances edited in place as dropdowns; the allocation rules apply (fortress.md,
  Game rules); "Let's try 6.5 for the first one". Mockup of 7 Dec (SPLIT=6.5, EDITING=1 for editing): the Invites
  bands, "Fort N" in an 80px column, alliances centred in 88px, reward tiles in the band. Claude's choices in it, not
  hers: "SEASON 16" in the row after the tabs; tabs and titles 0.875rem (the tabs' 14px at 125%), so the title is in
  the tabs' type as decided; the dropdown's caret on the pill.
  Her next points (7 Dec): band in one colour; no panel names, "We only need the phases"; Fort and SH in the
  rewards' row; no "SEASON 16" in the row; "smaller rewards for the season totals and less width"; "F1/F2/SH1 instead
  of full words". For every page: "the page tabs have to be higher than this on all pages and we'll have a 2nd row
  for the title, like reward distribution / alliance and season totals". Mockup after them: 7+4 (Claude's step for
  "less width"), totals' tiles at 0.82 of 44px, F1 and SH1 in a 50px column, "F"/"SH" in the totals' band, the tabs row
  2.25rem right under the top bar (the 14px gap under the top bar gone), a 2.75rem title row: "Reward distribution"
  with Edit at its end, "Alliance season totals". Editing as built is paint (a palette, then tap the cells), shown
  above the panels; dropdowns shown too ("both").
  Her "ok" to that mockup (7 Dec), with: "there's no need to have <>, on edit we will be able to save different
  distributions and chose which one we will use and display". Not built; how saving and choosing look is to design
  with her.

Every page today on a computer (Claude, from the code, 7 Dec; widths and caps today were never confirmed by her):
- Calendar, Week, Month and Year: the toolbar, the calendar (Year: 4 months a row) and the side column (the day card,
  NOW / NEXT UP) at 440px, 500px on wider screens. Main area and side.
- Fortress Phase: one phase's buildings in rows of 4 (tile, alliance pill), arrows and the way-back tab. A carousel.
- Fortress Season and Rewards: above.
- Transfers Timeline: the strip of dates with their groups. Invites: the three lists and the side card (8+3).
  Records: two past transfers side by side, each its head and lists, older pairs below (gap 44px).
- SvS Side by side and Admin Compare: one card per leaderboard, two states in each card's rows; 2 to 4 cards a row by
  screen width, cards 460px. State Leaderboards: the same cards with one state, 2 to 5 a row, 340px.
- SvS Attendance: one list, a row per account (picture, name and ID, troops, Labyrinth, times), capped at 760px.
- SvS Plan: the plan (sections, waves, leads) left, the setups (Attack, Defence, more) right at 380-512px.
- SvS Rules: the rules on columns 1 to 4, the castle map on columns 5 to 16 (notes/standards/maps.md).
- Other events' Availability (a form for one's accounts, the answers in a table), Roster (a table), Plan (the
  published or draft plan per run): stacked sections, the old style, capped at 1180px.
- State Overview: each alliance with its academies and their event times, then the SvS history and the Sunfire
  presidents (tables): stacked sections, capped at 1180px.
- My alliance Times: one poster card per alliance of the family, as many to a row as fit (at least 320px).
  Members: cards by rank, the R5 a double card, as many to a row as fit (at least about 200px).
  Results: one table per event: stacked sections, capped at 1180px.
- Map Territory: the 1200 x 1200 state map (square) with its key. Facilities: a table.
- Admin Settings, Roles (player search and a table), Alliance requests (a table): stacked sections, capped at 1180px.
- The player page: one account as the game shows it (header with picture, name, ID, power, the alliance badge on the
  right; the other accounts' photos; troops and Arena team side by side; leaderboards), one column capped at 1180px.
  Signed out it is the sign-in page; "Add account" is a form.
- Submissions: three equal columns (New or Pending, Approved, Rejected), full width, gap 20px.

How they would sort (Claude's reading, for her to settle):
- Main area and side, 8+3: Calendar, Invites, SvS Plan. SvS Rules is the same split with the side on the left
  (30/70, about 3+8).
- Full board with arrows in the edges: Transfers Timeline, Fortress Phase, Map Territory.
- Equal parts with the 1rem gap: Records (2), Side by side and Admin Compare (4), State Leaderboards, Submissions
  (3), the card pages (Alliance Times, Members): cards keep their size and a wider screen fits more (rule 3).
- Two unequal parts: Fortress Season and Rewards (6+5 or 7+4).
- Stacked sections or one list over the full 11, or over 8 with the side empty (open): State Overview, Alliance
  Results, Attendance, the other events' Availability, Roster and Plan, Facilities, Admin Settings, Roles and
  Requests, the player page.
- One narrow column: sign in and Add account (forms).

## Invites on a computer (7 Dec; built 7 Dec as below, her: "I want all the changes we made today")

Mockup: tools/render/eight-three-trial.py (THREE_ROWS=1 for three rows in each table, so the three heads show on one
screen; ALL_TABLES=1 for the whole page). Her words, in order:
- "only the line should have full width, everything else including the table names should have some padding".
- One view for a row, no switch: player, then contact, troops, leaderboards, power, status; then "lets swap contact
  and power": player (picture, name, ID and copy as one element), power, troops, kills / labyrinth / score, contact,
  status. No FC ("not needed when we have the troops"). The state number nowhere "until i ask for it". The contact
  is "an alliance or a person or both or just text".
- The drag handles only while editing ("so much space wasted before the pic just for those lines").
- Each list its own table on the calendar's panel, the Timeline's head band on top: gold for Special, purple for
  Ordinary and blue for Open, both "darker ... and white text" (the Fortress purple; a dark blue). The band holds the
  list's name and count, centred, and the column names; the title "should have the same distance to the top of the
  table as to the 2nd row", "a smaller padding" under the column names. Moving players between tables stays as it
  is: "this is changing the ui only".
- "center all table columns"; rows all the same height (not the first or the last taller); a group's colour starts at
  the table's left border and keeps its rounded corners ("i only asked about where the colour starts").
- The copy: "the photo name and id and the copy make up one element together, the copy is bigger than one text row":
  at its own size, right of the name and ID, across both rows.
- Add and Edit in the tabs row; the transfer's date moves into the side card.
  Built: no row above the lists; the arrows in the edges, the way back to the current transfer (its date) under the
  left one, as on the Timeline. While editing, rows keep their editing layout (not part of the mockup).
- The side card, top to bottom: the phase, the countdown big with the date under it (Edit only for state managers);
  the transfer manager on one line centred both ways, "Transfer / manager" on two rows left of the player's name;
  state type / group / power cap in three columns; available invites centred ("of 3" readable); status centred,
  every label above its number in the same pattern, every number the same colour ("the 12" was her pointing out a
  mistake, not a request for red). Every label gold (the page's colour) except the colour-coded ones.


Checked at every resolution she uses before she sees anything: phone 384 x 832, laptop 1864 x 950 (100%), laptop at
125% about 1480 x 740, monitor about 2480 x 1300.

Not this frame: scaling the whole site as one picture (branch site-scale, 7 Dec), which is not the common practice;
it is not merged.

## Words that keep their size (her, 8 Dec)

- The tabs' and titles' words (PHASE, SEASON, REWARD DISTRIBUTION, the calendar's month) are one size, 14px, on every
  page and every screen: "I want the same sizes for those fonts ... on all pages, even at a bigger resolution".
