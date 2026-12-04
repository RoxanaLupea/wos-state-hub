# Visual language

Applies to every event and page. A page or event never draws this element another way; an event's own file says only where it differs.

## Decisions

- Alliance colours: approved and written 24 Nov for the four main alliances. Each has a
  full colour (its tags, dots) and, as its accent, that colour's light version at the
  sections' strength (players' pages): DVL purple #9A6CCF / #C2A4E8, TOP blue #5582E0 /
  #93B4F5, SKY red #D15B60 / #ED9A9A, RUU orange #CA6719 / #E7A278. Each academy takes
  its main alliance's lighter colour (dvl #C2A4E8, top #93B4F5, abc #ED9A9A); FUN left the
  state and is grey #8A8F99 (written 24 Nov).

## Visual language

How things are drawn, settled over the design sessions. Where two decisions here
would disagree, the later one won and the earlier is gone.

## The look

- Dark theme, glass transparency, coloured accents, white text.
- Blue, purple and teal, the purple and teal leaning blue. Not monotone: strong
  contrast, like a work of art. Dark enough everywhere for white text.
- Readable on a phone and on a computer. The month fits on one screen on both.
- No week numbers.

## Colour

- Each troop type has its own colour, everywhere it is shown (her, 3 Dec: "It's green, blue, yellow for infantry,
  lancer, marksman"): infantry green #4FB36B, lancer blue #4A90E2, marksmen yellow #E3B53B (first used on the SvS
  plan mockup; the shades are Claude's, the colours hers).
- Every event carries the colours of its own in-game logo.
- An event's colours are taken from the background of its logo, not from the drawing
  on it: a light tone and a darker one. The light tone can be made lighter until it
  reads well. The prediction tickets were set this way first, and every event gets
  its own colours set the same way.
- Those colours are used everywhere the event appears, not only on its bar: its lines
  and dots in the timelines, and its text.
- Everything runs dark to light, left to right or top to bottom (Roxanne, 25 Nov): a bar
  is one natural fade across its whole width, dark behind the logo to light at the end,
  keeping its transparency; a ticket's line, while it is open, fades the same way, and
  so does its line under the calendar bar. Its text is in the light tone. With two logo
  colours, the darker of the two comes first. SvS is the exception: our blue against
  their red, split on a slant in the middle.
- Week-long events are more see-through.
- Alliance colours: each alliance has two banner colours, one of them its base. An
  academy uses its main alliance's colour, lighter.
- 1458 has two alliances with gold banners and three with red, so each needs an
  accent to tell it apart. DVL is gold with purple; the other gold one is gold with
  blue. The three red ones are not decided.
- Never bring a colour in from outside the app's own tokens.

## The logo (3 Dec)

The State Hub fox, from her picture (screenshots branch, her-pictures/app-icon/2026-12-03-fox-logo.png). Her (3 Dec):
"this is what we're gonna use for colors for now, and for logos". Its files and tools are on branch app-icons.
- Light, for dark backgrounds: public/icons/logo-colour-light.svg, her picture's own colours spot by spot.
- Dark, for light backgrounds: public/icons/logo-colour-dark.svg ("Dark A"): the same hues, deep and strong, the sky
  blue pulled toward royal blue. Not the light one's exact hues ("B is horrible").
- Crisp, never a glow ("You added some glow that just blurs everything ... it ruins it").
- One colour per logo is wrong: every stroke shifts on its own, "it goes from purple to blue and it has lights too".
- The dark one stands out as much as the light one: deep darks and bright lights in every stroke, with real colour.
- Behind the app icons: the page background as on the page, with its glows, never a plain fill.
- Built by tools/icons/trace_logo.py (the outline), then tools/icons/mesh_logo.py (the colours).
- Where each goes (her, 3 Dec): iPhone and Android, logo-colour-light.svg on the page background as on the page.
  Chrome tab, favicon.svg: the fox alone in colour, dark on a light browser, light on a dark one.
  The page picks it by the browser's mode (src/tab-icon.ts). Chrome on Android's pink active tab card also gets the
  light fox; the site cannot tell its card is active. Left as it is (her, 3 Dec: "I think this is a very particular
  thing").

## Pages

- An event's information is split into tabs. Which tabs depends on the event: Info,
  Predictions, Rewards, Missions.
- Filters are "Show on the calendar": a sheet on a phone, a panel on a computer, each
  category with a switch and its events under it (24 Nov; replaced the chips).
- Panels are never stuck to each other: there is always a gap between two (24 Nov).
- Ticking a filter must not shift the rest of the month. A week grows only when its
  bars no longer fit.
- A pencil is the cue to edit or add. Editing happens in place, where the thing is
  being looked at.
- The year view shows only State Transfer, SvS, Tyrant and TAL, as lines with the
  events' logos to the left of the lines, each in its logo's colours.

## Writing on the page

- Every fact comes from the game. Nothing added, nothing assumed.
- Keep what a player needs. Leave out what the game already enforces and what any
  player knows from playing.
- Requirements go at the top, split into Alliance and Player. Everything else is an
  instruction: what to do.
- Use the game's exact names. An alternative name shows in a less visible colour.
- Full sentences, same neutral tone across a list, no filler.
- No labels, counts or notes that were not asked for. The page is not a notepad.

## Images

- All picture file names are lowercase.
- Event icons, items, heroes and experts live in the repo under their own folders.
- An oversized picture is resized to the standard size without asking.
- The PNGs in public/images are the source and are added as before. The build makes a
  WebP of each at no more than twice the size the site shows it at
  (tools/images/make-webp.py, sizes per folder there), and the site shows those from its
  own address (24 Nov): 34 MB of pictures became 2.7 MB. The imageBaseUrl setting is no
  longer used.
- An item with no picture of its own is drawn by the app rather than stored as one.

## Text written for the site (moved from Claude's memory, 1 Dec)

- Correct above all, then precise, concise, informative and clear: full sentences, no colons mid-sentence, no
  filler, no explanation of the obvious.
- Every fact from the game: never add, never assume, no wrong partial meanings. Read all related game notes
  together before writing; keep all real information (a wording complaint is not a reason to drop a fact); leave
  out mechanics players don't need. Each sentence says who does what, where and in what. The same neutral tone
  across a list; the game's exact names. Check each text against these rules before showing it.

## No sources on the site (Roxanne, 1 Dec)
- The site never says where a fact came from or whether it is confirmed ("from WoSTools", "not yet seen in 1458",
  "from guides", "seen in game on ..."): "we are the ones keeping track of what is confirmed or not, we don't write it
  on the cards". Sources live in the database's source details and in data/captures.

## Attack and defence (4 Dec)

Attack and defence have one icon each, used everywhere the concept appears: the crossed swords for attack and the sun
shield for defence (public/images/battle/setup-attack.png, setup-defence.png; ATTACK_PICTURE and DEFENCE_PICTURE in
battle-common.ts). Her words: "whenever we are gonna use these concepts, we are gonna use those two icons." So far: the
Attack and Defence cards, the leads' attack and defence marks, and the Rules' icon choices.
