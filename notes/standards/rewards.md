# Rewards

Applies to every event and page. A page or event never draws this element another way; an event's own file says only where it differs.

## Phase

- Never draw anything on a reward tile's border: the tile stays exactly as the game
  draws it (23 Nov).

## Rewards

- Reward tiles everywhere (fort board, event panel, tables) show their amounts in a
  normal bold with a soft shadow, smaller than the game's heavy outlined numbers
  (23 Nov).

## Reward lists

- Rank columns, every event: "rank columns will have the number aligned to the right, and then
  the rewards aligned to the left."
- Notes in a Rewards tab are only notes: lighter and smaller; the mail note in two rows.
- Prestige-type rewards (named rewards): "I want the rewards from Prestige to be 2x2, even if
  that means they're much bigger... This is how we're gonna display like this type of rewards."
  The note under Prestige Rewards on one line.

## Decisions

- Ranking lists (Roxanne, 27 Nov): "see how the rankings are centered in game. I think that's what we
  want to do also. And I like the 1, 2, 3 badges." Built for Tundra Arms League (rankBadges): every rank
  centred in its column, 1 to 3 as the game's badges (public/images/ranks, cut from the Out of Games
  guide's screenshot; she offered better pictures if these are not good enough).
- Rank badges (27 Nov): her three medals (gold with a red ribbon, silver-blue, bronze), cut out on squares, shown 30 x 30 px ("they're a little too big" at 36). They replaced her shields: "the other are too strong and I can't tell if they are bothering me or the rest".
- Ranking rows with extra rewards (27 Nov): "common rewards on the 2nd row, extra on the 1st". On
  Tundra Arms League's Legion ranking, the rewards every rank gets sit on the second line,
  the top ranks' extras (skins, mithril) on the first: rank 1 is 4 + 5, ranks 2 to 4 are 3 + 5.
  "ok, i like it, keep it as a practice for other rewards that overflow": every list whose rows run
  over a phone line does the same (today only TAL's Legion ranking).
- Rank medals on every ranking list (27 Nov): asked "should the badges and the centred ranks go on every
  event's ranking lists?", she said "yes". Every ranking list (and Alliance Championship's Group
  Ranking) draws 1, 2, 3 as her medals and centres every rank; the rankBadges flag is gone.
  "it doesn't make sense to use it alone if 2-3 are numbers": medals only when rank 2 has its own row
  (so Alliance Championship's 1, 2–3 stay numbers; Showdown's 1, 2, 3–5 keep two medals).
  "do the same for KO1": Alliance Championship's KO1, KO2 and Defeat are centred in their column too.
- Reward amounts (27 Nov): "200000 is 200k, we don't write big numbers on rewards like that". From
  1,000 up the tiles write K or M with at most one decimal, as the game's 25.6K (reward-amount.ts), on
  event and fortress tiles. Smaller amounts are written in full. From 1,000 on: "numbers can be written smarter, either use the k and m".
- Reward standard (27 Nov): "ok, i like this 6 works, can you make sure the rewards follow these rules,
  all of them, and send me the screens to go through them, but after we finish with tal". Six tiles a
  line filling the panel after the rank column (52 px, 56 px on a phone; ranges break after the dash), every tile on a
  screen the same size, lists with no rank column lined up under the rows. Built in event-panel.css.
  The pass over every event's rewards, with screens for her, comes after Tundra Arms League.
- Win / lose sections (27 Nov): "things like winning alliance/losing or drawing need to be tabs, it's one
  or the other".
- Tabs and tiles (27 Nov): "if we have 4 per line they have no excuse to be bigger, it's the same 6 per
  line size and they all start at the same left coordinates" (flat lists and mission rewards too); "if we
  have rewards separated by if, if it's a win or a rank or a tier, we will show them in tabs"; "if we have
  tabs the line gets split ... the word will be centered and the whole width of the section gets
  highlighted". TAL Combatant: Elimination / Championship, then Win / Loss ("Legion members / WIN / LOSS
  ... also acceptable"), headings Legion members and Combatants, by Personal Arsenal Points.
  Then "do the win loss thing i said": Legion members as two lines, Win and Loss, in the rank column;
  Combatants, by Personal Arsenal Points with Win / Loss tabs under its heading. Every label centred.
  Points in row labels are written short too ("i already asked for it"; "000 and 999 give us no value"):
  "bigger or equal with 20K, smaller than 42 ... one on one row, the other one on the next": ≥20K over
  <42K, and 180K+ as ≥180K; single points as 100K. Ranks,
  written without commas, stay as they are.
- Tile size (27 Nov): "you calculate the height for rewards for width to fit 6, and that's what all
  rewards will use, except the ones that are like 2 by 2 or like 2 per row". The 6-per-line tiles are
  never made smaller to fit a label: a long label goes onto two lines instead.
- Round tile sizes (27 Nov): "I like round numbers ... make them 50 and 60 ... just calculate it in a way
  that doing it like to fill the width will give you the 50 and 60 result". Rank column 52 px on a
  computer (tiles 50 px on her laptop, 60 px on her monitor), 56 px on a phone (36 px on hers, 32 px on
  a 360 px phone).
- Labels and medals fit their column (27 Nov): "fix the numbers too. See which one is the biggest and how
  big can it be ... Make them fit", "1, 2, 3 logos too". Labels 13 px (the widest word but Winter Siege's
  "Stronghold" is Dreamscape's "Chapter", which fits the 52 px column at 13 px); medals as big as a tile,
  never wider than the column (36 px phone, 50 px laptop, 52 px monitor).
- Labels and rewards (27 Nov): "it's a little too close to rewards for my liking". The label reaches
  10 px into the panel's margin and stays 10 px from the tiles; the tiles keep their size.

## Leaderboards

- Daily chests (Roxanne, 29 Nov): "they shouldn't be in the timeline, we have a separate rewards tabs". She asked to
  see ways to show each chest with the points that unlock it ("I don't know which is why you are gonna think if the
  best ways to do that and show me"); of the three shown she chose "B but the days are tabs", then "Ok" to it: a tab
  per day, each chest a row with its points, the expert's extra chests (Baldur) under every day.
- Reward rows (Roxanne, 29 Nov): "That will be considered a 7th label, and then I need that label and the gifts to start
  where ... the timeline starts. The rewards have to end when that line ends ... that space gets divided by 7 plus what
  you need left and right for the swapping when we have more than 6 gifts", "And this applies for both phone and PC",
  "maybe going a full tile to the right when we have less than 6 is too much, so move them only half a tile". On the
  computer the row has the same space on both sides ("we have more space padding on the right than on the left").
- Reward labels (Roxanne, 29 Nov): each as big as its slot allows, a different size for each if needed ("Can we set the
  width to make sure the label fits the tile space, even though that is a different size for them?"); a range stays on
  one line ("Make it small enough for that to fit 1 row"); no words on the left ("We are not gonna write sentences or
  full words on the left"), then "Yeah, they're okay" to: Own 10 as ×10, Defeat as L, Win as W, Loss as L, Loss or draw
  as L/D, Win Streak as WS, a tier change as its number alone.

## Packs and special events schedule

- Rewards written as text turned into pictures (Hero's Mission, Vision of Dawn, Wander Theater,
  Wild Brawl, SvS Castle Battle ranking): accepted, "Yes".

## Pack cards

- Events with ranking and point targets (Armament, Officer Project, Brothers in Arms): Rewards holds two tabs, Ranking then
  Target Points (Roxanne, 30 Nov: "Rewards / Ranking | target points"). The point targets are the minimum rewards, not
  the event's rewards ("You are confusing the daily chests, that have a threshold as the rewards when these events have
  ranking rewards, we want both"). The same for every event with ranking and point targets: Defeat nearby beasts, King of
  Icefield, Crazy Joe, Frostfire Mine ("Yes, all of them").

## The rewards standard, her requests in her words (27 Nov)

28. "let's establish a good number of max rewards per line, we need to show them all at the
    same size" (about Frostfire's rows wrapping 5 + 1)
29. "do it for phone and pc please"
30. "ok, but then, since the sizes are different, in width, the width of the rewards should
    match the width of the panel, to fit 6"
31. "200000 is 200k, we don't write big numbers on rewards like that"
32. "ok, i like this 6 works, can you make sure the rewards follow these rules, all of them, and
    send me the screens to go through them, but after we finish with tal, there's a lot left here"
33. "also, things like winning alliance/losing or drawing nee to be tabs, it's one or the other"
34. "if we have 4 per line they have no excuse to be bigger, it's the same 6 per line size and
    they all start at the same left coordinates, if we have rewards separated by if, if it's a win
    or a rank or a tier, we will show them in tabs / if we have tabs the line gets split into one
    or 6, and the word will be centered and the whole width of the section gets gihlighted"
35. "Legion members / WIN / LOSS / this is also acceptable"
36. "numbers can be written smarter / either use the k and m and so on"
37. "do the win loss thing i said"
38. (should point ranges be short?) "i already asked for it" / "000 and 999 give us no value" /
    "it can be <180k instead of 179999"
39. "What are you talking about? What did you make smaller? Because if it's the 6 pieces on a
    line, then I don't want that. If it's the 4 pieces, I want them to have the same size as the 6
    ones. So you calculate the height for rewards for width to fit 6, and that's what all rewards
    will use, except the ones that are like 2 by 2 or like 2 per row. Those are different."
40. "And in the last screenshot, it has to be like bigger than 2K, smaller than 20, bigger than
    20K, like bigger or equal with 20K, smaller than 42, and so on. So you put one on one row, the
    other one on the next."
41. "Much better, but I thought we had a solution for the tabs. Like, we do not want 2 rows of
    tabs, so it's tabs and then something else for tabs, but not the main tabs."
42. "Also, we're not consistent with where we're writing Legion members or combatants by personal
    points."
43. "Ok, just make them the same width, win and loss"
44. "all sub-tabs. Make them the same width, a little bigger than the biggest, and place them
    nicely in the center."
45. "To me, it feels like the rewards are getting smaller with every generation. Is this okay?"
46. "So if we have 35.7 now, I'm sure we can fit 36, even more. Like I like round numbers. We are
    gonna shrink the part for the text and we're gonna move it to the left a little. Then 31.7,
    that's like it's bad. And I don't think the rows wrapped like 5+1 because of the size of the
    image, but because of where the image started, meaning the text was too big on the left. Then
    if we have right now 49 and 59, then make them 50 and 60. I'm sure that can be done. And like
    just calculate it in a way that doing it like to fill the width will give you the 50 and 60
    result. So if that means moving the text a little to the left to make more room to gain 1
    pixel per image, that's fine. I'm convinced it fits."
47. "Okay, that's good. Now, fix the numbers too. See which one is the biggest and how big can it
    be and all of that. Make them fit." / "1, 2, 3 logos too."
48. (should Winter Siege's labels be 1 to 6?) "Yes, but the numbers are still tiny. What's wrong
    with them?"
49. "There is no way numbers don't fit in that width on the big monitor. Be serious."
50. "it's a little too close to rewards for my liking"
51. "you did not apply the tabs for showdown"
52. "merchant has to be separate from rewards because many events have one"
53. "including TAL, now that I think about it there's a shop for both types of tickets"
54. "search in guides ffs"
55. "no, they're not both done, I told you that WIN and LOSS can be on the left for those cases"
56. "Yes, we need these 2 shops too"
57. "you're missing rewards I assume, add them and I'll add the images later, that's how we worked
    so far" / "you don't add incomplete data cause you don't know what something is"
58. "I'm talking about the mithril, check the price again"
59. "ok, are you sure that's all, seems like there should be at least one more row for the
    ordinary shop"
60. (29 Nov night, replaces the second lines of 23, 24 and 28 Nov) "we should display the rewards on one row, like
    in game, and be able to scroll the rows, still show 6, but keep each on one row"
61. "Move the gifts more to the left a little, show 6 fully and dim on the start of the 7th"
62. "I don't like to fade a row on the left where the other rows are fully displayed, so I would fade if starting fron
    that point to the left"
63. "I see rewards that are still too big on some things, they should have the same sizes everywhere, to fit 6 fully,
    some of those renders are scary, also, chapter 1 is Ch. 1"
64. "Some of the fonts are huge too and idk why, the text from the gifts has to be the same everywhere too, same
    alignment, centered, use the 1,2,3 images for ranking rewards, what is happening with those?"
65. (one smaller size on each screen, or full size with ranges broken after the dash) "A of course, b is a problem"
66. (are Winter Siege's Stronghold Conquest rows 1 to 6 ranks, to get the 1, 2, 3 medals?) "No"
67. "Also fix ice fishing club sizes"
68. "The ice fishing club type of rewards are always gonna be 4 on 1 row so they can be bigger, the numbers in front
    too, it's a different type of rewards"
