# Calendar: grid, bars, controls, views

Applies to every event and page. A page or event never draws this element another way; an event's own file says only where it differs.

## Decisions

- The Next up / Then cards say State of Power for its parts, "the stage can be under, so
  State of Power SvS / MATCHMAKING" (25 Nov). "Only where there's space we will write
  the full thing" (as on the calendar's bars: otherwise SvS), and "the size of the stage
  font will be considerably smaller" (25 Nov). Castle Battle opens the whole State of
  Power too, in its colour (her 25 Nov rule that a part opens the whole SvS).
- The cards go per event: "we're not gonna show all of them, it will be shown per event,
  so it will show next up svs matchmaking then it will turn into now svs matchmaking and
  then it will be now svs preparation" (25 Nov). Built: State of Power has one card from
  Next up to its end, "Now" while it runs with its current stage and when that stage
  ends; the other card is the next event. Other events keep Next up / Then.
- "We also said that the MONDAY/TUESDAY and so on will be fixed and only the calendar
  scrolls" (25 Nov): on a phone the day names stay under the top bar while the weeks
  scroll, taking the bar's tone once held; a computer already scrolls only the weeks.
- Day names and dates while the calendar scrolls (25 Nov): "the days and date stay on, once
  we've passed a line of dates - they're not visible anymore or they're next to the days
  bar, then we display them at the top, so only the actual numbers change when we scrolled
  to the next week, on both phone and pc"
- Phone calendar (25 Nov): "the filters and all that should always be visible and the head
  of the table stays the same, only the rest of the calendar scrolls, and when we move from
  week to month i need the month to open at the top and see a short animation of it
  scrolling to the current week"
- Phone calendar controls (25 Nov): the one line accepted as shown ("I like how the one
  line looks"): the date, the views, Filters and UTC; Filters and Today as icons; a week
  without its year. "but i don't like how the background changes, we should still see the
  top like we do here" (her screenshot: the line on the page, the calendar's rounded top
  with the day names on its glass).
- Calendar icons (25 Nov): UTC's swap and Filters' funnel from her two pictures ("Use these
  as inspiration and the style of icons we used in other pages, and the page colours
  too"); "for consistency today should have the pin icon we use in the panel".
- Phone calendar (25 Nov): icons accepted ("I like this"). "next and then at the top and
  when we scroll they will dissappear and the calendar stays full page, so when we scroll
  first they get smaller and fade away and the calendar with the filters go stick to the
  top, then we scroll through the calendar".
- Calendar on a computer (25 Nov): "the filters should be up to the right edge of the
  calendar, the rest will stay free for notifications like, update skill level/foundry
  power".
- Phone calendar opening (25 Nov, replaces "today's week in sight" on a phone): "Top. If
  we press on today they get smaller, calendar goes to the top and then it's scrolled, a
  tiny animation, not too long, but we need the user to understand what's happening".
- Held dates (25 Nov): "On pc, I need the items to fade a little as they approach the top,
  and try to do the same on the phone"; "the fade happens over a big area, it can bee more
  narrow"; no weekend tint in the held dates ("that doesn't have to happen in this bar
  because it looks funny"); the band never darker than the calendar ("i don't understand
  why the top has to get so dark to make something fade"). "changing from utc to mine
  shouldn't change the positions of the swap icon or the view icons".
- Year view (25 Nov): "I think we can keep only week and month, this is hard to read and
  we already have everything in the monthly view, don't delete it yet, just disable it
  for now, in case we have to bring it back" (YEAR_VIEW_SHOWN in shell.ts). "with the
  extra space see if we can separate the 2 icons better from utc and filters, we don't
  want them to look like 4 settings when there's only 3".
- Bar colours (25 Nov): "you know how I said that the colour will be light to dark, left to right? i think we want dark to light left to right for all of them". Events with two logo colours run from the darker of the two to the lighter.
- Yellow events mockup (25 Nov, rejected): "they look the same to me, shitty yellow almost brown, depressing and ugly, worse than what we had".
- Calendar bars (26 Nov): "we need to define 2 calendar rows or bars, one of 1 line, one
  of 2 lines, and be efficient about how we display them." Fonts and heights the same
  everywhere.
- Phases on one-line bars (26 Nov): "they have to be written in caps", "leave a certain
  amount of space that makes it clear that it's different, and then add the face there",
  "the name of the events will be in normal font", "I do not want that change for events
  where we have 2 rows ... the sub faces stay written like they are right now", and in the
  day's card "where we have registration, battles, those are again faces, need to be
  written in uppercase". The card's icons were "too big for those fonts".
- Rows (26 Nov): an event's battle day goes on the same row as its Voting and
  Registration ("tied together in the same row, even though we have like 2 days of gap");
  a run that is ending and the next one starting do not have to share a row (Hall of
  Heroes).
- Versions of one event share a row (3 Dec): "all pairs should be displayed together" — the two
  Dawns, the two Artisan's Trove events, Armament's and Officer Project's two versions. They stack
  only when their times overlap. Catalog: sameRowAs (event-types.json). The top band "takes up a lot of the screen, and it shouldn't"; the sections in
  the site's font; no scrollbar on the calendar ("I never asked for a scroll bar"); equal
  edges on both sides; day names never cut; dates a little smaller.
- Phases on one-line bars, after trying them 12px after the name (26 Nov): "I don't like
  this ... I want it centered ... Yeah, center it." Preview and Matchmaking too.
- Short forms on bars with phases (26 Nov): "we have the AC there because in the case it
  does not fit, then we will use the AC instead of Alliance Championship ... we should have
  in uppercase AC and then the face ... Mobilization, Showdown, Championship are also
  accepted." Built: the full name, then the short name, then the short form, whichever
  shows the phases.
- Calendar head (26 Nov): "a lot of spacing for Monday, Tuesday ... and then the numbers
  ... that bar at the top for the dates becomes quite tall." Built: 8px from the day names
  to the first dates, dates 6px under a week's line and 4px over its bars.
- The calendar's fade at the bottom (26 Nov): "it should be like half a row, maximum 1
  row. We're wasting a lot of information at the bottom." Built: 16px, half a bar row.
- Calendar month controls like Invites (Roxanne, 26 Nov): "The arrows, I think we already
  established that we are gonna do them in the same style as the icons, and that they will be
  after the month, and the pin icon is missing for when we go to other months ... it has to be
  the same format here too, and on the phone, it has to be consistent". Built: the date, then
  the pin back to today (only while today is out of sight, the icon alone), then the two arrows
  in the icons' style; on a phone the pin after the date and no arrows. The date keeps the room
  of its longest title so the pin and arrows don't move.
  Replaced 7 Dec by the step head (site.md, "Moving through dates"): the arrows, then the pin, then the date.
- Screen 1 review, computer (Roxanne, 26 Nov):
  - Today's line under the day name: "almost stuck to 26th. It can go up a pixel or two."
  - "Bear Hunt is not BH ... Bear Hunt is BT, because it's Bear Trap 1, Bear Trap 2."
  - SvS Castle Battle: "I don't think we should write Castle Battle under Battle ... just put
    the icon of the castle and the lines where they need to be."
  - The day's card: "if we have timeline and all day, why can't we have the date included in
    that and the panel go higher a little?"; "if we don't have an event set, then it only
    makes sense that the panel borrows the accent of the calendar ... blue, but also some of
    that warm ... peach". Built: the date and "Game time (UTC)" as the card's head, the
    card in the calendar logo's blue and peach.
  - "I do not want a round picture. And make sure it's not stuck on the bottom row."
  - "the clock can be bigger. The numbers ... heavier and bigger, and the UTC is good as it
    is", the clock about the photo's size.
  - Next up and Then: "We either put the face or we don't ... The date has to be in the same
    font, same spot too, and the size of the icon has to be the same ... I would put all 4
    rows aligned to the left and make the icon bigger." Built on the computer; the phone
    tiles are as approved.
- Calendar controls on a computer (Roxanne, 26 Nov): "The entire bar from above the calendar
  can have bigger everything ... the month, I like that it's not as big as before, but this
  is ridiculous. This is way too small. It should still have space at the top, but like be
  positioned better in general, like lower and bigger font ... all the icons to be bigger.
  They're so tiny that you don't even know what you're clicking ... make sure all of those
  are aligned with the arrows, and filters in UTC should be at least as big as the selected
  view". Built: the month 28px ("I need like 28, I think"), every icon 24px (arrows and pin 22px), Filters and UTC 15px,
  all centred on one line, lower in the same row: "The space between the calendar and the top
  needs to be exactly the same" (the calendar starts where it did).
- Calendar views on a computer (Roxanne, 26 Nov): "two icons for weekly and monthly are too
  close together ... put a little space in between now and in between them and the rest":
  12px between them, 20px on each side of the line after them.
- The day's card head on a computer (Roxanne, 26 Nov): "what is that game time UTC note? I
  don't think I asked for it, and maybe we wanna write timeline in caps, and then the day,
  like the date after that on the same line. There's no point in having like 1, 2, 3, 4 of
  them". Built: "TIMELINE" in capitals in the section's colour and the date after it on one
  line, then All day; the "Game time (UTC)" line is gone there (the UTC button says it).
- The phone too (Roxanne, 26 Nov): "apply these changes to the phone too, because we're also
  defining like the panel ... By these I mean the logic changes in like where we moved
  things, not sizes." Built on the phone: the day's card with TIMELINE and the date on one
  line, no "Game time (UTC)" line, the calendar's two colours; Next up and Then with their
  phase on both and the four lines beside the logo, the logos level from the top. Phone
  sizes unchanged (logo, month, icons, spacing).
- Phone tiles (Roxanne, 26 Nov): "it's gonna be next up, it's gonna be SVS and matchmaking,
  but I don't understand why you didn't use AC for Alliance Championship ... I don't
  remember us setting like the title on 2 lines. So it's gonna be AC and registration, and
  like all 4 lines will be aligned and the entire panel should be narrower. It's way too
  tall now for no reason." Built: on a phone the name is one line, the event's short form
  where it has one (SvS, AC); both tiles' four lines level.
- Tile logos (Roxanne, 26 Nov): "We care that they are the same in their own card ... maybe
  5 pixel padding to the left and right, and then centered vertically would be better for
  any icon we'll have from now on. That gives the text also more space, and I like it
  centered on the left and with the date on the same alignment." Built: 5px from the card's
  edge to the logo and from the logo to the text, the logo centred on the four lines.
- Phone bars (Roxanne, 26 Nov): "make the Sunfire Castle logo bigger, center it in the
  battle space, and align it with the text"; "Aren't like all the stages too high? ...
  Preparation, Battle, Field Triage is higher than State of Power. That shouldn't be
  possible. That should be centered. And then City, Basic Skills ... should be centered
  with those lines ... the entire line can still display all of this, but be less tall";
  "You forgot to make matchmaking uppercase ... State of Power and Matchmaking are a pair
  ... they don't have to be so far apart, and second, they have to be centered in the
  space they have. TAL and Preview, the same." Built: every two-line bar on a phone 32px
  (was 34), the name and the parts on one baseline, line 2 close under it with each white
  line centred on its letters, a phase under the name in capitals; the castle 14px in the
  middle of Battle, level with line 2, without its own lines (no room on a phone; the
  computer keeps them).
- Next up / Then, an idea kept for later (Roxanne, 26 Nov): "What if next up and then are
  actually above, are written above the logo and in a whiter font, and then the 3 rows and
  the logo are centered under that." Tried and taken back the same evening: "I like the
  idea, but everything is too low and too much to the left ... I want to put the cards
  layout back and just keep this as an idea for the future when I have time to go over it
  ... it looked better before." The tiles stay label, name, phase and date beside the logo.
- Phone bars, second pass (Roxanne, 26 Nov): "I think we need like 1 or 2 more pixels in
  between them, but also they have too much padding on the top and the bottom right now.
  Make sure all the subfaces and everything have the same size. Like battle and field
  triage in preparation in SVS are for sure smaller than the others." Built: two-line bars
  30px, 2px more between the lines and less above and below; every smaller word 9px (the
  parts were 7.5px, the second names 7.9px).
- Calendar rows (Roxanne, 26 Nov): "I want Foundry and Canyon closer together ...
  mobilization is gonna run for most of the week. It's actually the longest run, which is
  why I would put it first. Then I would put Fortress Battle and TAL because they take up
  a lot of space. Then Alliance Championship and State of Power because then again they take
  up a lot of space ... I like that all the bears are on the same line interconnected with
  the Crazy Joe, because it gives you a bigger picture". Tried: events are packed into rows
  as before, then the fullest rows go first (not yet confirmed).
- Week view (Roxanne, 28 Nov night): "the week should just follow the month. It's exactly like the month, but for a week."
  Invites on the computer (Roxanne, 28 Nov): "it's fine even if it doesn't fit right now, because that is one of the things
  we have to redesign, because they were designed on the bad format resolution thing."

## Grid

- The day names are in capitals: the full name on a computer (MONDAY), three letters on a
  phone (MON). They stay put above the weeks; only the weeks scroll, in their own box,
  under them (no sticky row with a backing).
- On a phone the day names (10.5 px) and the dates (12 px) are smaller, with less room
  above the bars.
- Calendar controls on a phone (approved 24 Nov, mock-up shop2, built on profile-draft 24 Nov):
  the second row has the three views as calendar-page icons on the left (Week one row of
  days, Month two, Year a stack of pages; the open one bright with a line under it, no
  buttons) and Filters (funnel and word, no box, no count) on the right. Filters opens a
  sheet from the bottom, "Show on the calendar" with Done: each category (State,
  Alliance, Personal, Deals, and Packs to come) with a white-on-glass switch and "6 of 7",
  its events under it in two columns with their logos, on bright, off grey and dim. This
  replaces the category chips of 17 Nov. No filled blue buttons and no count badges, ever.
- Today shows only when today is out of sight (another month or week); the month name
  keeps its place. UTC is one word with a swap icon that flips to MINE.
- On a computer the two rows are one: the month on the left with the arrows and the pin (order: site.md, "Moving
  through dates")
  (a computer cannot swipe; see 26 Nov below); the views, UTC and Filters on the
  right. Filters opens as a panel under it, three events to a row, the page not dimmed.
  Shown 24 Nov (cal-desk); the arrows were added in the build.
- Today is always in sight when the calendar opens (the site, the section, Today, another
  month or view): the weeks scroll so today's week is the first one, or to the bottom near
  the month's end.

## Selection and bars

- Selecting in the calendar: tapping a day picks the day;
  tapping a bar, or anything on it such as a ticket, lights the whole event and
  opens its timeline, marked and scrolled to the current phase if it is running,
  otherwise to the phase tapped. Nothing closes the selection; it changes only when
  another bar or a day is tapped. A day and an event are separate: the panel shows the
  day's timeline or the event's timeline, never one from the other. On a computer the
  panel has no Back button. On a phone, Back closes the panel and shows the calendar,
  whether a day or an event was open. The one exception: an event opened from a day's
  timeline gets a discreet back, to that day, on a computer and on a phone.
- Castle Battle belongs to its State of Power: it shares the SvS's opponent. Tapping it
  inside State of Power's timeline stays in State of Power, with its row marked and its
  info shown, as in the old app.
- A white line on a bar shows its time on hover, as a small label. A tap that does
  land on one shows it too; any other tap on the bar opens the event.
- The event open in the panel is marked on every one of its bars with a white line just
  outside the bar (so it never crowds the text) and a small glow in the event's own light
  colour. Its bars are not lightened (that made their text hard to read).
- Text on every bar is white. Names have a thin border in one deep indigo (#2B2752) for
  every event, never black. Small text (the second line, phase names, short names,
  ticket counts) gets only a soft indigo shadow, because a border blurs letters that
  small.
- On a computer, a bar's second line of day names is 10.5px (it was 9px), and 12px on
  screens 1700px and wider, where two-line bars are 2px taller to make room.
- On the SvS bar, Castle Battle showing as its logo instead of its name is fine on a
  computer too: it sits under BATTLE, so the logo says as much as the word.
- An event's short name after its name (SvS, TAL) is in Montserrat, smaller, in spaced
  capitals. Deals have no short name (Frosty Fortune, with Treasure Hunt Drill and
  Emporium of Enigma, is a Deal), and neither do Foundry Battle and Fortress
  Battles. Flame and Fangs is F&F, Frostfire Mine is FF.

## Packs and special events schedule

- An event's bar ends when there is nothing left to do in it, even when the game's calendar runs
  longer (Roxanne, 29 Nov, when asked whether Alliance Championship should run Monday to Sunday
  like the game's calendar card: "How many times are we going over this?", then "So i never told
  you that there is nothing to do after the last battle?"). Alliance Championship stays Monday
  00:00 to Friday 12:00, the end of the last battle; the game's card shows Mon 00:00 to Sun 24:00.

## Calendar bars on a computer (standard, 26 Nov)

- Two bars only: one line (28px) and two lines (42px). Two lines only where a bar needs
  them: SvS (parts over its days) and a week with tickets.
- Every event logo 22px; the name 14px, written as it is; the short form (SvS, TAL) 10px
  in Inter, on the name's line.
- Every smaller word on a bar is 12px. A phase is in capitals (weight 800), centred in
  its stretch, or in the room after the name when its stretch starts under the name, and
  never closer than 12px to the name (Roxanne, 26 Nov: "center it"). On a two-line
  bar the days under the parts stay as written, centred in their days.
- In the day's card a phase under an event's name is in capitals too, and the logos are
  sized to the two lines beside them (32px; 24px in the timeline).

## Bars

- Bars on the same row never differ in height.
- The event's name sits on one line and is never cut. Small text. Short names are
  fine where the game uses them.
- Where a second line names days, never "Day N". Full names at 9px on a computer;
  on a phone the full name cut with an ellipsis.
- A logo gets a shadow in its own shape, lit from the top left, kept close and scaled
  to the logo's size. No ring around it and no tile behind it.
- Logo padding follows one rule across the whole site, with its size chosen case by
  case: a two-line bar logo, a one-line bar logo, bottom-line logos, part-line end
  logos, the year view.
- Icons have no background and no rounded corners, and stand about as tall as two
  lines of text.
