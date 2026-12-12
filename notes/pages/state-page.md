# State section (Leaderboards, Side by side, Admin > Compare)

Follows the standards; this file holds what is particular to State.

## Decisions

- "State so far has alliances, presidency, leaderboards, the results from svs and sunfire
  will be in presidency, we'll design a way to see both" (25 Nov): ours and the
  opponent's state. Still to design.

## Leaderboards

- Roxanne, 29 Nov: "I need to be able to see the leaderboards from our state next to the leaderboard from our svs
  opponent once we know who that is, so in the state tab, leaderboards tab we will display our state leaderboards and
  during svs week we will have them side by side, I also want to filter them fast and see top20/top50/top100".
- Which boards (Roxanne, 29 Nov): "i want all of it, but 20-25 are labyrinth stages and we will display them
  separately at the bottom". All 26 of the game's boards; Land of Heroes, Cave of Monsters, Charm Mine, Research
  Center, Gear Forge and Gaia Heart (the Labyrinth's stages) shown apart, at the bottom.
- "I want a filter at top, like we have for calendar, I also want to be able to pick in which order I see them. So
  move items up and down a priority list".
- One line per rank, ours on the left and the opponent mirrored on the right (Roxanne, 29 Nov: "I want them to fit on
  one line, 1458 aligned to the left, opponent to the right, it's gonna mirror 1458, the rank doesn't need to be
  displayed twice"), as cards like the invites' lists, with full numbers ("I want them to be cards, lists like we did
  the invites, but i also want full numbers"). Blue for us and red for them only on the numbers ("I like the blue and
  red tho", then on the coloured glow and frames: "That's a little too much ... Red and blue").
- "State numbers can be a little bigger, on the pc they can be closer together, to fit 3 leaderboards for 1 row, and
  the top20/50/100 apply to all of them at once".
- Every board the same, the alliance boards included (Roxanne, 29 Nov: "the leaderboards will have the same format, with
  the pic and everything the same"): an alliance shows its game badge where a player's picture goes.
- Phone and computer differ (Roxanne, 29 Nov): "For the mobile we can only see 1 leaderboard at a time so no filters, but
  we need to be able to select them, on the pc we need the filter and the order".
- On the computer each board is its own card, narrow, three to a row (Roxanne, 29 Nov: "i need them each to have a card
  on pc, and there's too much spacing in between the values from the states and they're still too wide, they don't read
  like 3 separate leaderboards right now").
- How many entries, one choice for every board: 10, 20, 50, 75 or 100 (Roxanne, 29 Nov: "we're gonna select how many
  entries we can see 10/20/50/75/100").
- "The state numbers have to be closer to the rest of the table. And again, don't waste too much space at the top" (29 Nov).
- "give them a tint different than the background, subtle so we can still read the numbers, make sure all leaderboards
  have the same width, and show me how smaller numbers look like" (29 Nov).
- One line per rank on every board (Roxanne, 29 Nov): "the rank number is the utmost left, the player numbers have to be
  next to each other in the middle, and somehow we have to display the leaderboards that have millions or hundreds in the
  same way".
- How numbers are written (Roxanne, 29 Nov): "Personal power and alliance power can be written with b". Hero's Total
  Power, Research Power, Total Expert Power, Total Pet Power, Chief Charm Power, Hero Equip Power, Chief Gear Power, Hero
  Power Without Equip, Hero Power and Building Power: "These should be displayed in full".
- "The rank number can be smaller, aligned to the right and centered vertically, with just a tiny space in between that
  and the pic, the names don't have to be bold, we need to be able to read the numbers well" (Roxanne, 29 Nov).
- Only our state, no opponent set (Roxanne, 29 Nov): "that means the card looks normal, and of course it's gonna take less
  width".
- On the wide screen, 4 boards to a row during SvS (Roxanne, 29 Nov: "4"); the laptop keeps 3.
- "I still want to order them in both phone and pc" (Roxanne, 29 Nov): the order is set on the phone too.
- "4 is good, I don't like that the filters row is further than the tables in the right, but this looks good enough to
  build now, with 1 exception, on mobile everything is too small, I think we can probably show full numbers when it's
  just 1 state" (Roxanne, 29 Nov): the tabs and the filters row line up with the boards; with only our state, full numbers
  and bigger rows on the phone. Accepted to build (mockup tools/render/mockups/state-leaderboards.py).
- The SvS opponent is set on the SvS timeline (Roxanne, 29 Nov: "the opponent in svs will be set from the timeline in the
  matchmaking line"); once set, the Leaderboards tab shows our boards next to theirs.
- "No, I need it built along with the rest of this, the edit button on the right and we put in the state" (29 Nov).
- "The cancel and save on the matchmaking are placed wrong. The vs 1252 has to be aligned with matchmaking, #1252 should
  be red and bigger" (29 Nov), then "Edit has to be on the same line as matchmaking, after it not to the left, vs #state
  is underneath and cancel and save will align with it" (29 Nov): Edit at the right of Matchmaking's line, VS #1252
  under the name with the state in the opponent's red; while editing, Cancel and Save on the VS line at its right.
- Roxanne, 29 Nov night, four changes:
  1. "I want to be able to drag leaderboards up and down too on top of moving them with arrows": the list's rows are
     dragged by their three lines on a computer and by a long press on a phone, as on the Invites lists; the arrows stay.
  2. "The colours don't change in the filters when I deselect a leaderboard": a hidden board is grey in the list, as an
     event that is off in the calendar's filters.
  3. "I want 1458 vs 1454 as a title for the page and removed from each individual card. Keep the blue and red": one
     title, "1458 vs 1453" (the opponent saved on the Matchmaking line, 1453, confirmed by her screenshot), our state in
     blue and theirs in red; the cards no longer carry the two numbers.
  4. "I want a page under svs tab called side by side where we're gonna show this, and the leaderboards under state will
     show only 1458 leaderboards": SvS > Side by side shows the two states' boards; State > Leaderboards shows 1458's alone.
  5. "It looks like the filter on the phone is a selection, i want it to be a filter and if i filter something on the pc
     it will be mirrored on the phone": the list shows and hides boards on the phone as on the computer, one setting for
     both (replaces "on mobile ... no filters, but we need to be able to select them"); the phone shows every board that
     is shown, one under the other.
- Roxanne, 29 Nov night, on the shown result: "The line with the filters has to be aligned with the card on the right",
  "On the phone the states can be on the left and filter on the right", "The filter line will not scroll down, only the
  list under will on the phone", and "Put the side by side first": the filter line's ends line up with the boards' edges;
  on the phone "1458 vs 1453" sits at its left and Top and the filter at its right, and only the boards scroll under it;
  Side by side is the SvS tab's first page (and so the one it opens on while it is SvS).
- Roxanne, 29 Nov night: "The filter applies to both pages, it should be a filter for the svs and a separate one for
  state leaderboards" and "The 1458 vs 1453 has to be aligned to the left the filters to the right": each page keeps its
  own order, hidden boards and Top number (Side by side starting from the one both pages had). The title at the left was
  for the phone only (Roxanne, 29 Nov: "the states on the left was for mobile, on pc they were fine bigger and
  centered"): on the computer it stays bigger and centred over the boards.
- Admin comparison of 2 states (WSH-53, not built, to discuss): "I want a page that does a comparison between 2 states that
  I input, this will be a feature that only admins can use or see, add it in an Admin tab at the end and let Tif see it",
  then "It comes with a separate set of filters too".

## Results (her, 12 Dec; live 12 Dec)

One panel per event, its logo and name above the panel in the event's colour (the name never inside the panel's top).
On a computer: State of Power on columns 1-7, Sunfire Castle 8-11, Frostdragon Tyrant 12-16 (no results yet, kept anyway).
Hellfire and Icefire Warhymn come later; how people look through them is decided then. State of Power: Date and
President left, Opponent, Prep, Battle and Total centred ("Total" in place of State of Power); Win in blue, Loss in red;
the President or Supreme President logo before the name. Sunfire: Date and President.

## Leaderboards on the 18 columns (her, 12 Dec; live)

Five boards a line across the 16 columns, the space between boards the same as between rows, less room on the left
of each board so the millions fit.
