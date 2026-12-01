# Player page (profile)

Follows the standards; this file holds what is particular to the profile.

## The page

The page shows one game account, mostly straight from the game data. The player only sets
the skill levels of Exalted troops and adds their other accounts.
Header
- The account's picture, a little taller than the text beside it, the text centred on
  it, both from the same left edge. No FC badge on the picture.
- Beside it: the name with the rank (R4) after it as a small label tinted in the
  alliance's colour; the ID; the power with its state rank (#2) small after it; the
  Foundry power on its own line under the power, its logo centred on the number.
- The alliance as a small badge, the tag above the logo (24 Nov). On a phone it sits in
  the bottom right corner of the header, so the name has the whole width; the lines
  under the name keep clear of it. On a computer it is still in the top right (the
  computer layout follows once the phone is settled).
- "Updated 53 min ago" and Refresh: at the end of the page on a phone, in the top right
  under the badge on a computer. Refresh is lit when it can be used, otherwise it shows
  the time it can be used again.
- Under the header, the photos of the person's other accounts (never the one shown).
  Tapping one swaps to it. On a phone 7 photos fill the line from edge to edge; fewer
  keep that size. On a computer the photos have a fixed size. Adding an account is
  "Add account" in the menu under the name in the top bar.
- The top bar and the menu under the name show the account's picture with its name.
Troops
- The three troop types centred in their columns: the tier portrait with its FC badge
  overlapping its corner, the name in capitals (Infantry, Lancer, Marksmen) above it
  (see below), and under it the tier written T10, T6 (no space), Helios or Exalted, and for Exalted "· Lvl. 3".
  No red. Every tier from T1 to Exalted has its portrait.
- "Update skill level" is one line on the title's line, after TROOPS, in normal letters
  (it changes the levels in place, so no down arrow), only on the person's own account
  and only with Exalted troops (24 Nov). In front of the
  words, the owner's edit icon (a rounded square open at the top right with a pencil
  across it). Its stroke runs from a colour into white, and the words do the same, only
  very faintly. Two states: just the button, for changing them, in the alliance's
  purple; while the levels are out of date (never set, or not changed for over a month)
  and one is under Lvl. 3, a notification in red, with a small red dot after the words,
  at the top of the letters and a little above. The icon and the dot follow the glass
  look. There is no separate note. While out of date, Save is lit without changes, so a
  player can confirm levels that are still right.
- Each troop type's name sits above its picture, in the view and while editing, as the
  title of its column: 12px on a phone (a little larger than the tier line), 15px on a
  computer (24 Nov).
- It opens in the same space as the troops (24 Nov): the three pictures shrink under
  their names, still centred, in a short animation; the tier makes way, and each Exalted
  troop's None / Lvl. 1 / Lvl. 2 / Lvl. 3 show under its picture, one under the other,
  as words: the picked one bold, the others quiet (no boxes, no grid). A troop that is
  not Exalted shows its tier there. The troop names never change size. A quiet Cancel
  and Save take the place of "Update skill level" on the title line, drawn the same
  way: a line icon (a cross, a tick) with a soft glow, then the word, both running from
  a tint into white: red for Cancel, green for Save (Save dimmed until
  there are changes, or lit while the levels are out of date). Closing plays the animation back. Leaving with changes asks
  "Save your changes before you leave?" with Cancel and Save.
- Skill levels are kept in one place only: per in-game ID in exalted_skill_levels
  (24 Nov). Troops come from the game. Event availability answers keep only the hours
  and choices, and show each player's troops and skill levels as they are now.
Arena team
- The game's own hero cards (public/images/heroes/cards/, cleaned of the level, stars,
  S mark and red dot); the site writes on the card the level ("Lv. 80", white with a
  dark outline, bottom left) and the stars over the bottom: five six-petal stars, one
  petal lit per step, from the top petal counter-clockwise. The card's class badge stays.
- Under each card: "Widget Lvl. 10". All five lines share one size so the widest fits.
- A hero with no card yet keeps a drawn card in the game's card colours.
Leaderboards
- Short names that fit one line: the power boards keep "Power" (Hero Power, Chief Gear
  Power, Pet Power...), and Labyrinth, Exploration and Island are one word. Each board
  is centred in its column: the name, then the value with its rank small after it.
- More than nine boards with a rank: these nine, in three rows of three: Hero Power,
  Chief Gear Power, Chief Charm Power; Pet Power, Expert Power, Research Power;
  Labyrinth, Exploration, Island. Hero Equip Power takes Hero Power's place when Hero
  Power has no rank.
- Nine or fewer: all the boards the account has a rank on, in that order of groups, the
  Labyrinth's row last. Boards with no rank are left out.
- The Labyrinth always starts its row on the left, with "Labyrinth stages" and a down
  arrow under it, which opens its six areas. With only the Labyrinth: no stages line,
  its total in that place and its areas always shown.
- Kill Count, Furnace level and Migrant Score are not on the profile (Migrant Score
  belongs with transfers).
Colours
- The alliance's colour, softened: the section titles mixed with the quiet text
  colour, "Update skill level" and "Labyrinth stages" mixed lighter, and the rank label.
  DVL uses its purple accent; an academy its main alliance's, lighter; an alliance
  without an accent its base colour.
On a computer
- The page centred and wider. Troops and the Arena team side by side, each only as wide
  as its pictures, the Arena team ending at the page's right edge. The troop block
  (pictures and their two lines) is exactly as tall as the hero block (cards and their
  one line); hero cards 20px apart.
- The nine leaderboards on one line in their three groups with a wider gap between
  groups; the Labyrinth's stages open on one line under the whole row.
Game accounts (from 23 Nov, still holds)
- A person has one main and any number of alts and farms. An alt is a full account;
  farms have no troops and are not accounts to switch to. Its alliance is their alliance.
- The menu under the name does not list the accounts (24 Nov): the photos under the
  profile's header swap between them. The menu holds Add account, Edit accounts (with a
  second account), Profile, Admin for admins, and Sign out.
- Edit accounts (approved 24 Nov): opens the photo row in place on the profile, drawn
  like the troops' skill levels: the title line ACCOUNTS with Cancel and Save, every
  account (the one shown too) with its picture, its name, and Main / Alt / Farm as words
  one under the other, the picked one bold. Always one main: picking Main on another
  account makes the old one an Alt, and the main's own Alt and Farm cannot be picked. The
  player stays on the account they were on; if it became a farm, they are put on the
  main. Saved together (supabase/account-kinds.sql).
- An event's answer (Tyrant availability and the like) is for accounts, not for the one
  the player is on (24 Nov): with alts, saving asks "Save for which accounts?", listing
  the main and the alts as the menu drew them, each ticked on its own, so one answer can
  go to one account or several; nothing is ticked at first and Save stays dimmed until
  one is. With no alts (only farms) it saves for the main without asking.

## Decisions

- Player leaderboards (25 Nov): "research chief gear and charms are a group, in this order,
  then Hero power, pet power, expert power, then Exploration, island, labyrinth".
  "Labyrinth stages will be like a subsection under the leaderboards, I don't like how
  it's hanging now."
- The menu under the name (25 Nov): "Admin, Profile, Edit, Add, sign out - and we need a
  way to remove a character too, and rename accounts to characters". Then: "We're removing
  the edit from there and adding it next to accounts like we did in other pages".
- Characters on the profile (25 Nov): "I think edit and add can go next to characters and
  if someone doesn't have any then we only see the add, that should clean the menu". On
  editing: "I don't like how the edit thing looks, it's hard to use, so what if we see all
  characters and select which one we're editing?" (her screenshots to follow).
- Removing a character (25 Nov): "removing needs a confirmation pop-up".
- Editing characters (25 Nov): "it's not clear that main alt and farm are options, remove
  needs a trashcan like cancel and save"; "remove and the options slightly smaller than the
  character name, same size as the cancel and save font". Pop-up: "Are you sure you want to
  remove x?", nothing under the names but the names.
- Labyrinth stages (25 Nov): "in caps, a slightly smaller font than Leaderboard and an arrow
  to expand, expanded by default on pc".
- Foundry power on the profile (25 Nov): "I also want the foundry logo to show up with an
  edit logo asking to add it if we don't have it and update same as the skill if it's not
  up to date, but in place, once we add it the first time just the icon will be displayed".
- Profile (25 Nov): "I don't think I want the "CHARACTERS" title, instead the Edit and add
  icons go under them on the phone, on the right after the last character on the pc";
  "on pc: TROOPS, ARENA TEAM, LEADERBOARDS all in bigger font or bigger weight or both,
  LABYRINTH STAGES slightly smaller"; "state 1252 becomes #1252"; "the photo should be
  bigger than the total text height, I like the proportions in the ss" (her own profile:
  the picture about a third taller than the text beside it).
- Profile (25 Nov): "save and cancel go under ofc, edit and add have too much space between
  the characters and them, the DVL and alliance logo are too low, align it to the bottom
  with the foundry data". "the way the leaderboard data is centered works very well on
  mobile, not so well on pc, make sure the 3 categories are spaced equally and each
  leaderboard in it".
- Editing characters (25 Nov): "on pc it's not obvious which character we're editing, maybe
  we make that pic bigger a little? and the main stays out of it unless we make another one
  a main and save it". "labyrinth stages can have bigger left and right padding to show
  it's a subsection".
- Foundry power on the profile (25 Nov): "it's every 2 weeks". It asks for an update two weeks after it was set.
- Foundry power reminder (25 Nov, replaces "every 2 weeks"): "I want it when registration opens because that's when they can check". The number turns red with a dot when a Foundry Battle registration opens after it was set.

## The 23 Nov profile draft (branch profile-draft): her dissatisfaction, the faults, what was open


History: this was the draft of 23 Nov. Its work is now on main; where things stand is in notes/handoff.md.

This branch holds everything done after commit c146c03 on main. None of it is approved as a whole. Roxanne is very unhappy with the profile design on this branch: the options were built literally from her words instead of designed, faults were left for her to find, and she could not push any of it.

## Start here

1. Work on this branch: `git checkout profile-draft`. Main is the last approved state.
2. Read this file, then notes/standards/ (the old design-decisions.md and rules-and-open-items.md were split into it on 1 Dec); they do not describe this draft yet.
3. To see the profile: follow tools/render/README.md, including `add-test-player.py`. The database query does not fetch accounts, so the profile needs the made-up test player. Then use `shoot-player.py` for screenshots.
4. Before showing anything, check it against the faults listed below.

## Asked for by Roxanne (fine to keep)

- Images come only from wos-state-hub public/images. The database setting imageBaseUrl is already fixed live; seed.sql, seed/settings.json and design/elements.html are fixed on this branch.
- Admin is in the menu under the name, and the gear is gone from the top bar.
- The menu lists main and alt for switching. It hides that list only when there is no alt.
- Cancel sits beside Save on every edit form. Cancel and Save are the same size; Save looks like Cancel with faint text until something changes.
- Power can be anything from 1M to 99.999B, for main, alts and farms.

## Not approved

- Profile layout:
  - the swap to the other account sits beside the logo (beside or opposite was never answered)
  - the One | Both switch in the Player info title, with split view on PC only
  - Your accounts shows only farms plus Add
  - troop portraits are 88px on PC
- In-place editing: an open account keeps the shape it has when shown, each value is a field in its place, and the logo opens a list of alliances. The old form with big alliance tiles was called an atrocity.

## Faults in the in-place editing, found after showing it

- "DVL · MAIN ALT FARM" reads as "DVL · MAIN" whatever is picked, and DVL and FARM share a colour.
- The M/B switch is two tiny stacked letters; the picked one looks like a stray badge.
- An empty power or foundry power is a bare line under a label and looks broken.
- Foundry power shows 15230 while editing and 15,230 when shown.
- Only a tiny arrow tells that the logo opens the alliance list.
- Remove this farm is a big red box in the same row as Cancel and Save.
- In split view the left half is cramped and its pencil touches "Foundry power".
- The open Add tile has its line far below "Add".

## Fixes made on 23 Nov, not yet seen by Roxanne

- Above the name, the tag (alliance colour) and Main, Alt or Farm (quiet text colour) are
  separate. While open, Main | Alt | Farm is one switch with the picked one lit.
- M | B is one switch beside the power, the same size as the other switches.
- An empty power or foundry power shows a dash, shown and while typed.
- Foundry power is written 15,230 while typed too.
- While open, the alliance logo has its tag with an arrow in a pill under it.
- Remove this alt or farm is a quiet line under Cancel and Save.
- Side by side, the open half wraps its powers under the name and keeps clear of its pencil.
- The open farm or Add has its line right under its name. Pointing at a tile draws no box.
- On a phone the swap sits in the Player info title's left corner, not on its own row.
- A farm opens showing its saved details with its own pencil; the pencil opens editing.

## Player info as columns (23 Nov), not yet seen by Roxanne

- Player info is drawn like the troops: Alliance, Name, Power and Foundry power as
  columns with the name on top and a thin line between. Two by two on a phone and in
  each half side by side.
- Editing turns each value into the site's own glass field (44px, corner a quarter of
  that) in the same column, the fields on one line; M | B inside the power field;
  Main | Alt | Farm above the name field; the alliance as a field with its logo, tag and
  arrow. An open farm or a new account uses the same columns.
- The title's left corner holds what the account is and the swap ("Main ⇄ Alt"); only
  the swap on a phone.

## Still open

- Where the swap to the other account sits.
- Troop tier colours: the current ones are too bright and hard to read. Two sets were tried and rejected: tier names in plain grey text, and the same colours made lighter. Neither is in the code; start the colours fresh.
- The Tyrant roster picking from accounts, to be settled with Tyrant.
- A new account opens all three troops at once and looks cramped.
- notes/standards/ does not describe this draft yet.

## How Roxanne wants design work done

- Design first, then build: bring real designed options, not a literal reading of her words.
- No big boxes around things, and no control dumped in its own row in the middle of the page.
- Check every screenshot critically before showing it, so she never has to point out faults.
- One question per message.
