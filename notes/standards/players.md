# Players, accounts and player data

Applies to every event and page. A page or event never draws this element another way; an event's own file says only where it differs.

## Records keep the player as they were

- Players change names but keep their ID. A record keeps the name, picture and power the
  player had at the time, and is linked to the ID, so the site knows who that account is
  now under its present name. Records are any closed event: the president list, old
  event lists, transfers (Roxanne, 26 Nov).

## Player data from the game

- Players' game data comes from the Whiteout Stats API (api.whiteoutstats.com), looked up
  by in-game ID: name, state, alliance and rank in it, power, furnace level, kills,
  avatar, and each troop type's tier and FC level. Tested on 23 Nov with the owner's
  account; it matched the game.
- A player adds the ID of every account they have and marks each as main, alt or farm.
  When an ID is typed, its name and picture appear, so the player sees it is the right
  account.
- The ID is not judged by its digits (24 Nov): IDs grow as accounts are made, so a new
  farm or alt can start with any digit. The field takes digits only, and the check is the
  game itself: an ID the game has a player for can be saved, a made-up number gets "The
  game has no player with this ID." It is looked up once typing pauses with 8 digits or
  more, since an 8-digit start can be part of a longer ID.
- Every known account is refreshed twice a day, as a slow background pass (the API allows
  60 requests a minute and 5,000 a day on the free key).
- Players can refresh their own accounts, and R4s and admins their alliance. The API reads
  an account from the game at most once an hour, so the refresh waits an hour after the
  game was last read, and the page shows when the game was last read ("Updated"), never
  when the site asked.
- The rosters of the main alliances still in the state (DVL, TOP, SKY, RUU) are read every
  hour, each call waiting for the API to read the game, so a roster is never more than an
  hour old. A whole roster is one request.
- The academies' rosters (dvl, top, abc) are read twice a day, with the player pass.
- The site does not ask for an account it already has a fresh copy of: asking again then
  gives nothing new, so it gives the copy it has. When the data is not updated, it makes
  sense to try again to get a read (24 Nov, the reason for the rule): an answer that is
  not fresh (the API still reading the game) is asked again the next minute, for 10
  minutes, then once an hour until a fresh copy arrives. Rosters the same
  (supabase/fresh-reads.sql).
- The key is kept in the database's Vault and the refreshes run in the database
  (supabase/game-refresh.sql), set up on 23 Nov.
- Anyone signed in can add any in-game ID as their account, so an ID can be claimed by
  someone it does not belong to. Members can report a wrongly claimed account, and admins
  deal with the reports.
- Storage while the pages are being designed: the latest full answer for every player,
  alliance and state, plus one copy a day of the basic data for the last 30 days (about
  150 MB; heroes and chief gear only as the latest copy). Once the design shows what is
  used, only that is kept, with a longer history.
- Each account has an alliance and a temporary alliance (24 Nov). Players move between
  alliances often, for events or rewards, so a move is not taken as a change at once.
  The temporary alliance follows the hourly rosters: where the account shows up now.
  When a read shows the account somewhere new, a counter starts; the alliance is
  replaced by the temporary one only once the account has been seen there for 24 hours
  in a row. A move back before then stops the counter. The player, or an admin, can
  also confirm the move on the site, which replaces the alliance straight away.
- While a move is under way, the account shows both alliances, the one it is counted in
  and the one the game shows now, as "X > Y", with Dismiss and Confirm (24 Nov). Confirm
  makes the move at once. It shows only once the account has been in the new alliance
  for 2 hours, so short hops never show (24 Nov). Dismiss keeps the account in its own
  alliance and hides the move for 3 days; if it has not gone back by then, the move is
  made (24 Nov). A move back clears it; a move to a third alliance starts a new count.
  The account's owner, the R4s of its alliance and admins can Confirm or Dismiss. There
  is no separate way to set an alliance by hand: Confirm and Dismiss cover both ways.
- On a phone (approved 24 Nov): the pair takes the badge's corner, the old alliance
  dimmed, an arrow, the new one, as tall as a single badge; Dismiss (red cross) and
  Confirm (green tick), drawn like the troops' Cancel and Save, sit on one line right
  under it, below the header, so the name keeps the whole width. On a computer the
  badge stays at the top right and fills the side down to Updated and Refresh, its tag
  larger too; during a move the pair fills that room with Dismiss and Confirm under it
  (24 Nov).
  While a move is hidden (under 2 hours, or dismissed), the badge and the page's colour
  are the alliance the account counts in.
- An account on the site is only a link from a login to a member the game data already
  has (24 Nov): it holds whose account it is and whether it is a main, alt or farm.
  Name, power, alliance, rank and everything else the game gives are kept in one place,
  the game data, and every page shows them from there; lists such as My alliance's
  Members come from the alliances' rosters. Nothing is copied onto the account.
- What an account keeps is what is typed on the site (24 Nov): main, alt or farm, the
  foundry power, the order of the list; on the login, the time zone and the language;
  and the picks, personal entries, availability answers and skill levels, each in its
  own table. Built in supabase/accounts-from-game.sql: each player's alliance is kept in
  game_player_alliances (per in-game ID), with a counter only while a change is under
  way; a read that shows nothing new writes nothing.
- The state boards (24 Nov): our state's are read every hour. Every other state a site
  account is in is read once a day, with no daily copies kept; a player's own refresh of
  an account there reads that state's boards straight away and counts as that day's
  read. So a player in another state before a transfer sees all their ranks. The page
  asks only for its accounts' places on the boards (supabase/state-ranks.sql).
- The profile uses both reads (24 Nov): troops, heroes and leaderboards from the
  player's own read (twice a day); name, picture, power, alliance and rank from
  whichever is newer, the player's own read or their alliance's roster (every hour for
  the main alliances). "Updated" shows the newer of the two; Refresh still goes by the
  player's own read.

## Decisions

- Broken player pictures (Roxanne, 27 Nov): "I still wanted to show something, but like it has
  to be clear that it's not the picture"; with the Whiteout Survival logo she sent: "Put a
  transparent picture is not loading over that." Accepted ("That's it."): the logo filling the
  picture's shape, a half-transparent dark veil and a white torn-picture sign in the middle.
  A player with no picture yet keeps their first letter. Built in broken-picture.ts, used by
  every player picture (pictureOf, the top bar).
- Player pictures (Roxanne, 28 Nov): "when did we decide that we are gonna make pictures round? Because that was not me. When
  we added people and profiles and everything, like, we made it a square rounded at the corners. That's our standard ... We
  are gonna go and make every single one of it the square with the rounded corners that we used for the profile."
- Stored names linked to players (Roxanne's yes, 28 Nov: "Write everything that is certain, yes"): the three presidents
  (SvS 10 Oct Ace 178408442, SvS 7 Nov 利姆魯 175635265, Sunfire 21 Nov Choco 200267514) and the sure invite contacts
  (利姆魯, Menno, Norr, PHOCA, Momo_27, TokeNaut, VSP Pathfinder, こむぎ, Aina, Queen ᵏˢᵃ, MAK MAK, Ace). Still to pick with
  her: Kat (155007799 is now in #1252), Vivi (three TOP accounts), Napo, Ali（SKY）, Ryoko and Ryokobaby (#1545), ماك.
  The database keeps no name history, so matches are by current names only.

## Player data sources (checked 26 Nov)

- Whiteout Stats API (our key): current data only, no history and no transfers. Base
  (name, picture, state, alliance, power, furnace) can update hourly; the full profile
  (heroes, ranks, chief gear, troops) at most every 2 hours. /v1/players?ids= takes up to
  50 IDs per call, each counting as one request. A second call for the same player within
  10 minutes is free. Activity (online, last active) is no longer sent by the game and is
  stale. Chief gear can be hidden by the player.
- WoS Oracle (wosoracle.com, Whiteout Stats is built on its data; no public API):
  player page /player/{id} with a History tab listing each name or picture change with
  the state, alliance, power, Labyrinth and kills at that time (every daily snapshot
  needs Oracle+); state page /kingdoms/{state} with a transfers tab of arrivals and
  departures (from and to state, when). It predicts the next transfer on 6 Dec 2026
  (could slip to 3 Jan) with its own groups.
- Others: WoS Atlas (name search including past names, history of renames and alliance
  moves), WOS Control (nickname history, bot lookups), wos-transfer.com (tracks a
  player's state every 24-48 h). None offers a public API.

## Troop score

Used to sort registration lists. One point per tier starting at FC5, so FC5 is 1 and
FC10 is 6. Helios adds 1, Exalted adds 1 more, and each skill level adds 1.
Highest is 11 per troop type and 33 in total. Helios is possible from FC5 up;
Exalted only on FC10 (confirmed 22 Nov). Not confirmed: skill levels 0 to 3.

## Naming a player anywhere

- Every place that names a player (a member, an MVP, a manager, a president) uses the site's player search
  (src/ui/player-search.ts): typing lists the state's players from our database with picture and tag, and one is
  picked (Roxanne, 28 Nov: "Everywhere we add a member or a name or anything, we're gonna use the search ... we
  start typing a name, we get options, select the right one"). Never a plain text box or a suggestion list.
- Every name already stored (presidents, former presidents, transfer managers, records) is matched to an in-game ID
  through our players and their name history, and once linked shows the player's current name and picture; the
  record keeps the alliance they were in then (Roxanne, 28 Nov: "Once we linked it to a player, it's gonna be that
  player, even if they move. The record will just say their old alliance ... try to match all the names we have in
  places to actual IDs"). Matches are shown to her before any ID is written.
- Every spot showing a user shows them as the game does: picture and in-game name, never plain text (27 Nov).
- A player who uses the site (has an account linked to them) gets a tiny link mark right after their name, everywhere a
  player is shown (Roxanne, 3 Dec: "those who are using the app will have the link thing. So I think this should be a
  generic rule wherever we are displaying a player. If they are connected, they will have the link thingy tiny after
  their name").

- The troop icon is one object (her, 13 Dec 05:26): the FC badge (38% of its height) and the skill level (33% of its width) are
  measured from the .tp box in invites.css; a list sets only the box and the picture size.
