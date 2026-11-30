# Tundra Arms League (TAL, Hellfire)

Follows notes/standards/. This file holds only what is particular to this event.
Built like: Alliance Championship's rounds for its timeline; Foundry Battle's result for each match.

## Game rules (confirmed in game unless marked)

- Every TAL match sends a mail laid out like the Foundry battle mail: victory or
  defeat, both sides' state, alliance and Arsenal Points, the rewards, the Legion
  Tally (Imperial Foundry Control Duration; Control, Gathering, Loot and KO Rewards
  with their MVPs; Sieges by Mercenaries) and Personal Arsenal Points.
- Personal Arsenal Points lists every registered member of the legion, 0 included.
- Starts Saturday, roughly every 112 days, give or take a week, so its date is treated
  as an estimate until an admin confirms it.
- Preview days 1 to 2, voting 3 to 4, sign-up 5 to 7, matchmaking 8, elimination 9 to 16,
  championship 17 to 23. Sign-up closes at the end of day 7.
- Two legions per alliance; the state can register as many legions as it wants.
- 30 joiners and 20 subs per legion.
- Legion power is the sum of the top 20 registered, joiners and subs alike. The score
  comes from the foundry menu and is different from player power.
- The top 64 legions qualify.

## Decisions

- The one Tundra Arms League result found so far (Glory Path of [ICE]Yeesh: season 5,
  zone 21, Legion 1, rank 2) is in seed/tal-results.json. Its date is not known yet.
  [ICE]Yeesh is a two-member alliance outside the NAP; the owner thinks it was the
  state alliance for that run (not confirmed).
- TAL records, per match, everything in the match mail, as Foundry does, and per
  season the season, zone and final rank of each legion.
- The season 6 League Leaderboard (zone 22) gave the ranks of the 1458 legions that
  played: TOP Legion 1 5th, DVL 38th, SKY 45th, TOP Legion 2 48th and FUN 51st. They
  are in seed/tal-results.json. A legion's TAL rank shows in its alliance's info and in
  the state's info.
- For every TAL season the site keeps ranks 1 to 4 of the zone's League Leaderboard
  and the Seasonal MVP and Final MVP boards (MVP, Occupation, Gathering, Looting and
  Kill). They are in seed/tal-seasons.json, starting with season 6, zone 22.
- TAL Hall of Heroism (25 Nov): "we should add it but discreetly, like the other bars i guess? - we decide later, maybe we let people uncheck it separately". Not built yet.
- Tundra Arms League's Elimination named as Alliance Championship's rounds (Roxanne, 27 Nov): "Round 1,
  Match Predictions, Elimination": ROUND n with Match Predictions under it where the predictions
  open, then Elimination on its battle day. The Championship part waits for her ("i need to see the
  rest to decide how we're gonna split this for championship too").
- Tundra Arms League's sign-up rows (Roxanne, 27 Nov): "Legion & member registration" (Thu, day 6)
  and "Registration deadline" (Fri, day 7, 00:00). The order of the lines beside the timeline, left
  to right: Champion Prediction, Match Prediction, the event's line ("the order should be
  championship tickets then elimination then the event line").
- Tundra Arms League's rounds, both phases (Roxanne, 27 Nov: "each foundry battle will eliminate one
  team, maybe battle is enough"): ROUND n with Match Predictions under it, Champion Prediction xN
  under it where it opens, then Match day on the fight day ("Match day? or is that too much?", 27 Nov, after "i still don't like the
  BAttle"); Championship's rounds numbered from 1. Match Predictions is written in its line's purple
  ("make the purple a little more purple so we can tell it's for the purple line").
- Tundra Arms League match results (Roxanne, 27 Nov, with an old xSK match screen): "we will want to
  record that for the next season, the state's games, we'll decide how we build it in foundry and we
  only change the colours for this". TAL's match results are Foundry's results element, in TAL's
  colours; designed when Foundry's results are (data/captures/tal-match-mail-1060-vs-1040.jpg).
- Tundra Arms League round names (Roxanne, 27 Nov): Elimination's last round is ROUND 4 – QUALIFIER ("it
  would be the last round of elimination, cause only 4 teams get out of groups and into the
  championship"); Championship's are ROUND 1 – GOLD & SILVER, ROUND 2 – SEMI-FINAL, ROUND 3 – FINAL
  ("should we add them as Round 3 - FINAL"). How the Championship runs: data/captures/
  tundra-arms-league-hall-of-heroism.md.
- Tundra Arms League's Rewards (Roxanne, 27 Nov): "championship glory seems like something that could
  stand on it's own, so maybe more tabs inside rewards, for this then ranking and whatever else there
  is?" Built for TAL (rewardListTabs): tabs Champion's Glory, Ranking, Combatant; shown to her.
  Champion's Glory: the game's names (Champion Alliance Glory, Top 4 Alliance Glory) on top, the big
  rewards centred under them ("the 1 and 2-4 are too vague and should stand at the top with the
  rewards centered", "why are you cutting out the names they have already?"). Rewards and Missions use
  the defined designs ("we should try to use the defined designs at least") and one set of text
  styles ("the fonts are all over the place too").
- Champion's Glory frames (Roxanne, 27 Nov, her own drawings of the game's frames): "They will be the
  tall ... backgrounds for those rewards, and try to use them as they are in game". Built: each reward
  inside the frame, picture and name inside, the castle-top frame for Champion Alliance Glory, the
  rounded one for Top 4 Alliance Glory (public/images/frames). Every name gets two lines' room so the
  pictures of a row line up.
- Champion's Glory cards (27 Nov): the picture and name sit lower in the frame ("the building is too high
  and the text is too high"), and the cards are smaller and spaced ("making them smaller and spread them ...
  I want more to fit in one screen"): 132 px wide, 30 px apart side by side, 20 px top to bottom, names
  10.5 px and kept inside the frame. "Yes, I like this better."
- TAL shops (27 Nov): "search in guides ffs", "Yes, we need these 2 shops too". Saved from Heaven
  Guardian's guide (data/captures/tundra-arms-league-hall-of-heroism.md) as the Merchant tab's Ordinary
  Shop (Match Stakes) and Champion Shop (Champion Stakes).
- Tundra Arms League legions (Roxanne, 28 Nov): set only by "those who can plan, not all R4s, because some might be
  clueless. And we're gonna make those lists after we start having people."

## Rewards, her requests in her words (27 Nov)

1. "ok, now the rewards and missions, they're a mess for tal"
2. (about the game's text "Too many levels for one page…") "this means #1 gets the 1st 4 and
   #2-#4 get the other 2"
3. "I don't know, we should try to use the defined designs at least"
4. (two Alliance Championship mails) "Looks like the background was purple for ac skins"
5. "the fonts are all over the place too"
6. "ok, first, championship glory seems like something that could stand on it's own, so maybe
   more tabs inside rewards, for this then ranking and whatever else there is? / the 1 and 2-4
   are too vague and should stand at the top with the rewards centered, c'mon, this is a no
   brainer for the shiny big rewards, isn't it?"
7. "why are you cutting out the names they have already?"
8. "what about the different tabs?"
9. "make the long text more white and smaller, I still wanna be able to read it"
10. "and find a screenshot online of these rewards, i wanna see how they look in game"
11. (her two ice frames) "Now I assume you can crop these and add them to our images. They will
    be the tall, I don't know, something backgrounds for those rewards, and try to use them as
    they are in game."
12. "Also, see how the rankings are centered in game. I think that's what we want to do also.
    And I like the 1, 2, 3 badges. Try to take those. If you can't, I'll give you better quality
    images."
13. (her three shields) "I am counting on you to make them one by one and like ratio 1:1, and
    also add the numbers."
14. "They're good for now. I'll probably change them later."
15. "In the blue frames, I think the building is too high and the text is too high. Rearrange
    it, please."
16. "How about making them smaller and spread them, like space them a little, just because I
    want more to fit in one screen. I'm not sure we're gonna keep it, but let's try it."
17. "Yes, I like this better"
18. "I can tell you from the start I don't like how the 2 sets of tabs look"
19. "I don't know. Didn't I say clearly I have to see it to know and I don't want to scroll back?"
20. "i do have a note, tabs should be centered, they don't look good if they don't take up the
    full length" / "yes, better"
21. (her three medals) "We're replacing them now cause the other are too strong and I can't tell
    if they are bothering me or the rest"
22. "they're a little too big, no?"
23. "ok, i see we can fit 6, but in this case, the others have 5 per row, how about we do 3+5 for
    the first 3? first row the skins and mithril and the rest on the 2nd row, like the rest of the
    lines?" / "ugh, 4 and 4" / "no, 4 and 5 for the 1st" / "i just mean common rewards on the
    2nd row, extra on the 1sr"
24. "ok, i like it, keep it as a practice for other rewards that overflow"
25. (should the badges and centred ranks go on every event's ranking lists?) "yes"
26. "it doesn't make sense to use it alone if 2-3 are numbers"
27. "do the same for KO1"
