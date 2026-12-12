# Page style

Applies to every event and page. A page or event never draws this element another way; an event's own file says only where it differs.

## Page style

How a page is drawn, taken from the approved pages: the player page, the calendar and
its Filters, Fortress Phase and Season, the Transfers Timeline. Every new page, a basic
one too, is drawn this way from the start. Accepted by Roxanne on 24 Nov. The working
pages (Invites, Records, My alliance, State, the event pages, Map, Admin) follow it
through their shared parts in src/ui/data-table.ts: build new basic pages from those
parts, never from glass sections, browser dropdowns, filled buttons or filled pills.

## Ground

- The page lies on the background. No panel around a page, a part or a list, and never a
  box in a box. Glass is for what sits over the page: event bars, pop-ups, the Filters
  sheet.
- Parts are kept apart by space (26px on a phone, 44px on a computer) and by their
  titles. A thin line in the page's colour only where it heads a set (the forts, the
  strongholds), exactly as wide as what it heads.

## Titles

- A part's title is small spaced capitals (14px, weight 800, 0.14em), in the page's
  colour mixed with the muted text colour. Its actions sit on the same line after it.
- A title in the page only when it says what the band and the page names do not: the
  season and phase, the day (white capitals, centred).
- The section and page names are only in the band and the page-name row.

## Content

- Things sit in centred columns: the picture, the name above or under it, a short detail
  line under it. Three, four, five or seven to a line, filling the width on a phone,
  fixed sizes on a computer. Things on one line line up at every row.
- A value is large and bold with its small muted name above it; a rank after it, small,
  in the page's colour (#2).
- The game's own pictures wherever the thing has one: troops, heroes, rewards, events,
  alliances. Rewards in the game's own tile, untouched.
  Every item's longest side is 75% of its tile, centred, the same for every item, as in the game (Roxanne, 30 Nov).
- A player's picture is always the profile's square with rounded corners, never a circle
  (Roxanne, 28 Nov): the corner is a quarter of the picture's size (border-radius 25%), so
  it holds at every size. Only dots, ticks and badges are round.
- No lists with thin lines between rows (Roxanne, 28 Nov: "I hate those lists with the tiny lines").
- No "UTC" after the times on a timeline (Roxanne, 28 Nov: "do not add utc in the timeline, I was wrong, remove them").
- Every pop-up, sheet, menu and search list is glass in the page's colours (tokens.css --popup-glass and --popup-edge),
  never a flat colour (Roxanne, 28 Nov: "we should be consistent, and they're all glass").
- Every time or duration typed on the site is the one time box (src/ui/time-field.ts): the colons
  always drawn, each pair of digits its own spot on the number pad, a full pair jumps to the next
  (Roxanne, 28 Nov: "I can input 1900, and that's not gonna tell anyone anything").
- An alliance is its pill in its own colours (Fortress) or its badge, the tag over the
  logo (player page).
- Three text tones: white for what matters, muted for names of values, faint for what is
  empty or secondary.
- A list of people or things is one line per row, no card per row.
- An empty value reads as meant: one faint sentence, never an empty box.

## Actions

- No filled buttons, and never a filled blue pill for a picked choice. An action is an
  icon and a word with no box: the icon in the page's colour with a soft glow, the words
  running from a tint into white (Filters, Update skill level, Refresh).
- Cancel and Save are a red cross and a green tick with their words, on the title line
  of the part being edited. Save is dimmed until there is a change.
- A pick among a few is words, the picked one bold and lit, the others quiet (None /
  Lvl. 1 / Lvl. 2 / Lvl. 3; Main / Alt / Farm). Two ways to show the same thing show both
  words with the picked one lit in the page's colour (All | Ours).
- The pencil is the cue to edit in place, beside what it changes.
- No count badges, and no labels or notes that were not asked for.

## Editing

- In place, in the same space as what it changes, with a short animation where it
  helps. No form panel and no box around a form.
- A part that is only a form has Cancel and Save on its own title line. A form inside a
  part has a short title in sentence case with Cancel and Save after it.
- Each field's name sits small and muted above it, as a value's name does.
- A typed value goes in the glass field (Add account). A date uses the device's date
  picker inside that field.
- A pick among up to ten is words (alliances by their tags). Only a longer list, such
  as people, is the glass field with a small arrow that opens the device's list.
- On and off is the switch from Filters, with its words beside it.
- In a table, the row being changed keeps its place; its form opens on the line under
  it, across the whole width: Cancel and Save first, then the fields.
- Leaving with changes not saved asks Save or Cancel.

## Tables

- Working pages show lists of records as tables: column names small, faint capitals; a
  quiet line between rows; no box. Cells stay on one line, except written notes.
- On a phone a table wider than the screen scrolls sideways and fades at the edge with
  more past it. Change is the pencil alone on a phone, the pencil and the word on a
  computer.
- On a computer a table is as wide as its columns, and the page starts on the same left
  edge as the page names.

## Controls row

- A thin upright line (.control-divider, 1px, 26px tall, the glass border's colour) stands
  between a page's views and its other controls, about 12px from each, on the phone and
  the computer (Roxanne, 26 Nov: "make this separator standard for other pages too, like
  the calendar").
- The controls keep the same order on the phone and the computer (Roxanne, 26 Nov: "keep the
  same order for mobile and pc calendar icons"): on the calendar, the views, the line,
  Filters, then UTC.

## Top band

- On a phone the open section sits in the middle of the sections' row; once the row is
  scrolled by hand it stays where it was put until another section opens (Roxanne, 26 Nov:
  "the name of the event has to be centered in the navigation bar, unless we scroll it").

## Pop-ups

- Solid, in the page's two colours: a line of the first colour along the top edge, the
  title in the second, the action in the first. A sheet from the bottom on a phone, a
  panel on a computer.

## Phone and computer

- The phone is designed first. On a computer the page is centred (up to 1180px), parts
  that belong together sit side by side, and the page's controls sit at the right of the
  page-name row.

## Colour

- One first and one second colour per page (her decision on navigation). The player
  page takes its alliance's colour, evened.
- Red only for a notice and Cancel, green only for Save.

## Spacing everywhere (Roxanne, 26 Nov: "We should follow that same pattern everywhere")

Every page and panel uses the event panels' spaces below, measured on what is drawn: 15px
from the tabs to the first thing, 15px from a title (or the line under it) to its
content, 25px from one section's last thing to the next title, 15px after the last
thing. The working pages' shared gap (34px phone, 44px computer in data-table.css) and
the profile's own spacing (22px top, 26px between parts) do not follow it yet and are
to be brought in line.

## Room around text (standard, Roxanne 26 Nov)

- Any box holding text, above all one that cuts what does not fit, keeps at least 3px
  above and below the letters and 5px after them, so no letter or shadow is clipped (a
  B's or a T's edge). The layout keeps its place: the room is taken back with a negative
  margin. Spaces between things are measured from the letters, not from that room.

## Her general UI rules (moved from Claude's memory, 1 Dec)

- No huge boxes around everything (boxed tiles or cards): not the site's style (23 Nov). Never dump a control in a
  row of its own in the middle of the page, wasting space.
- Editing is never bare values with a line drawn under them: no proportion, no composition. Editing is designed
  within the page's composition (23 Nov).
- Round numbers for spacing (30px between sections, 20px from a title to its content). Spacing shows what belongs
  together. No wasted dead space: enough room to read items easily, but no needless gaps above or between lists; a
  list stays a compact list, even on a phone (25-26 Nov).
- Items next to each other are aligned: labels on one line, values on one line, whatever each value is (text, box,
  picture). "we never ever allow this kind of alignment for items that are next to each other, we're careful and
  professional" (26 Nov).
- Every box holding text keeps at least 2-3px above and below the letters and at least 5px after them, so no letter
  or shadow is clipped (26 Nov).
- The UI must be fun, dynamic and pleasant to the eye, not forms, lines and text thrown together (25 Nov).
- Reference pictures are cut out and used as they are, never redrawn badly (25 Nov).

## Her design rules (moved from Claude's memory, 12 Dec)

Her decisions, for every page:
- Use the site's own style and colour tokens for every new element; nothing styled from outside. No black, not even
  near-black.
- A graphical site, never a spreadsheet: pictures and layout carry things, not table rows or text lists.
- No boxes around everything and no divider lines inside cards: hierarchy comes from type weight, size and spacing.
- Items side by side stay in line: a longer text makes the whole row taller and never pushes one item's parts below.
- Text gets enough room: no letter is cut at the top or bottom (decorated names, the tails of p and q).
- Something that fades never gets a dark background or band behind it.
- Pick lists use the site's own dropdown, never the phone's or the system's. A control works and reads the same
  everywhere it is used (Cancel and Save as in the other editable parts).
- Page text holds only what the reader needs to act on (when, what to do, why), worded from the game. No "we/our/us",
  no rank names (R4/R5).
- No width cap, size limit or bound on a page without her yes; pages stay consistent with each other (7 Dec).

## Cards on one page (her, 12 Dec)

- All the cards on a page have one look; on an event's pages that is the timeline's card ("They should all look like
  the ones in the timeline"). Columns side by side have their titles in one row above them and their cards start at the
  same height.
- On the phone, a page whose computer view has columns side by side shows each column as a small tab under the page's
  tabs (Tyrant, 12 Dec).
- An icon never has its name written beside it (her, 12 Dec: "if you use an icon, you don't have to write the name too").
- A test or debugging control is a small box by the tabs, never a big button (her, 12 Dec).
