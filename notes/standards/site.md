# The site: name, navigation, sections, pop-ups, scrolling

Applies to every event and page. A page or event never draws this element another way; an event's own file says only where it differs.

## Name

- The site is called State Hub, not State Events. The browser tab reads "1458 State Hub".
- The logo reads "1458 STATE HUB": the state number largest, in the accent blue, with
  STATE over HUB stacked to its right in white, the two words the same width and
  together as tall as the number.

## Navigation

- The top row is navigation, not a panel. It is a band of its own tone across the
  full width with a line under it, and the logo starts on the same left margin as
  the page content.
- The clock in it always reads game time and takes no setting.
- Sections: Calendar, Fortress, Transfers, the running event, State, My alliance,
  Map, and Admin behind the gear.
- Six sections have pages of their own. Calendar and State have none.
- On a phone the sections are in the top band too, as its second row: one line that
  scrolls sideways, fading at an edge while there are more past it, with the open one
  kept in view. There is no bar at the bottom of the screen.
- Section colours (Roxanne, 24 Nov): every section has its own colour, and all of them
  have the same lightness and the same amount of colour; only the tint changes. Measured
  as the accepted ones are: about 75–81% lightness and 72–83% saturation in HSL (the
  amount of white), not by OKLCH, which made the gold and amber too dark. The
  Calendar's tint is the blue of its logo (public/images/events/calendar.png). The 1458
  takes the open section's colour. Buttons on a page are in that page's colour. The
  second colour is almost white with the section's tint, much lighter than the main one.
  Pop-ups use the page's two colours too (24 Nov).
- A whole page has one first colour and one second colour, everywhere: its accent, its
  buttons, what it marks (current phase, holders, our group) and its pop-ups. No other
  accent colour on the page (Roxanne, 24 Nov).
  The rule is kept to avoid clutter; "however, if a page has 5 types of something I might
  choose to use 5 colours" (Roxanne, 26 Nov).
  Fortress's second colour is 35% of its violet with white (Roxanne, 24 Nov; she tried
  55% and went back to 35%). Tyrant's is 50% of its cyan. The Tyrant section reads
  "Frostdragon TYRANT" (TYRANT in capitals in the first colour) (24 Nov).
  Accepted 24 Nov: Calendar #8BB7F4, Fortress #B0AAF1 (gold and cyan at the same
  strength looked too dark to read and are being lightened).
- The open section shows its logo (the Calendar has its own, calendar.png) and its full
  name in its colour, with the line under it on the band's lower edge; the other
  sections keep their short names. On a computer the band keeps its height with the
  logo, sections, clock and Sign in centred on one line. The page's own event title is
  gone: the band names the section (the Tyrant pages' titles are the day only). Built on
  profile-draft 24 Nov.
- Transfers keeps the light gold as its second colour and has a third, only for the
  Timeline's highlight: the blue (#4FA5FC) that lights our group and, stronger, our
  range; our range is written in gold (Roxanne, 24 Nov).
- Transfers #F0D99D and Tyrant #9DDCF0 (lightened 24 Nov, "ok, better"). SvS and
  Hellfire take one of their logo's colours: SvS's blue #8FB5F4 at the sections' strength
  (red read too pink, then too red) and the league's amber #F0CB9D, at the sections' strength
  too (24 Nov). SvS and
  Hellfire's second colour is 35% of their colour with white, as Fortress's. State, My alliance and Map use the Calendar's
  blue.
- Every pop-up uses the page's two colours (Filters, Save for which accounts, the menu
  under the name), and the phone's back closes open Filters before anything else.
- The player page has the colour of the account's alliance: the 1458, its accent and its
  second colour all come from it, one accent and one second colour for the whole page
  (Roxanne, 24 Nov). The alliance's colour is evened first: its tint kept, at the
  sections' lightness and strength, so every alliance reads as clearly (24 Nov).
- The phone's own back does what the site's Back does and nothing more (see "Calendar
  selection" below). It never moves from one section to another: sections are opened
  by tapping them.

## Page names

- Uppercase, a little bold.
- The open one is in the section's colour, slightly larger, with a line under it. The
  closed ones are in the section's second colour, almost white (24 Nov).
- On a phone they sit centred and scroll sideways when they do not fit; on a computer
  they start at the left edge, in line with the content, and the page's own controls sit
  at the right of the same row (24 Nov).
- Switching between them is animated.
- This is how every section moves between its pages. Only the colours change.
- Every row of tabs opens on the tab the player looked at last (Roxanne, 3 Dec: transfers should "open on the tab the
  user last checked", and "I think that's the best practice for all the tabs"): a section's pages, an event panel's
  tabs, its reward lists and their rank, side or day tabs, the Foundry legion. Kept with the player's other choices (on
  the device, and with the login). A tab the page does not show now falls back to the first; a link to a named page
  still opens that page. A new row of tabs is added to the kept choices (src/data/preferences.ts) when it is built.

## Decisions

- The phone's back (Roxanne, 26 Nov): it closes what is open over the page (Details, a
  profile, a pop-up), and otherwise "phone back should actually go to the previous page, it's
  counterintuitive to leave the page instead".
- Font (25 Nov): "let's keep roboto everywhere, decision made - except for the event short
  form, that stays unchanged" (Montserrat). Roboto is installed in the workspace, so
  screenshots are what the site shows.
- Roles. Decided: owner; admins, who can edit anything; alliance manager, one role per
  alliance, held the same by its R4s and R5s; state managers, for the state's planning
  except battles; battle managers, for the battles. Open: exactly which pages and
  actions each one gets, decided as each page is built.
- A new version going live (25 Nov): "how about a reload suggestion when a new version is
  up?", together with the silent reload while the page is in the background; accepted as
  mocked ("yes"): one quiet line at the bottom, "A new version is ready" and Reload in the
  edit button's style. Nothing reloads by itself while someone is editing
  (src/ui/new-version.ts, version.json written by the build).
- The top bar (25 Nov): "it has a problem on pc, it cuts without a reason" (it stopped
  where the page's 1950px ends on a wider screen) "and then I also want it fixed at the
  top, so when we scroll it stays in place". Built: the band runs across the whole window
  on a computer; on a phone it stays at the top while the page scrolls under it.
- Spacing (25 Nov): "I don't like how you add a bunch of space everywhere, same distance
  above and below a row, when some things are connected then it doesn't make sense to
  have them so distanced from each other".
- Reload on the phone (25 Nov): "on reload it still opens an event page on mobile". A reload on the phone opens the calendar; a shared link still opens its event.
- The site is designed for a common monitor (1920 × 1080), then made to look the same on
  every screen; nothing stays squeezed or cut because a narrow width once forced it
  (Roxanne, 26 Nov: "take back all the poor decisions we made because we didn't have
  enough width").
- Text in boxes (26 Nov): "make sure you have at least 2-3 pixels of padding around the
  text in the box ... At least 5 pixels to the right, so you can either center it if it's
  centered or align it to the left and still have room for it to grow."
- Top bar (26 Nov): "the logo can be bigger. It does not need that much space in between
  the top and the bottom ... Half of it maybe. And the calendar fortress, the navigation,
  they cannot possibly be that small ... at least as big as ... the state hub."
- Clock and account (26 Nov), from three versions: "The name is enough ... I have the
  picture and the name ... I like the UTC exactly how it was before, so just adjust it for
  the size. And I like how the line looks. Oh, and the arrow down, but ... make it look
  like the site and like icons." Built: UTC over the time (12px / 20px), the thin line,
  the round picture with the page's ring, the name, the arrow in the icons' style; no box.
- Pop-ups and sheets (Roxanne, 27 Nov): "the scroll still works for the page behind it, and
  it shouldn't. Once that is open, that's on top. That's what's active." While any pop-up
  or sheet is open, the page behind does not scroll (tokens.css).
- Rows never touch (Roxanne, 27 Nov): "It is not acceptable to have items stuck to each other.
  Never ... items never stick together on PC either." (New group's ticked rows.)
- Pop-ups on the phone (Roxanne, 27 Nov): Add player and New group open from the bottom, like
  the profile: "I like them from the bottom on the phone. It makes more sense and it's more
  consistent." The Custom / State / Contact choice is only as wide as its words, centred ("it
  should only be as big as the elements inside it and centered"); it may be redesigned later.
- Scrollbars (Roxanne, 27 Nov): "Don't want any scroll bars anywhere. It should just be
  scrollable. We tell them that it's scrollable by having it faded a little at the bottom.
  That's the standard practice for the entire site."
- Lists keep their place (Roxanne, 27 Nov): "Whenever a list is scrollable and I check or uncheck
  a thing ... it jumps to the top ... I don't want my list to jump when I'm selecting things."
  Every box that scrolls on its own is put back where it was after each drawing (main.ts
  KEPT_BOXES), PC and phone.
- Alliance tags in a row (Roxanne, 27 Nov night): "The alias tags have to be the same width", as wide
  as "www[w]", so any alliance's tag fits.

## Page and card controls

- Page controls and card controls are two different languages. What a card shows
  belongs to the card's design and is settled with it.
- Page controls do three jobs: which things show, the same content shown another
  way, and moving through.

### Moving through dates (7 Dec)

- The step head (shell.ts stepHead), one element for the calendar, Invites and every page that steps through dates:
  the two arrows first, so they never move, then the pin back to now only while now is out of sight, then the date
  (her: "buttons first, the arrows, and then the pin where it's needed after them, because then it won't bother us
  that the month is shifted to the right when we need that button"). A phone has no arrows: the pin at the left edge,
  the date right after it. An arrow that leads nowhere (no past transfers) is gone and keeps its place.
- Pages of cards side by side (the Transfers Timeline, Fortress Phase) have the arrows on the outer sides instead, in
  the event's colour, in the middle of the cards' height or of the screen when the cards are taller. Transfers moves
  six dates a step; Fortress one phase. A sideways scroll steps Fortress too.
- The way back (predictions.ts wayBackTab): a tab named by what it leads to ("3 Jan", "Phase 7"), shown only while that
  is out of sight, in the colours of the cards' heads (Transfers gold with dark words, Fortress its purple with white).
  On a computer it hangs under the arrow of the side it went off, without an arrow of its own; on a phone it floats at
  the bottom edge and fades 2 seconds after the page stops moving.
- The current thing on cards (Fortress's phase being played) is marked with the pin, not a button.

## Selection and bars

- On a phone the top bar is kept low: a smaller logo, clock and buttons, and the
  signed-in player's name shown in full on the first row, cut short only when it is
  long (23 Nov). Section pages and page controls sit centred under the title.
- On a phone the clock sits right of the middle, clear of the front camera, and the
  sections row is low (23 Nov).
- The open section is shown by accent text with a line under it, on a phone and on a
  computer (23 Nov).

## Leaderboards

- Filter panels' fade (WSH-52, 29 Nov night): the bottom fade made the whole panel see-through, so the page behind showed
  through it. Shown 48 px and 24 px renders with the panel solid and only its rows fading; Roxanne: "24". Every filter
  panel (the calendar's, State > Leaderboards', Side by side's) scrolls inside its solid glass now, fading 24 px at the
  bottom.
  Tif: asked whether she becomes a full admin or sees only this page, Roxanne: "Just this" (29 Nov night).
  The pair (Roxanne, 29 Nov night): "I only want to fetch the info for the 2 states, i don't want to keep it, once someone
  requests 2 states they show for everyone until other states are requested, we are not gonna store all these states or
  get updates on them, we manually refresh them", then "I mean, we're gonna store it, but overwrite it when we type other
  states".

## Admin (her, 12 Dec; live)

Compare keeps its tab; Settings, Roles and Alliance requests are three cards on one page ("everything else is useless").
Its settings being mingled is known; per event later, not now.
