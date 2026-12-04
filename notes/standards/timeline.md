# Timeline

Applies to every event's timeline: state, alliance and personal events alike. An event's own file says only
where it differs. The summary below is Claude's wording of her decisions under it; where they differ, her words
win.

## How a timeline is built

1. It is the event's first tab, one continuous line across all its days. There is no separate "whole event" view.
2. Two levels. The event's phases are the main rows (13px capitals, a big dot); their days and steps sit under
   them (12px, a smaller circle). A phase with nothing under it is a single row. The event itself is never a row;
   an event without phases has its days on the main line.
3. On the left, the day and the time. Each moment's time is written once: a row at the same moment as the row
   above has no time and no dot and sits close under it. No UTC on timelines.
4. No connector or branch lines. A line fades like the event's bar and ends with a cap carrying the time, never
   the word "ends". Lines beside each other sit 20px apart, centre to centre.
5. Parts beside the event get their own line, left of the event's line, with the same rules: circles at their
   times, words in their own lighter colour. Tickets are such parts. Left to right: Champion Prediction, Match
   Prediction, then the event's line (TAL). A ticket line starts on the row of the moment it opens, and what
   opens is written in its line's colour ("Match Predictions" in the purple). Included events (Trade Route in
   Showdown) are parts too.
6. Rounds: ROUND n, under it what opens in that round (Match Predictions, Champion Prediction xN), then the
   battle day row (Match day). A round with a name: ROUND 4 - QUALIFIER, ROUND 3 - FINAL.
7. Nothing that is not a moment to act: no rewards rows, no mail rows, no daily chests (those are Rewards).
8. Now: a pin in the event's colours in front of the current row. A row tapped in the timeline is tinted instead.
   Opening an event from its bar selects no row.
9. A day's points open from an arrow on that day's row.
10. Sizes: a row is as tall as its words, 7px above and below the words, 5px above and below the date and time.
    Lines are as soft as State of Power's; each phase in its own colour from the event's logo.

## Starting a new event's timeline

Find the event already built that works the same way and copy its structure, then write in the new event's file
only what differs. Rounds with predictions: Tundra Arms League. Rounds without: Alliance Championship. Phases
with days: State of Power. Festivals with parts (Christmas): Harvests and Feasts, every part placed by its day on
the main line. Alliance times: standards/alliance-times.md.

How a ticket line is built in the code: a part event in data/catalog/event-types.json with partOf (the main
event), openWindows (when it is open, by day and time), logoColors and imageFile, plus its schedule row in the
database. TAL's tal-match-prediction and tal-champion-prediction are the model.

## Her earlier decisions, kept until now only in Claude's memory (5 and 11 Nov)

- (5 Nov) Every event's whole view is one continuous timeline: one line across all its days, each day's points
  opened from an arrow on that day's row.
- (5 Nov) Two levels: the phase or included event as the parent row, its days or steps under it. An item with
  nothing nested (Matchmaking, Field Triage) is a single row, never a heading plus a row.
- (5 Nov) Never repeat the event itself as a parent row. An event without phases has its days on the main line;
  only included events (Trade Route in Showdown) or a phase's days are nested.
- (5 Nov) Every row has the day and the time on two lines on the left.
- (11 Nov, replacing the 5 Nov connectors; she had to repeat it about 5 times) No connector or branch lines
  anywhere. A step is a smaller circle on its line with its words on the same row; each date shown once per day;
  lines fade like the event's bar; every line ends with a cap (time, no "ends" text); a part beside the event
  (Trade Route) gets its own line with the same rules.

## Her decisions

- "Instead of having a highlight on the current stage or substage, I was thinking we can
  draw a pin in the same style of the edit, the event colours, that goes in front of the
  current stage" (25 Nov). Accepted ("I love it"), with "the position has to be
  adjusted, aligned to the bottom with the text, it's ok if it's taller than the text".
  Built: the pin replaces the row's tint and the dot's halo.
- Timeline pin (25 Nov, correcting the build): "only current stages are marked in the
  timeline, when we select one they don't get a pin, they get a highlight, the pin stays
  on the current day".
- No rewards row in a timeline: Alliance Championship's "Rewards sent by mail" at 12:00 repeated
  the end's 12:00. "Something is doubled, it has to not be doubled. If there's no other rewards
  mentions in the timeline, I don't know why you think there should be one here."
- Compact rows, on every timeline: "let's make the distances smaller in between them on timeline
  because we have a bunch of space", "I like this much better", "Can we make it standard for
  timelines? ... I mean the spacing, because many of them stretch way too long because of the
  extra spacing." Built: a row is as tall as its words, 7px above and below the words beside the
  line, 5px above and below the date and time; a round's Battle sits closer to its round than to
  the next one (event-panel.css).
- Opening an event from its bar picks no row (Roxanne, 27 Nov): "it selects the entire event and
  then we navigate through the timeline". The pin marks the current stage while the event runs;
  the highlight is only for a row tapped in the timeline ("the highlight only when we select
  something or expand it"). Replaces "opens its timeline, marked and scrolled to ... the phase
  tapped" (22 Nov).
- Lines beside each other in a timeline (Roxanne, 27 Nov): "two lines on the timeline are too close
  to each other, let's establish a standard distance between them". Built: 20px centre to centre,
  a part's line to the main line and two part lines to each other (event-panel.css).
- Each moment's time is written once, on every timeline (Roxanne, 27 Nov): "I've decided we shouldn't
  have the same time twice afterall ... for all events the time showing only once should be the
  standard practice" (replaces the 27 Nov note that a phase and its first step each keep a dot and
  a time). A row at the same moment as the row above has no time and no dot and sits close under
  it; a ticket that opens at that moment starts on that row ("ELIMINATION start at 00 utc, we put
  the round one under and the ticket line on the left also starts at 00 utc").
- Ticket lines (Roxanne, 27 Nov night, TAL): "At round 1, the tickets start only when round 1 is
  written, but the 0 is at elimination. So make sure the ticket always is on the right time. Like, it
  has to start at elimination." A ticket line starts on the first row at its moment.
- No UTC on the timelines after all (Roxanne, 28 Nov: "do not add utc in the timeline, I was wrong, remove them"):
  taken off the legion times and off Bear, Crazy Joe and Mercenaries.

## Visual rules (from visual-language)

- No connector or branch lines anywhere.
- A step is a smaller circle on its line, with its words on the same row.
- Each date appears once per day.
- A line fades the way the event's bar does, and ends with a cap carrying the time.
  Never the word "ends".
- A part running beside an event, like Trade Route inside Showdown, gets its own line
  under the same rules: circles at its times, words in its lighter colour, smaller
  font.
- An event's whole view is one continuous timeline across all its days.
- A pin marks the row that is on now, while the event runs. Only a row tapped in the
  timeline is tinted, its dot bigger with a soft halo in the phase colour, its text bold;
  opening an event from its bar picks no row (Roxanne, 27 Nov).
- Each phase has its own colour. SvS preparation blue, SvS battle red, Field Triage
  mostly teal with a hint of red.
