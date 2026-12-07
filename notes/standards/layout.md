# Layout: the frame every page sits in

Set in stone by Roxanne, 7 Dec 2026: "We're going to implement all of them. Those are set in stone rules from now on."
They are the web's established practice (Material Design, Apple's guidelines, Bootstrap and the like). Her elements keep
their designs; this frame decides where they sit. Every value below is decided with her, one at a time ("you're going
to ask me to fix one by one every of them"); a value not yet decided is marked open, and nothing open is invented.

1. One container for every page: the same side margins and the same rule for how wide content may get, defined once.
   Tabs and content start in the same spot on every page. Values: open.
2. One layout grid: a fixed number of columns with fixed gutters; every page places its parts on it. Values: open.
3. A few breakpoints, the same everywhere (phone, laptop, wide screen); components keep their design, and a wider
   screen shows more of them (more cards to a row), never wider or spread-out ones. Values: open (today 1000px is the
   only one shared).
4. Fluid type and spacing within bounds: text and spacing grow smoothly with the screen between a smallest and a
   largest size. Scale: open.
5. Design tokens for sizes, as for colours: one spacing scale, one type scale, one radius scale in tokens.css, and
   every size on the site uses them. Scales: open.
6. A few page templates (for example a full-screen board, a main area with a side panel, a single column for forms);
   every page uses one of them. List: open.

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
- How big everything is: on a computer, every size grows with the screen from her laptop at 125% (1480 x 740, where
  1rem is 16px): 1rem = the smaller of the window's width / 92.5 and its height / 46.25. No maximum width below 4K: she
  chose this over sizes that stay fixed and over a frame that stops at a width ("1st. 2nd and 3rd are horrible"). The
  upper bound of rule 4 sits at 4K, 3840px wide ("Yes, that seems appropriate"): past it nothing grows (1rem at most
  41.5px). The lower bound, between phone and computer, is still open (point 4).
- Where things go (her yes, 7 Dec): one row under the top bar; the tabs or the title start at column 1; filters and
  buttons end where the area they act on ends (column 8 over the main area, column 11 when there is no side panel);
  a side panel's own buttons stay inside its card. Invites: the transfer's date at column 1, Add and Edit at column 8.
  Open: the Invites lists fill columns 1-8 with no padding left and right. Her way (7 Dec): "only the line should have
  full width, everything else including the table names should have some padding"; and one view for a row on a
  computer, no switch: "the name and ID with the copy button, then the contact, then the troop types, then the
  leaderboards, then the power, then the over cap/ready/sent/transferred status".

Checked at every resolution she uses before she sees anything: phone 384 x 832, laptop 1864 x 950 (100%), laptop at
125% about 1480 x 740, monitor about 2480 x 1300.

Not this frame: scaling the whole site as one picture (branch site-scale, 7 Dec), which is not the common practice;
it is not merged.
