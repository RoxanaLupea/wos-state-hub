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

## Her corrections (3 Dec, night)

- Tabs: "the first tab is times, second one is members". Academies and Opponents hidden, not deleted: "Ask me about
  both later." Admins pick any main alliance above Times and Members ("Just for now ... I need to see how they all
  look").
- Card: "logo on the left, info on the right, and then times"; the logo a little bigger, members and power with the
  info. The ratings ("stars and the moons") are "for a future update".
- Names: "Bear hunt is the event. The traps are called BT1, BT2"; "just Foundry ... just Canyon"; "Legion 1 and Legion
  2"; Crazy Joe: "Just put Tuesday and Thursday". Order: "Bear, then Foundry, then Canyon ... then Crazy Joe, then
  Mercenaries". An event's slots stay together on one line, even when a line has one.
- Academies: their cards under the main one ("have the academies underneath like we do right now"), in the main
  alliance's colours, lighter. Their members are not shown for now ("I'm not sure where we're gonna put the academy
  people"); Members shows the main alliance only, with no title over it.
- The R5: "the card is bigger. Bigger picture, bigger name, everything ... equal to 2 of the other cards."
- Power: not the biggest, but not tiny: "80 is still good enough" (80% of the name).
- "Kuju is not Kuju. Kuju is Crazy Joe": no CJ on the card. "I need a way to make it clear that is UTC and swap to my
  time": the calendar's time swap (UTC / Mine) above Times, and a small UTC after each hour in game time.
- Records: pick an event and show its result cards (Foundry, Alliance Championship...); "If we don't have any results,
  then we don't display the tab." To build.

## What is built (3 Dec)

- Times: one card per alliance of the family, academies under the main one (allianceCard, for the State page too):
  the alliance's colours dark to light with its accent glowing in the corner, snowflakes and a frost; the logo on the
  left (the tag on its colours until it has one); on the right the tag spaced out over the name in Montserrat, the
  leader with an R5 mark, members and power. Then one row per event in her order: its logo and name, then its slots
  side by side, each in the event's colours with the slot's name over the hour.
- Members: the main alliance's members by rank rows (R5, R4, R3, R2, R1), the R5 on a card the size of two. Each card
  in the alliance's colours with a snowflake and frost: picture ringed in the accent, the name and ID (each copied
  with a tap), the link mark, the troops on the left and the power (90% of the name's size) on the right. Sized in em:
  13px a phone, 14px from 600px wide, 17px from 1000px; the grid fits as many as the width allows, two on a phone.

## Still to build

- Records (above). The logo uploaded by the alliance, or one of her two defaults (not sent yet). The ratings on the
  card. The State page made of every alliance's card.

## Results (her, 12 Dec; live)

- The latest results as cards, each event once with its logo and its cards under it (Foundry: a card per legion, 3
  columns each). Tapping one is to open that event's history (not built). The rest of the events are figured out later.
- No alliance name on the page. Settings at the right of the tabs opens a sheet with only what is set per event
  (Showdown Star Rating; Championship tier and stars; Winter Siege tier), small boxes, each value on one line. The
  events' on/off switches are not asked there.

## Editing the times (her, 27 Dec)

- "We need to be able to edit the times in the alliance page and those should be the same in the calendar, and if we
  change them in the calendar we should see it in the alliance page too." Mockup accepted 27 Dec 00:55.
- Edit at the card's top right for whoever may change that alliance's times; Cancel and Save take its place. Each hour
  becomes a box where it stood, in the time the page shows (UTC or Mine); the bin stands where the small UTC was and
  asks in the calendar's pop-up. While editing, an academy's card shows every slot, so a missing time can be added.
- Both places save the same schedules through setAllianceTime / saveAllianceTime (src/data/editing.ts).
