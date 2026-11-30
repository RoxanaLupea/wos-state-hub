# Alliance Showdown

Follows notes/standards/. This file holds only what is particular to this event.

## Game rules (confirmed in game unless marked)

- Alliance Showdown Star Rating: a guide (whiteoutsurvival.wiki) says the winning
  alliance gains a star and the losing alliance loses one. Not checked in game.

## Decisions

- Showdown records, per alliance and run, the opponent's state and alliance, the
  winner of each of the 6 days (us, them or tie) and each day's MVP.
- Each alliance keeps its Alliance Showdown Star Rating, so its members see their own
  Star Rating band of the Showdown rewards first. The old app had it; the move to the
  new site dropped it. It works like the Winter Siege tier: the alliance's R4 or R5
  sets it, the last one stays saved for the following events, and they can change it
  at any time. Once we know how the game changes it, the site works it out (see
  rules-and-open-items.md).
- Showdown (27 Nov): "you did not apply the tabs for showdown", then "WIN and LOSS can be on the left for
  those cases". Daily and Star (no ranks) write Win and Loss or draw on the left; Ranking (ranks on the
  left) has Win / Loss or draw tabs under its star tabs.
- Showdown (Roxanne, 28 Nov night): Daily "split by purple and blue"; Star and Ranking "okay like this"; "we are
  missing the tier on Showdown" (the alliance's Star Rating, which the old app kept); Victory Points: "I don't
  know what the victory points are" (they are a day's win, by day; the tabs wrongly said stars, now Day 1-6).
- Showdown results (Roxanne, 28 Nov night): "why do we have total score and results? I don't understand that at
  all. And besides that, we need to make the graphic better. Of course, the MVPs will have their icon too, and
  name. What the hell is a tie? Does that even happen? ... We also need to save the star rating somewhere."
  "This is the equivalent of a tier." (The Star Rating is already saved on My alliance, Results, set by R4/R5,
  and opens the alliance's own band in Rewards; the Showdown panel does not show it.)
- Showdown ties and results (Roxanne, 28 Nov night): "Okay, then allow tie. Of course, it have to be the results tab.
  Give me a mock-up of it." Mockup: tools/render/mockups/showdown-results.py (the Foundry banner with Victory Points,
  the 6 days with the winner's Victory Points on its side and each day's MVP, both MVPs on a tie, earlier runs under it).
- Showdown's Results tab, the banner rejected (Roxanne, 28 Nov night): "no, I don't like it at all. Starting from what we
  already had, we're gonna have aliases, one to the left, one to the right. The tag of the alias has to be a little
  bigger. The score will be centered with the name of the tag of the alias. The name will be written underneath, and
  the state wherever... Then we're gonna have stage, which will be centered. It's fine to have the Roman numerals. Then
  ... they're not matches, they're days ... the name of the day, how many horns they've won, alias, and then MVP. MVP
  will be last, and it will be a user, and the score will be filled in based on the how many horns we won ... for each
  day we also have like a number of points to one side and the other, and we can put that underneath like the name of
  the day." Mockup: tools/render/mockups/showdown-results.py (replaces the banner one).
- Showdown's MVP on a tied day (Roxanne, 28 Nov night: "Do we still have 2 MVPs if it's a tie? ... I don't think that's
  possible"): one MVP always; on a tied day the top scorer of both alliances (the game's rule, psr4).
- Showdown's Results days (Roxanne, 28 Nov night): "Instead of having the whole header, which is nonsense, and the table
  format ... the first row is gonna be the name of the day, how many horns we want, the number and the horn, then the
  alliance, then the player. And underneath on the second row, we're gonna have the points left and right and the bar
  that we're used to in between." "It's how we represent points in everything else ... every single day from SvS."
- Showdown's Results, SvS days (Roxanne, 28 Nov night): "do the whole thing with left and right with the [alliances]
  and the name on the bar, and just put the MVP under ... the horns ... have to be yellow. I don't know why you're
  giving me white horns. And also the records, the whatever history you're keeping, that's not a thing." No list of
  earlier runs on the tab; the horns are the gold horn (items/horn-gold).
- Showdown's Daily rewards split 4 and 4 (Roxanne, 28 Nov): "4 and 4 works this time because the second row is all
  resources." How each list splits is set per event and per list, since rewards do not change: "these will be decided by
  ... events, rewards, and whatever, because they don't change. So we can get particular with all types of rewards."
- Showdown's Results tab waits for its editing (Roxanne, 28 Nov: the timeline pushed first, "Push timeline now"); the
  accepted mockup is the view only. Next: a mockup of how Edit records each day's points and the MVP (player search).
- Showdown keeps only our own MVP of each day (Roxanne, 28 Nov, asked how to record an opponent's MVP: "We will not
  register the other [MVP], only if we have it"). A day the opponent's player was MVP shows no MVP.
