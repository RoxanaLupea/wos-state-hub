# Event panel: head, tabs, notes

Applies to every event and page. A page or event never draws this element another way; an event's own file says only where it differs.

## One event, many tabs (Roxanne, 1 Dec)

- An event is the whole thing the game shows under one name; its tabs are its parts and are built into it, never as
  separate events. It is added once to the calendar and the filters. "This is just one event, it's the harvest
  festival and it includes all the rest ... we need to build them as a whole and only add them once in the calendar
  and filters." The models: Frosty Fortune, Tundra Arms League, the mini games ("5-6 tabs with all kinds of stuff.
  The information is compiled from all of them").
- Special events (Harvests and Feasts is the first and "sets the tone for the rest"): the event's own tabs at the top,
  as in the game (Menu, Gourmet Rally, Kasia's Wish House, King of the Meadows ...), and under the one picked, its Rules
  and all the rest: "for special events we want the event tabs at the top with rules and all the rest underneath".
  The festival itself is the panel, not a tab ("Harvest and Feast is the actual festival. It shouldn't be in the tabs").
  The top row is all icons (Roxanne, 1 Dec): Timeline (the site's clock with three short lines, in the event's colour
  going into white, like the edit button), Packs (her gift picture, packs/gift.png), then the parts' logos in the game's
  order, "logo without the text at the top, and only the selected one has the text". The panel opens on Timeline: the
  festival's timeline, with every part that runs on its own dates (Menu, King of the Meadows, Kasia's start and end, the
  Harvest Festival feast). Packs holds the festival's own packs. The row scrolls sideways when it is wider than the panel,
  as every tab row does ("The top row is not a problem because it's crawlable"). An open name takes short lines, at
  most 2 (Roxanne, 1 Dec, "I hope they still stay on 2 rows. 3 rows is too much"). Under the open part, its own tabs, only
  the ones we hold ("if we have the rules or packs or missions, but only if we have them"), written as the second row
  of tabs on reward pages (words, no line under them). Gourmet Rally's three tracks are
  drawn as Fishing's club, under its own medals (clubMedals).
- In the code: a whole event's tabs gather each part's content after its own, under the part's name (event-panel.ts,
  tabWithParts); a part's own panel still opens from its line in the timeline. State of Power keeps its own way.
- The typical event that pays: its packs (deals), and its competitions with rankings (Harvests and Feasts has one for
  cooking and one for building, like King of Icefield).
- An event whose versions differ (Armament: Fire Crystal and Design Plan; Officer Project: Essence Stone and Charm
  Design) keeps each version in its own tab, with that version's tasks and rewards: "If it makes sense and we can keep
  them in separate tabs for fire crystal and design plans, I would prefer that."
- Packs (the Top-up Center at the top) are packs: no ranking, no rewards, only packs to buy. A pack that comes back in
  versions (Artisan's Trove: Charms, then Chief Gear) shows the running version's logo on the calendar, "so they know
  which one it is", and each version has its own packs. Such a pack is one event with versions (Artisan's Trove:
  Charms, Chief Gear; Dawn Market and Dawn of Wisdom), each run marked with its version: the calendar shows that
  version's logo and name, the panel that version's packs (her yes, 1 Dec: "If that's the best way to handle it, yes").

## Decisions

- The head's date, repeat and alliance-time forms "don't apply to svs or sunfire, they're
  locked" (25 Nov): no edit in the head of SvS, its parts or Sunfire (datesLocked in
  the catalog).
- The round pencil in an event's head is replaced "with the edit button I already sent
  in the colours of the event" (25 Nov). Every edit button in an event panel takes its
  event's colour.
- The SvS panel (25 Nov): "15px from the title to the content, 25px in between sections,
  15 from the top and 15 on the bottom", measured on what is drawn. "In the timeline the
  blue and red from the bar should match the blue and red used in the results tab, with
  peak red in battle going to green for triage" (lineColor in the catalog). "MATCHMAKING,
  PREPARATION, BATTLE, FIELD TRIAGE in a smaller font, bigger than the others but not
  this big" (13px).
- "The section titles in the panels should be the same too, size, colour, padding,
  weight, this is the part where we make sure we make the panel a generic item" (25 Nov).
  Then: "I like the accents but i think we should keep the titles a generic almost white
  colour, it's better to read it like that, the accents are in the background of the
  panel, the lines and icons" (.panel-title in event-panel.css).
- "The panel background, for svs doesn't seem to use the event colours like sunfire or
  others, all of them should" (25 Nov): every panel and card is tinted with the event's
  two colours as its bar runs, the first from the top left, the second (colorEnd) from
  the bottom right (tintedPanelStyle).
- "Also the same size for things, king of icefield days seem quite big and the colour of
  the timeline bar is too intense, follow the svs example" (25 Nov): a timeline's row
  names are 12px like the SvS days (the stages stay 13px capitals), and every line is as
  soft as State of Power's (softLineColor in event-panel.ts).
- An event's phases are bigger sections: written like State of Power's stages, 13px
  capitals ("Yes, much better", 25 Nov, on Tundra Arms League). Built for every event with
  phases in event-phases.json (event-tree.ts marks phase rows as stages). Day themes such
  as King of Icefield's stay 12px, like the SvS days.
- "The space before matchmaking is a little too big, the space between phases,
  matchmaking and prep and then prep and battle has to be equal" and "the space between
  a phase title and the content has to be the same too" (25 Nov). Measured on what is
  drawn, not on the boxes. "I am a fan of round numbers, so the spacing between sections
  30 px, the space between the title and the content 20 px" (25 Nov).
- Alliance's registration plan (Roxanne, 27 Nov): the game's Registration note goes ("I don't
  like it"); R4s set a message there, "something like register to middle lane with this ratio",
  "shown underneath like all the time, not expandable". The button "Add note" is accepted. A
  note is added once and kept for all future events of that kind ("When we add the note, we add
  it for all future events. And in future events, that changes to edit note. So we only get the
  add once, and then it moves to edit"). Members see only the note, no button; with no note they
  see just Registration. It must look different from an instruction: "These are actual
  instructions, a plan to follow ... it has to be like a banner or something that screams at
  them, look at this."
- The date and repeat forms (Roxanne, 27 Nov): "even if I need it, that is the worst possible way
  to let me edit anything ... It's only confusing me." When the admin menu is designed, changing
  an event's dates is designed anew there, not moved over as these forms.
- Folds in tabs (Roxanne, 27 Nov): "we do not need the arrow now, since we split it into tabs ...
  remove it for Alliance Championship and ask me if we're gonna keep it for other events as we
  move on." Done for Alliance Championship (event-panel.css); ask for each other event in the
  review.
- Notes on reward and mission pages (Roxanne, 27 Nov): "make the long text more white and smaller, I
  still wanna be able to read it". Built: 10.5px in the muted (lighter) tone, every event (replaces
  "11 px, faint" of the Reward lists entry).
- Tabs inside a page (27 Nov): "tabs should be centered, they don't look good if they don't take up the
  full length". Every rank-tabs row (reward lists, tiers, missions) is centred. Tundra Arms League's
  second row (Legion, Alliance, State Rewards) is words with no line under it, the open one underlined
  in the event's colour: "yes, better".
- Two levels of tabs (27 Nov): "we do not want 2 rows of tabs, so it's tabs and then something else for
  tabs, but not the main tabs". Only the first row of tabs inside a page splits its line; the levels
  under it are the centred words (Legion · Alliance · State Rewards), underlined under the open word.
  "just make them the same width, win and loss": every word of a lower level of tabs gets the widest
  word's width, so the underlines match.
  "all sub-tabs. Make them the same width, a little bigger than the biggest, and place them nicely in
  the center": 10 px more on each side of the widest word, 10 px apart, the row centred.
- Tab order (Roxanne, 27 Nov night): "no, timeline, missions, shop, shop is always after missions".

## Selection and bars

- Every event has the same tabs, in the same order, showing only those it has:
  Timeline, Rules (requirements, rules and predictions together), Points, Rewards,
  the tabs only one kind of event needs (Battles, Total score, Alliance times),
  Missions, Results, Mine (23 Nov). Whether Missions joins Rewards is still open.
- An event's timeline is the first of its tabs; there is no separate button to switch
  between timeline and info (22 Nov). The panel opens on Timeline, or on the tab the
  player looked at last when the event has it; its inner tabs too (notes/standards/site.md, 3 Dec).
- An event's info is in tabs, one per piece: Requirements, Points, Rules, Predictions,
  Rewards, Missions, and the event-specific ones (Showdown's total score, the
  fortress battles, alliance times, results to come). Only the pieces an event has
  get a tab. When the tabs do not fit, they scroll sideways. Each tab is designed
  when we get to it. The other name, the event's note and the date's note show with
  the name at the top, not in a tab.
- An open event's way back, its head and (later) its tabs stay at the top of the panel;
  only what is under them scrolls. Where there is more to scroll, the edge fades out
  instead of cutting the rows off.
- A Missions tab goes on the events whose missions the owner has found in game: TAL,
  Treasure Hunt Drill, Dreamscape Memory (daily missions, list not sent yet) and Wild
  Brawl. More are added as the owner sends them.

## Reward lists

- The tier: "we need to have the tier set and saved somewhere... all the events that have it,
  we need to be able to set the tier." She did not like "TIER Ultimate" as a line; shown for
  now as a chip in the head ("Ultimate tier").

## Head

"If I approved something for the header of Alliance Championship, it's approved for every
other event because they have to be the same." Results sits where it was approved, on every
event. "I said edit will not be there": no Edit in any event's head. The date, repeat and
alliance-time forms it opened go to the admin menu (to be designed).

## Leaderboards

- Event panel tabs (Roxanne, 29 Nov): "I want the tab, meaning the tab on the top is gonna scroll along with the
  content", "every panel, not just this one". The event's name stays; the tabs scroll up with the page.

## Events of young states

- Rates (30 Nov): "rates are always in an i". Every event's chances open from the "i" in its head as the Reward Rates
  sheet (Kasia, Lucky Wheel); a price list in a currency (Tundra Trading Station's trades) is not chances and stays in its tab.

## Event panels (owner, 25 Nov: "we need the same rules for panels and we design using them")

Set once in event-panel.css and taken by every panel; a panel with an exception keeps
only what makes it one (the room its letters, digits or bars leave over and under them).
- Spaces, measured on what is drawn: --panel-top 15px from the tabs to the first thing,
  --panel-title-gap 15px from a section's title to its content, --panel-section-gap 25px
  between sections, --panel-bottom 15px after the last thing.
- A section's title: .panel-title, 14px bold capitals with wide spacing, almost white
  (--text). A result (WIN, LOSS) on the right of the same line. A title inside a section
  is one step lower: the words as written, white, bold, 14px.
- The event's colours are in the panel's background (both of its colours, tintedPanelStyle),
  its lines and its icons, never in the titles.
- A way to another page: pageButton (the edit button's style with the open icon), as
  "SvS Records".
- Timelines: phases and stages 13px capitals; days, steps and openings 12px; the current
  row has the pin; lines as soft as State of Power's. A row is as tall as its words (7px above
  and below the words, 5px above and below the date and time); lines beside each other sit
  20px apart, centre to centre; each moment's time is written once (27 Nov).
- Font: Roboto everywhere; the short form of an event (SvS, TAL) stays Montserrat.
- An event's Shop tab always comes after its Missions tab (Roxanne, 27 Nov night: "shop is always
  after missions").
- Tabs inside a page (reward lists, tiers, missions) are centred (27 Nov: "they don't look
  good if they don't take up the full length").
- Reward rows longer than a phone line (6): the extra rewards on the first line, the rewards
  every rank gets on the second, so those line up under each other (27 Nov: "keep it as a
  practice for other rewards that overflow"). Done by rewardLines for every list.
- Reward lists: six tiles a line, together as wide as the panel leaves after the rank
  column, so every tile on a screen is the same size (27 Nov: "6 works"). Amounts from 1,000
  are written short (3.6K, 200K, 25.6K). Sections that are one or the other (winning / losing) are
  tabs, not lists one under the other (27 Nov).
