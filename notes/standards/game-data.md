# Game data: where dates and facts come from

Applies to every event and page. A page or event never draws this element another way; an event's own file says only where it differs.

## Decisions

- Special events (25 Nov): "they would be on a special events category, all of them confirmed once they happen and estimated for next events", "add the events with their past dates and the new category". Packs (25 Nov): "I also need a new category for packs, since people might want to plan their budget".
- Dates from another player's early run (a video, a guide; her, 4 Dec): "whatever dates you found, you convert them
  to the dates we have": keep each part's place in the event, moved onto our estimated start.
- A special event's parts are placed by their day in the event, never by dates of their own (her, 4 Dec, every special
  event: "if we move the date that it starts at, all the event has to shift with it ... the only thing that can shift
  is the week ... in case the game makes an exception, then we should be able to just move the entire event. So if I
  change the date for the start of it, everything has to shift"). Each part's start day and length live with the event
  (King of the Frost and King of the Meadows: stage n on day n); moving the event's start moves every part with it.
- Estimating a special event's next date (2 Dec, her words: "I don't think i want the dates, I want the rule"):
  - Tied to an exact date or a holiday's first day: that day ("when it's after the holiday or the specific date then we
    have a rule, it's the correct date"). Anniversary: 6 March. Lantern of Blessings: the first day of Ramadan.
  - The rest start a few days before their holiday, on the Tuesday before it (Wednesday at most). Read from the past
    starts: 8 of 10 on a Tuesday or Wednesday (Valentine's 2025 and 2026, Halloween 2026, Christmas 2025, Harvests and
    Feasts 2026 on Tuesday; Lunar New Year 2025, Halloween 2025, Easter 2026 on Wednesday); the two others (Lunar New
    Year 2026 on a Sunday, Moonlight Festival 2026 on a Monday) come from guide sites. Lunar New Year fits least: in 2025
    it started a week before the holiday.
  - Why a rule (2 Dec, her words): "Since the game is in it's first year's i am assuming they will start following
    patterns now even if they were random in the first 2 years". The rule is meant to live in the schedule "exactly like
    we have foundry every 2 weeks".
  - Built (2 Dec, WSH-70): a schedule's yearly_rule, "on:<holiday>" or "tuesday-before:<holiday>" (the last Tuesday
    before it; on the holiday itself when it is a Tuesday: her, 2 Dec, "should start the same day as the holiday"), in place of a repeat in days; the site works out
    each year, marked estimated, and an admin confirms each run as it comes (her: "we'll confirm it as we move along").
    One rule schedule per special event (sp-*-yearly, supabase/yearly-rule.sql) from the first year not seen yet; the
    confirmed past years stay as their own schedules. The moon holidays (Lunar New Year, Mid-Autumn, Ramadan) are listed
    in src/calendar/holidays.ts up to 2030-2031, with sources; add the next years before they run out.

## Dates and packs from the game

- Deals that are always on are left out (Roxanne, 30 Nov, about Endless Wayfarer, Journey Treasures, Hero Rally, Intel
  Monthly Card and Sign-in & Earn: "ignore these cause they're on all the time"). Weekly Benefits Card: "irrelevant".
- Her in-game screenshots decide the dates; other sources only fill in what they don't show (Roxanne, 30 Nov, on Artisan's
  Trove: "these are ss from in game, so they're correct so try to figure out how long it lasts to determine when it starts").
- The game is always right (Roxanne, 30 Nov: "Game is always right"); the Hub must match what the game showed ("The hub
  should have already be in sync with the game"). Torxim "doesn't seem to have good dates for many things"; the minigames
  were added when they were on in 1458, and 1252 has a different schedule.
- Events start and end at reset, 00:00 UTC, never 00:01 (Roxanne, 1 Dec: "It's always 00 UTC, not 0001, under no
  circumstance", "at 00 everything ends and at 01 everything starts"). A game time of 00:01 is saved as 00:00. A part
  of an event runs inside the event's dates: the event ends when its last part ends ("everything else finishes at reset
  and then we have one more day of the same main festival").
- Her Top-up Center screenshots show every relevant tab; the tabs to the right are always there (Roxanne, 30 Nov: "i take
  ss of all the relevant tabs, everything that's to the right is there all the time"). So a pack missing from a set of her
  screenshots was not on then. The Regular Pack tab (weekly limits) is always on and is not added ("No").
- A pack whose start is not seen gets the shortest length the screenshots prove, corrected later (Roxanne, 30 Nov: Combat
  Medic Pack "It's at least 2 days, maybe 3, so add it as 3 and we'll see in the next weeks"; Custom Artistry Chest "So it
  is 2 days for sure, add it as that and we correct it later if it proves to be on for 3 or more").

## Events of young states

- "Hall of Chiefs is probably replaced by King of Icefield, so yeah, we don't need it. If they're described as events in
  young states, then we don't need them. So yeah, if 1458 are past days, keep the data in the database in case we need
  them, but that's it, we don't show them."
- "If it's not specifically mentioned that it's for a young state or only happening in special occasions, then we will
  probably have it."
- "Don't look up ranking for the events that we are not gonna show anyway ... Of course we need ranking for everything
  else."
- "The special events, those are what we need. Everything. One of these special events includes many more others ...
  each has something. So those details, if we see them anywhere, we want all of them."

## Where the special event and pack dates came from (26 Nov)

Where to look for next year's dates. Each date in the database names its source in its note
(supabase/special-events-and-packs.sql).
- Lunar New Year: Out of Games (2025), Altema (2026).
- Valentine's: Out of Games (2025), the Whiteout Survival Wiki (2026).
- Lantern of Blessings: Altema (2026).
- Anniversary: BlueStacks (2025), Altema (2026).
- Easter: BitTopup (2026).
- Moonlight Festival: Mone and Heaven Guardian (2026).
- Halloween: BlueStacks (2025), Out of Games (2026).
- Harvest Festival: seen in game (2026).
- Christmas: BlueStacks (2025).
- Hero Ascension Training and the four packs: seen in game (Nov 2026).
- The 2027 dates are estimates: from the real holiday (Lunar New Year, Ramadan, Easter,
  Mid-Autumn Festival, Thanksgiving) or from the year before. They are replaced by the real
  dates once the events happen.

## Facts still needed from the game

- Strength in Unity: a new item, added around the start of Nov 2026, given by
  whichever weekly event is running (seen in King of Icefield, Alliance Showdown and
  SvS preparation; Alliance Mobilization possibly next).
- Daily Brief events built from WoSTools on 30 Nov 2026 (her words: "We need this"). Targets are for Furnace 22-25 and a
  state 868 days old. The themed items' tile colour (orange) is a guess.
- Kept in the data but never scheduled or shown, because the guides say they only run in young states (Roxanne, 30 Nov:
  "If they're described as events in young states, then we don't need them ... keep the data ... but we don't show
  them"; no ranking looked up for them): Hall of Chiefs (replaced by King of Icefield after generation 2), Plan your
  City, Power Up, City Development, Grow your heroes (first-generation servers), Stand of Arms (once, two weeks after
  the first Castle Battle), War Preparation (leaves the rotation around generation 3), Working Overtime (a rookie event,
  heaven-guardian.com's event list), Develop new tech (first generation, whiteoutdata.com).
- Shown: the 18 themed King events (special occasions, parts of special events) and Champions' Eve, which is part of
  Frostdragon Tyrant. None has dates yet. Grow your heroes has 2 versions in the
  game data; the site has the one without the Shot Token.
- 1458 opened on 14 Jul 2024 and is 868 days old on 30 Nov 2026 (Whiteout Stats, game_states).
- An event always has the same phases and starts on the same day of the week, so its notes name the day of the week, never a date (Roxanne, 1 Dec: "they always have the same phases and start on the same day of the week").
