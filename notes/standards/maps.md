# Maps

The standard for every map on the site: the SvS castle map now, the alliance map planner later. Settled with her on
10 and 11 Dec. Code: src/ui/battle-map.ts, src/ui/map-pan-zoom.ts, src/ui/nickname-field.ts, src/data/nicknames.ts.

## Tints on a map
- Her standard for a tint (15 Dec 20:34): more intense at the edges and corners, lighter towards the middle, as Sunfire
  Castle's red zone.
- Each kind of thing on a map is defined on its own (her, 20:37: "things need to be defined for all types"): alliance
  territory, the territory shown while placing, the tiles of the element being placed, the selected ground, the hover
  square, a facility's area, the castle zones, mountains and lakes, globe domains. Which of them takes the tint, and
  how, is decided with her one by one; nothing is assumed from another kind.
- Alliance territory: one even, faint colour everywhere (her, 20:41), ours blue, others their colour.

## Size and place
- A map sits on the grid like every page: SvS Rules has the rules on columns 1 to 4 and the map on columns 5 to 16.
  The map's width is its columns; never sized from the window's height (her, 11 Dec: "Did you forget that we already
  established the width?").
- Editing never changes the map's size or place (her: "Starting editing a map doesn't change the map size").
- No dead rows above a map. Its tools sit where there is room, never as extra rows that push it down (her: "it
  doesn't fit in the page ... there's a bunch of dead space at the top").
- Framed as the site's cards: their rounded corners and shadow, the edge in the page's own colour (her: "use the
  color of the page for the border").
- Where a page goes on below, its fade is short and light, never a strong dark one.
- On a phone the rules come first and the map under them (her, 11 Dec: asked whether the map should come first, "No").

## Views and export
- Two views, side by side as the site's two-way choices: Game view, and From above (a plain grid of squares, not
  turned; her, 11 Dec: "I definitely prefer that because there's much less wasted space"). Each person's pick is kept
  in their browser. From above, the map keeps the same area on the page: the square map in its middle on plain ground,
  an equal band above and below, the texture in one piece (her: "It has to be continuous"); zooming in fills the area.
- Export: a picture (PNG, 2400 wide) of the view shown, the whole map at the time shown, without tools; saved on a
  computer, the share menu on a phone (her: "If I make an export from one view, that's what is gonna export").
- Export sits in the map's bottom-right corner, over the map, on a backing that keeps it readable (her, 12 Dec: "on all
  the maps it's gonna go in the bottom right corner. Make sure it's visible"). Code: exportCorner() in battle-map.ts.
- No title above a map (her, 12 Dec, Tyrant: "Where we go just disappears").

## Moving the map
- Like any map on the web, on a phone too: wheel or pinch zooms around the point, a drag moves it, a double tap brings
  the whole map back (her: "like a Google map"; "double tap should bring it back to normal"). Whole map to 4 times
  closer, never dragged off. The view stays across redraws. Shared code: map-pan-zoom.ts.
- While editing, dragging a player moves the player; dragging the ground moves the map.

## Names on the map
- White, heavy letters straight on the spot, centred on it. No box, no label, no black anywhere (her: "I think I might
  have to forbid you to use black"; "Stop adding elements over elements").
- Each name as big as its spot allows; short names are big (her: "if we have Izzy or Zike ... make them bigger").
- Decoration is dropped (Ace), every real word is kept (DVL Baby, BosS Tiger on two lines), never cut with "…".
- A name too long for one line shows the player's nickname. Without one, the name shows whole and smaller. No automatic
  short forms: no rule knows Rox or Cathy (her: "Shortening everything to 3 letters is not gonna work").
- Nothing is drawn on the opponent's side: no players, no labels (her: "we will never have anything there").
- Zooming in makes names bigger with the tiles.

## Nicknames
- One per in-game ID (table player_nicknames), set by battle planners (her: "Whomever can do the planning and put
  people on the map, those can edit"), read by everyone signed in.
- Set and shown only on the maps, next to the player on the spot picked; never on profiles (her, 11 Dec: "I don't want
  them to be able to change their nickname in their profile ... We can only add it on the maps, and that's the only
  place we display it"). The map's player search finds a nickname and shows it after the name; other searches don't.

## Editing a map
- Follow the site's conventions; never invent controls (her: "if we edit or change something in one way throughout the
  site, then players know where to find it"). Drafts follow the Fortress drafts row: the name in a picker, typed in
  place while editing, the open draft's actions at the row's end.
- The drafts row stays one line: the name in its pick, then Edit, Private, Publish, Delete written out; a long name
  ends in "..." first. Private is a choice with the lock, on every drafts row (Fortress too).
- The map's tools sit over its top edge, on a darker band in the page's colour, level with the rules' drafts row.
- The spot's card says what each thing does: picture, name, nickname, Swap in, Lead (a tick box), Remove from spot
  (clears the name), a cross to close.
