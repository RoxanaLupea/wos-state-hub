# Foundry Battle

Follows notes/standards/. This file holds only what is particular to this event.
Its legion times: standards/alliance-times.md.

## Game rules (confirmed in game unless marked)

- Every two weeks. Each alliance registers up to two legions.
- Only Legion 1's result sets the alliance's Foundry Tier and Alliance Rewards.
- Combatants and substitutes both qualify for the Alliance Rewards.
- Alliance Rewards come from the alliance you were in when registration ended.
- NOT CONFIRMED: whether those rewards still arrive if you have left by the time
  Legion 1 finishes. Until tested, the safe advice is to be back before it ends.
- From the game's rules (her screenshots, 27 Nov 2026; all of it in data/captures/foundry-battle.md):
  the top 20 alliances on the Power Leaderboard take part; Legion 2 needs alliance Lv. 6 and 40
  members logged in this week; a Legion needs 15 Combatants and Substitutes; up to 30 Combatants
  and 10 Substitutes, one Legion per member; members need Furnace Lv. 16 and to have joined before
  registration. Each Legion registers a time slot; the match time is either side's slot or the
  midpoint between them, so the battle time is only known after matchmaking.

## Decisions

- Foundry records, per legion, win or loss and the opponent's state and alliance.
  Canyon records, per legion, its rank among the three (the game gives a rank, not a
  win or loss) and two opponents, each a state and an alliance.
- Foundry can also keep everything in the battle mail: the date and time, both sides'
  Arsenal Points, the Imperial Foundry Control Duration, Control, Gathering, Loot and
  KO Rewards each with its MVP and amount, Sieges by Mercenaries, and every member's
  Personal Arsenal Points.
- Foundry Battle (Roxanne, 27 Nov night): no Mine ("Mine makes no sense"), no Alliance Times as it was.
  From Registration until battle day, a button to set the legions' times: the main alliance's Legion 1
  is required, Legion 2 and the academies' legions optional; "We shouldn't display any of the times if
  they're not set. So we have an option to set the time, and that will tell us the legions." Results
  for a legion can be added once its time has passed, "not before". The calendar shows every legion
  ("just put all the legions there. It's fine. It doesn't matter which one is mine"); notifications
  later. Mockup: legions on the Timeline under Battle (option A); "I like the add Legion thing", "I like
  how it's highlighted once the time is there".
- Setting Foundry's legions (Roxanne, 27 Nov night): pick the time, the alliance (main or any declared
  academy) and the legion ("Maybe I want to set the Legion one in main or academy").
- Foundry results (Roxanne, 27 Nov night): each result is connected to one of the set legions; one
  Results tab with a tab per legion that has results ("it won't be 3 result tabs, just one tab with 3
  legions"). She is sending her Foundry instruction screenshots next.
- A Foundry legion's result (Roxanne, 27 Nov night): built from the battle mail, playing with its colour
  accents; the comparison between the two alliances ("the defeats, the control, all of that"); each
  title's person shown as a real player, picture and name, never plain text. Member points are recorded
  too, "collapsed, and we can expand that for each legion". Tracking members across events (as the xSK
  Alliance Records spreadsheets did, with the Foundry spreadsheet) is wanted, but not on the event.
- Foundry legion result, first mockup (Roxanne, 27 Nov night): "put the state numbers with the alliance
  tags and write the name under"; the win does not go on the Arsenal Points line, "Arsenal points need
  to be like centered"; Control, Gathering, Loot rows "look kind of okay"; the Legion Tally (MVPs) "is
  plain, it's boring, and it's blue and red from ... SvS"; the tabs "have to say Legion 1 and Legion 2";
  "it took me a while to read all of this. How come all of this fits better in the game?"
- Foundry legion result, settled for now (Roxanne, 28 Nov, after many colour tries): "settle it like this,
  not because I like it ... just because I do not have time to waste. I'll figure it out at some point and
  change it." The settled mockup (tools/render/mockups/foundry-legion-result.py, "plain" version): no rule
  line under the title; legion tabs in one row of words, "DVL · Legion 1" (L1, L2 when they do not fit);
  Victory (event green) or Defeat (red) on top, no date or time; "#1458 [DVL]" VS "[MIS] #1040", names
  under; our total in the result's colour, theirs white when it leads and grey when it trails; Control,
  Gathering, Loot, KO Rewards, Foundry Control and Mercenary Sieges as neutral bands, the leading number
  white and the other grey; MVPs four in a line (stat, picture, [tag] over the name, amount); Members
  collapsed, opened as rank, picture, [tag]name, Personal Arsenal Points, 0 in grey. Rejected on the way:
  the mail's blue and red split, gold numbers, MVPs between the bands, colouring every line, a glow with an
  edge, tinting the whole panel ("it changes the whole page"), tinted bands, a red Members arrow.
- Legion times mockup: tools/render/mockups/foundry-legion-times.py (option A: legions on the Timeline
  under Battle, Times button at the top right, editing in place with alliance and legion pickers).
- Foundry legion result, the game's banner (Roxanne, 28 Nov night, replacing "settled for now"): drawn from
  her event screen, "try this drawing instead and fade": blue and red glass halves with big rounded tops,
  fading out downwards. Then "Remove the logo of the alliances. Remove the whatever that is behind the VS. Add
  the VS normally between the alliance names. Align them to left and right and put the VS in the middle...
  the cut in the middle, please make it a real V." Victory (yellow, with its glow) or Defeat (red) sits above
  the halves. "The MVPs have to go immediately after the thing. It doesn't matter that some of the color from
  the thing before it shows in their background." MVPs title bigger; the reward rows as wide as the blue and
  red totals; "align every text to the left and then every text to the right" (names, totals and row numbers
  on one left and one right edge). Yellow numbers, white names. The panel: "the normal panel without taking
  the color from the event... like the generic one" (plain glass, no event glows, no event-coloured edge),
  and its lines (tab underlines, Edit, the Members arrow) in the site's colour, not the event's. "Okay, this
  is better. This will also be the template for TAL results for each of the games, because it's still a
  Foundry game." Mockup: tools/render/mockups/foundry-legion-result-game.py (and -pc).
- Foundry tabs (Roxanne, 28 Nov night): "show me the other tabs with information and the buildings... crop each
  of the buildings and recreate all the information they put there in a tab, including with the bonuses and
  the hover... the colors". Mockups: a Buildings tab (the game's pictures cut out, its texts, Alliance and
  Personal Arsenal Points at first control and per minute, the bonus icons with green values and the game's
  tooltip on hover or tap), Rules and Rewards drawn by the site's own code from a throwaway copy of the data
  (tools/render/mockups/foundry-tabs/). Not yet accepted.
- Foundry rewards split 4 and 3 by colour (Roxanne, 28 Nov night): "For the win and loss, it's gonna be the
  golden one, then the 3 purple one, on the second round the blue. ... below it will be all the golden ones,
  then the purple gems on the second row first, and then the 2 blue. So again, 4 and 3." Applied to Foundry
  only: the shared rule (a row of 7 or 8 with nothing extra splits shorter line first, Fishing and Showdown)
  is unchanged until she says otherwise.
  Fishing's Master Fisher Leaderboard split the same way (built 28 Nov, to show her): the skins and the gems on the first
  line, the blue rewards under them.
- Foundry's expert (Roxanne, 28 Nov night): "I want to add Fabian with his skills, but maybe after. For now
  it's okay to just have expert skill." For now the Rewards tab shows the Expert Bonus only.
- Foundry's two cards (Roxanne, 28 Nov): "we have 2 cards for Foundry, and they point to 2 different things. One is Foundry
  with everything, one is Foundry Battle." (The week's bar opens the panel; the battle day's legions bar opens the old
  "Tick the times you follow" list.) "The other one should have the button of add results where you placed add times ...
  they need to add times and results after. So they cannot add results without the times."
- Foundry MVPs (Roxanne, 28 Nov): "I don't think it's necessary to add the alliance for the MVPs because those MVPs are from
  our alliance ... just the name and the score is enough for MVPs." The battle's own MVP (a fifth, ours or theirs): "I don't
  think we're recording that, and I'm not sure if we should. I'm not sure where we can put it." Not recorded for now.
- Foundry's battle MVP (Roxanne, 28 Nov, after three options): "the battle MVP doesn't belong there, so I'm thinking just
  replace the text where it says MVPs and put the battle MVP there. You center it and you make it bigger than the others."
  Mockup: tools/render/mockups/foundry-battle-mvp.py, option D (ours or theirs, so with its alliance tag).
  Rejected (28 Nov): "battle MVP written like that is just taking up space. I don't like it at all. The picture is way too
  big for the text in all the cases."
  Her new idea (Roxanne, 28 Nov): "the one that's gonna be our battle MVP will be the KO MVP, and it's either the one from
  our team or theirs. So what we care about here is just adding, like in golden, on like a label on their picture, the MVP,
  if they got it. Like, are they also the battle MVP, or someone had a bigger KO score than him?"
- Foundry MVPs while editing (Roxanne, 28 Nov): "it's name or ID and then the score. For KO, we need to be able to check if
  they're the battle MVP or not."
