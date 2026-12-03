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

## Her corrections (3 Dec, evening)

- Members in one place only, the Members tab, as cards ("we are not gonna have members in two places").
- Troop tiers, not the FC as well ("they're kind of equivalent. If we have enough space to show the troop tiers, then
  we show the troop tiers without the FC level").
- Rows by rank: "The R5 will get a row all for themselves, and then R4s, and then R3s, and so on." Inside a rank:
  "from the highest power to the lowest power based by troops, and then when they have the same troops ... based on
  a labyrinth rank."
- "the troops can be on the left and the power on the right, but they should definitely fit in the box". The name is
  bigger than the power ("the power doesn't have to be that big").
- A turned phone or a computer: "we are not gonna stretch these things. We are gonna display them like
  proportionally bigger and display more of them on a row."
- "make them nice. Add a little snow detail. Add the colors of the alliance on the cards." Not "transparent,
  monotone, boring panels": the alliance has its logo and colours.
- Event times: "a card with the alliance, the leader of the alliance, all these events written nicely", never a
  list. "You're not treating this site like a canvas where you can use different font sizes, different font weights,
  different textures, different colors ... It's like a presentation page for the alliance."

## What is built (3 Dec)

- Overview: one alliance card per alliance of the family (allianceCard, for the State page too): the alliance's
  colours dark to light with its accent glowing in the corner, snowflakes and a frost, the logo (the tag on its
  colours until it has one), the tag spaced out over the name in Montserrat, the leader with an R5 mark, the facts
  (members, power, the ratings that are set), and each event time as a tile in that event's logo colours, the hour
  the biggest thing on it.
- Members: per alliance of the family, its logo and name, then the rank rows (R5, R4, R3, R2, R1). Each card in the
  alliance's colours with a snowflake and frost: picture ringed in the accent, the name (biggest) and ID, each copied
  with a tap, the link mark, the troops on the left and the power small on the right. Sized in em: 13px a phone,
  14px from 600px wide, 17px from 1000px; the grid fits as many as the width allows, two on a phone.
- The old Members table (main/alt/farm, foundry power, roles) is gone.

## Still to build

- Records: every event, one picked, its past runs.
- The logo uploaded by the alliance, or one of her two defaults (she has 2; not sent yet).
- The State page made of every alliance's card.
