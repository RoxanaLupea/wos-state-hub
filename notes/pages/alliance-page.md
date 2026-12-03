# Alliance page

Built and live (3 Dec) as My alliance > Overview, which took over the Times tab: src/ui/alliance-page.ts and .css.
Her words, as she gave them, then what was built.

## What it holds

- "I want to give a bit of shape to the alliance page, it should be something much more pleasant to look at, with a
  top banner with the alliance logo, this should be uploaded by them or they can use the default I will give them, for
  now I only have 2, with the name of the alliance, alliance leader stars and moons, and so on, it will have a members
  list, records which include all the events and we can select one event and see past events, we should also see the
  times for events here, the times will be used by the state page too which will include all presentation pages of
  the alliances with the event times."
- The event times are the shared element already built (src/ui/alliance-times-rows.ts), used by both pages.

## Members

- "When I say a list of members, I don't mean a list like a table."
- "It should have at least 2 people per row, and it should be their profile picture with a name and even ID, and we
  can copy either the name or the ID, their power, their FC level, maybe instead of FC level on the PC we are gonna use
  the 3 troop types, because we can have them wider there, but it will have like 2 of them, and each of them will be
  like a card, and on the PC we can fit 3 or 4 cards."
- Order: "let's arrange them by power, but not personal power, but actual strength, which would be labyrinth and troop
  types, kind of a mix of those." (The troop score in notes/standards/players.md is the troop part.)
- Players using the site get the link mark after their name (the rule in notes/standards/players.md).

## What is built (3 Dec)

- Banner: the logo (images/alliances; the first letter of the tag until it has one), the tag over the name, the
  leader's picture and name, then Members, Power and the ratings that are set (Showdown stars, Championship tier and
  stars, Winter Siege tier). Washed with the alliance's own colour, no border.
- Event times: the State page's lines, one shared helper (allianceTimeLines in state-page.ts).
- Members: cards, two to a row on a phone and three on a computer; picture, name and ID (each copies on a tap), the
  link mark, power, and the FC on a phone or the three troop types on a computer (the Invites drawing).
- Order: rank first (Leader, R4, R3, R2, R1), then strength: troop points out of 33 plus the Labyrinth's share of the
  alliance's best, equal weight. Claude's reading of "kind of a mix"; she can change the weight.

## Still to build

- Records: every event, one picked, its past runs.
- The logo uploaded by the alliance, or one of her two defaults (she has 2; not sent yet).
- The State page made of every alliance's presentation page with its event times.
