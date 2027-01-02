# Work: in progress and waiting on Roxanne

Only what is open, a few lines each. Detail lives in notes/events, notes/pages and notes/standards; what was done is
in git log and notes/work-history.md (the old version of this file, kept in case it is needed).

## Now: results from her Drive screenshots (1 Jan 15:12: "What I want is to have results on the sites")
- Saved, results 141-145, all DVL: Championship 21-25 Dec (1st; the lane lost in rounds 2, 3 and 4 is not on the screens, the third is
  marked), Canyon 26 Dec (Legion 1 1st, Legion 2 2nd), Foundry 27 Dec (Legion 1 won, Legion 2 lost; legions by the mails' hour; the
  opponent's rewards of Legion 2 were not in the screenshots). SvS 2 Jan (result 140): prep days I-IV; day V waits until it ends.
- Canyon's results in the Canyon event itself, LIVE 1 Jan (her, 15:23: "make the fix for Canyon. It has to show the results itself too"):
  a tab per legion as Foundry's, the same card; its run date is the legions' battle day (resultRunDate, LEGION_EVENTS). Editing it keeps
  the members, totals and names, which the form does not ask.
- Championship 28 Dec - 1 Jan saved (1st, 15 points, 13 flags): lost only the middle lane in rounds 1 and 4. Which lane was lost is on the
  round's Replay (Battle Report), a tab per lane; the earlier runs (7, 14, 21 Dec) have the third marked without having seen it.
- DVL's Championship Stars: 27 in the game on 1 Jan 17:20, after the week of 28 Dec (her screenshot; the number on the trophy's base, not the
  five stars above it). The site had 5; set to 27.
- Result cards, LIVE 1 Jan (her, 17:05: "Let's fix the appearance first"): Canyon's MVP pictures stay in their place (they showed at full
  size); an open Members list makes only its own card taller (layOutInOrder; the phone stacks cards by their own height); alliance names on
  the podium and the MVPs' names are written smaller until they fit (fitNames).
- Older Canyon fights: none saved and no screenshots of them (site, screenshots branch and Drive searched 1 Jan; Foundry's, Showdown's and Winter
  Siege's came from her Battle Record screenshots of 13 Dec). She is reminded on Sun 24 Jan 11:00, after the Canyon of 23 Jan (her, 17:08).
- Asked, not answered: in the event, the legion is on the tab and again under the podium; remove the second one?
- Calendar, 21-27 Dec: no other DVL event of that week keeps results on the site. Frostdragon Tyrant (state, ended 22 Dec) has none recorded.
- The prep results are to be discussed with her next.

## Now: live SvS prep page, being discussed (1 Jan 17:27-17:50), nothing built
- Her: "we need to have all the points recorded, for players, their farms, alliances"; "since getting frosty means we see the results live, I would
  build a page to keep track of all of it", "everything about svs". She is getting Frosty (Whiteout Stats, $4 a month); results of the other events it or
  the free key gives (Officer Project, Armament Competition, King of Icefield, Brothers in Arms: top 100) are to be saved too.
- API (api.whiteoutstats.com docs, read 1 Jan): /states/{kid}/svs, /svs/scores (every 5 minutes), /svs/ranks?type=players|alliances&phase=overall|day_1..day_5
  &scope=pair&limit=200 (both states' top 200 together). Without Frosty: 403. /svs/history is free, past SvS only, exact days (7 Nov too).
- Her: the daily top 200s together have more players than the total's; people move for a day (TOP to CAT on beast day, some to DVL for troops) and
  their points must count for their own alliance. Every snapshot has each player's alliance at that moment, so a gain can be given to both.
- Her, 18:03: for a visitor's day, his points can be added to his own alliance but what to take from the other is not known. Day 5 at 16:01 UTC, 1 Jan (free page,
  top 200 of both states; its alliance tags): Tokemi Don in DVL 21,755,712; Feeds96 in DVL 9,973,416; L ELF 15,287,172 and ViVi 仙女姊姊要睡覺 20,369,904
  still shown in TOP. By our rosters, at 15:10 UTC L ELF went to DVL and 7 TOP players to RUU. DVL's roster of 31 Dec had Tokemi Don as its only visitor.
- Her, 18:04: on day 5 Tokemi Don "moved to dvl only for buffs and left, his points were not counted for DVL". So the alliance shown beside a player is not
  proof of where his points went: a visit counts only when his points rise while he is there, checked against the alliance's own total.
- Frosty is linked (1 Jan 18:24). SAVING since 18:3x (supabase/svs-prep-live.sql, applied): svs_prep_seasons, svs_prep_reads, svs_prep_points, closed to the
  site until the page is decided; the job svs-prep-live reads every 2 minutes, a line only when points or alliance change, each list until it is final.
  Her, 18:07: no counting of moved points "until we have all the data". 31 Dec is the day half of Tokemi Don's points went to DVL (her yes).
- Members below the top 200 (her, 1 Jan 22:08: "I want these stored as our members points, I'll try to get one before the event ends"):
  read from her two videos of the game's Personal Point Ranking, Current Alliance, all days together: dvl 64 accounts (20:50), DVL 95
  (22:05). In svs_prep_points, phase 0; lines without power are from the videos. Only the top 200 updates by itself, so these stay
  as in the video until her next one, before the prep ends (2 Jan 12:00). Only totals, no days. BDSMgranny_Norr_ = XXXmas_Terry, renamed.
- Her, 19:28: for this prep (SvS of 2 Jan) how much a visitor made in the alliance he visited cannot be known; say so, do not estimate it or ask players.
  Her, 19:27: points "don't count twice" in the game; the risk is ours, adding to one alliance without taking from the other. Not explained: every
  day our alliances added together have more than the state's score (31 Dec: 38M).
- Mockups sent 17:36 (live days and ranking in the event's Results), she said "Yes, but" a page. Asked: a player's own alliance = the one at prep's start?
- Her, 2 Jan 01:35: "an alliance and player ranking, which includes farm points, but at the percentages they count for prep"; "We need a page for it";
  "Not in the stupid card, state results". Mockup sent 01:5x: its own page in State, Results, Players and Alliances; waits for her yes, nothing built.
  Counted by furnace: FC4 and up all, FC2-FC3 half, lower none. Farms only as linked on the site (game_accounts); main and academy alliance as one.
  Other alliances below the top 200 are not known: "+" = at least. 92.8M of the difference has no known account yet.
- Her, 2 Jan 02:34: "the actual points and the under the farm total contribution"; 02:41: "all the views, per day, totals, as they are in the game,
  alliance and players ... a way to swap between the order based on mains and then mains with farms ... a shortcut for people to be able to add their
  farms to their profiles ... smart ... follow our style, just lists are basic". Second mockup sent: score and split bar, a strip All, I-V with each day's
  lead, your own block (place, days, farms, Add farm), Players and Alliances, All / #1458 / alliance as the game's filter, switch With farms (off: as in
  the game, farms on their own rows), podium by size, rows with a bar. Waits for her yes; nothing built.
- Her, 2 Jan 03:18: "We're wasting a lot of space on the left side": on the computer the score, days and own block are one band on top, the rankings
  under it over the whole width. 03:20: "CAT counts for top": CAT's 314,860,173 of day III is added to TOP (with top) when farms and academies are counted.
- Her, 2 Jan 03:22: "The day be day needs to have the points for each day, the - under, and the total the same, so all will go": days I-V show both
  states' points with the difference under, the total on top the same and tapped for all days, no All tile. 03:23: "The rank for the players should be
  without farms": opens by own points, the rank is always the game's, farms' total under; With farms only reorders. Alliances: With academy, CAT in TOP.
  The drawing: tools/render/mockups/svs-prep-page.py (and .css). Her yes 03:27, with bigger pictures on the podium.
- BUILT 2 Jan, pushed to PREVIEW (src/ui/svs-prep-page.ts, svs-prep-standings.ts, src/data/svs-prep-points.ts; a test). Opens from the Prep cell of the SvS in
  State, Results. WAITS FOR HER YES: supabase/svs-prep-page.sql (the page may read the points, members only; players' picture addresses kept). Until it is
  applied nothing shows on the preview. Tried on the real database and undone: nobody signed in gets nothing, a member 506 players, 56 alliances.
- Her, 2 Jan 03:43-03:49: "how is the scroll working on 2 columns?" (the built computer page breaks with Show all); "How is that a good idea?" (places left to
  right); "Look for actual solutions on the Internet"; "If anything we can have it by day and total". Mockup sent: on the computer one ranking, a column for
  the total and each day with the place and points, a tap on a column's head orders by it, own line under the heads, the heads stay (as CrossFit's
  leaderboard; NN/g: freeze the heads). REFUSED 03:56: "No, I still want the alliance scores, I just wanted a better use of space, now this is hard to read".
  Then sent: the approved design with its two player columns as Total and the picked day (the running one first), alliances beside them with Total / Day.
  Each goes straight down. REFUSED 04:01: "This has very little information".
- Her, 04:02: "When i asked for bigger pics i said nothing should change ... you made them bigger and shifted everything lower": on the phone the pictures sink
  into their steps, the lists start exactly where they did (tools/render/mockups/svs-prep-phone-bigger.css); the built page on the preview still has to get it.
- Sent 04:1x for the computer: four rankings on one screen (players Total and the day, alliances Total and the day), 17 places each, and the own place and
  farms per day in the days' tiles. Drawing: tools/render/mockups/svs-prep-four-lists.py. Waits for her yes, and so does supabase/svs-prep-page.sql.
  Her, 04:11: no space for #1, all higher, "too much empty blue, the pics can overlap with it more", "we should be able to pick the days", alliances on the
  left, her points not in the total's card, "we might consider that we want to keep the battle results here too". Redrawn so, with Preparation / Battle under
  the title; what the Battle part shows is hers to say (saved per SvS: who won, who held the castle and how long, the president).
  Her, 04:16: "Please make a analysis of how you utilise the space in that page, I need a competent critique"; 04:18, on the proposal: "Give it a go". Redrawn:
  the score biggest, days beside it and the only place to pick the day, one alliance list with Total and the day, players Total and the day, the number beside
  the name and the bar after it, DVL tinted, own place and points together. Drawing: tools/render/mockups/svs-prep-score-leads.py. Waits for her yes.
  Her, 04:26: "I like the top bar, I mentioned the battle and I still see no space for it / This is not really easy to read or even understand"; 04:27: "it's
  because how wide they are and because of how number are displayed on 2 rows". Redrawn: narrow lists, one line and one number each, columns Alliances (Total,
  the day under it), Players Total, Players the day, Battle (castle, holds, president; drawn with 5 Dec's numbers). Drawing: tools/render/mockups/svs-page-with-battle.py.
  Her, 04:31: "The podium is shit, that is not good design, why is 1st so bad?": the top 3 are now her own shields (results/podium-1..3, as on Championship and
  Canyon) with the face or logo inside, name and points under. Same drawing. Waits for her yes; the phone page would take the shields too, if she says so.
  Her, 04:34, on the shields: "this is a million times worse" (refused). Redrawn from real leaderboards: three steps that touch, with a lit top and only the place
  number on them, fading into the list; the person stands on the step with name and points under the picture, ring in the state's colour, 1st bigger with a crown.
  Her, 04:36: "Better, but that drawing does not match our style, it shouldn't be a literal podium": now three glass cards with the panels' light edge, in gold,
  silver and bronze, the picture over the card's top edge, place in the corner, 1st wider, higher and with the biggest number; no steps, no crown. Waits for her yes.
  Her, 04:40: "The points from the academies are hard to read or understand", "Farms too": no more "+619.8M". With the switch on there is one number, all added together,
  and who is in it stands beside the name ("DVL + dvl", "DVL + 7 farms"); off, only their own. Her own card: her points, and right under them the farms' points in full. Waits for her yes.
  Her, 04:45: "How is TOP + top the same as delivempire": every alliance is written the same way, its name, then its tags in their own column (TOP: TOP + top + CAT), also when
  name and tag are the same word. Waits for her yes.
  Her, 04:49: "Does run + x farms make sense?": farms belong to the player, so "+ 6 farms" stands by the name and the alliance's tag in its own column (top 3: a pill on the
  picture). The number counts only farms whose points are in the total shown (FC2 and up, with points that day). The drawing's script lists any texts that touch or leave their card. Waits for her yes.
  Her, 04:52: "The prep is not one day, it's a period": the head says Mon 28 Dec – Sat 2 Jan (the calendar's svs-prep run, spanDaysText). The built page on the preview still
  writes the battle's day (main.ts prepPointsMarkup, dateText): to change when the computer design is built.
  Her, 04:53: "Day 5 is not giving us the option to select the days", "I hope all lists scroll": Day I II III IV V over both day lists, the picked one lit as All / #1458 / DVL (one
  choice for the page; the days on top pick it too); each of the four lists scrolls by itself, no scrollbar, a fade at the end, top 3 and heads stay. Names too long for their place get
  smaller, never cut. Waits for her yes.
  Her, 04:59: "Not with farm. It's add farm(s) points": the switches say Add farm points, Add academy points. "DVL + dvl, is that the best we can do?": written as the farms,
  "DEVILEMPIRE + academy" (TOP: + academy + CAT), the tag in its column. 05:00: "The podium takes too much space and has too much empty space around": no podium: 1st one wide card
  (picture, name, big points), 2nd and 3rd side by side right under it. REFUSED 05:02.
  Her, 05:02: "we don't need the alliance list split in half, total is an option": one alliance list, Total I II III IV V over it. "No, I want the podium but drawn better": 2-1-3 in glass
  cards the picture fills, name, farms and points over its lower part, medal edge, place and tag in the corners, 1st only a little higher. REFUSED 05:03 ("No").
  Then: one connected glass podium (2-1-3, 1st raised), whole pictures with a medal ring standing half out of it, place in the corner, tag on the picture's edge, name, farms and points
  at the bottom. Waits for her yes.
  Her, 05:07: "No, I hate that all we can do is write +": no more "+ academy" / "+ 6 farms": the farms' own small pictures after the name, most points first (as many as fit,
  then a tile with how many in all), the academies' logos the same way (ruu and CAT have no logo: a tile with the tag); her card's farm points without the +. REFUSED 05:38.
  Her, 05:38: "Just write the tags instead of the logos of academies, no pics for the farms, it creates an extra row that's not necessary": tags side by side (DVL dvl, TOP top CAT) in
  the tag's place; nothing by the players for farms; the podium is two lines of text again. Waits for her yes.
  Her, 05:41: "Svs preparation is written there weirdly, the total numbers are slightly too big": SvS Preparation stands under the states' line, then the dates, all beside the picture;
  the total's numbers a step smaller. Waits for her yes.
  Her, 05:43: "The tag of the main alliance should be first with the name in a smaller font, then the academies, having them like this looks like we have 2 alliances": alliances are
  written tag (large, the side's colour), name (smaller), academies (small): "RUU name ruu"; a name that is only the tag again is not repeated (TOP top CAT). Waits for her yes.
  Her, 05:45: "Why are they doubled?" (a tile with the tag beside the tag): no pictures in the alliance list, tag, name, academies; logos on the podium only, and there an alliance
  without a logo has its tag in the picture's place and only the name under it. Waits for her yes.
  Her, 05:47: "DVL DEVILEMPIRE dvl / Does that make sense? Then for top?": the academies are not written any more, the switch Add academy points says it, as for the farms: DVL DEVILEMPIRE, TOP.
  CAT's day III points stay in TOP with the switch on. Waits for her yes.
  Her, 05:48: "Why are we writing the name but not the other tags included?": tags only, the main one large, the ones added to it small after it (DVL dvl, TOP top CAT), no names;
  on the podium an alliance without a logo has its state's number in the picture's place. Waits for her yes.
  Her, 05:50: "Fix it, put the names back, put the academis included in the points there": main tag large, the academies in the points small after it, then the name small, in columns:
  DVL dvl DEVILEMPIRE; TOP top CAT. Waits for her yes.
  Her, 05:52: "stop and think cause I'm tired of going in circles". ALL she said on the alliances, together: main tag first, name smaller, academies not beside the tag (looks like two
  alliances), but shown, no +, no logos for them, no extra row, nothing twice. So: tag and name on the left, the academies small right beside the points they are in; on the podium in the
  corner across from the place. HMB (no logo): its tag in the picture's place, its name under it. Waits for her yes.
  Her, 05:53: "If the academies are not included they should be in the ranking": with the switch off every academy and CAT (Meowwww) has its own place (drawn: svs-page-with-battle-switches-off.py).
  "At least say how many farms the players used to get the points": "6 farms" beside the points in the lists, on the podium on the picture's lower edge with the alliance in the corner.
  05:54: "Cat top and dvl can be under the main alliance, just don't screw everything because of it": on the podium a small line under the main tag, the podium's height unchanged. Waits for her yes.
  Her, 06:00: "There's not even a little space between lines": 4px between the rows of every list, 3px between the podium's lines (the podium 9px taller for it). Her yes 06:02: "Ok, build it"; 06:07: "Live".
- LIVE 2 Jan 06:11 (2db4bea5, then 02cc9aa9: CAT has its days as its total): the SvS preparation page, phone and computer (src/ui/svs-prep-page.ts, svs-prep-standings.ts, fit-names.ts). supabase/svs-prep-page.sql
  APPLIED 06:06. Both switches start off (her, 06:08). The Battle column shows once that SvS's battle is recorded in its result. No pictures are made up for #1550: the feed's are kept in svs_prep_pictures.
  Her, 06:10: "The daily breakdown for the days is stupid on the phone, you can use smaller fonts": the two states' points side by side over the bar, as on the computer, smaller. Drawn, waits for
  her yes: tools/render/mockups/svs-prep-phone-days.patch (git apply it on main).

## Now: training speed not typed counts as 202% (1 Jan)
- LIVE 1 Jan 15:10 (her, 31 Dec 21:44: "202 as a base for everyone who doesn't have it in"; 1 Jan 15:08: "let's push all of it on live"), preview
  too. countedAmounts in src/ui/svs-prep-plan.ts: none typed = 202, and less than 202 with T11 or T12 = 202; points then keep the "about" sign.
  The page reads only the person's own accounts' troops, so another player's tier comes from his plan.
- Exalted skills filled from a player's list, 1 Jan: data/captures/exalted-skills-list.md. 45 players with T12 still have none there.

## Now: the globe on the Training calculator (31 Dec evening)
- LIVE 31 Dec 20:15 (her, 19:24: "we need one option for globes buffs too, we should be able to set the level of the globe"; 20:13: "Yes, put
  it live"; branch globe-buff), preview has it too. Percentages from a guide, data/captures/svs-prep-buffs.md. Pictures of globes IV to VI missing: III is shown.
- LIVE 31 Dec 20:45 (her, 20:38: "Ok, fix it"; branch training-estimate): the "about" estimate of Training uses the calculator's own speed
  (speedOf), so it counts Advanced Training and respects every switch. It gives the same as Train with all the speedups.
- Being discussed (her, 20:38: "can someone only have 60% training speed? Could we calculate it for them?"): this preparation only 3 of the 16 with
  training speedups typed a training speed; an empty one counts as 0. Trainer Tools I to VII, from a guide, sum to 202.2%.
- SvS points checked with her screenshots of all 5 days (31 Dec): the calculator's are right. The list in wostools-daily-brief.json is old for
  charms (now Secret 90,000, Guide and Design 2,800) and Chief Gear (Lunar Amber 14,400, Design Plan 1,440, Polishing Solution 288,
  50 Hardened Alloy 144): asked if the notes should have them, no answer yet.

## Now: R4s set a player's alliance, whole profiles on a computer, the export's text (29 Dec evening)
- LIVE 29 Dec 22:31 (her: "put both of them on live"; branch set-player-alliance), preview has it too: Edit under the alliance's logo on a profile (R4s and
  admins), a small panel under it: the 4 main alliances and More, one tap saves. The card says "now in X" while the game
  has the player elsewhere. On a computer a tapped player's profile is a wide card laid out as the own page, with Player
  (time zone, birthday, languages, preferred times; the birthday from player_birthdays when not set by the player). Phone
  and Invites' side card: as before, without Player. Hero names in the phone's card now fit (they were cut).
- Database DONE on live (supabase/set-player-alliance.sql, her yes 21:46 and 21:52), tried undone first: set_by holds the
  alliance until the game shows the player there again or an R4 sets another; leaving the state ends it.
- Only the site's own alliance changes; Members lists still come from the game's rosters.
- Export, available slots as text: start times only, a dot between, 4 to a row (she tried 5 in the game: it wraps). LIVE
  29 Dec 22:31 (branch available-start-times).
- R4 roles matched to the game 29 Dec (22 people; Tokemi Don to TOP, CHiKA's taken away, four added). R4s adding names to the invite
  list: tried as each of them, works.
- Admin > Compare opens for every R4 too: LIVE 30 Dec 11:04 (her, 10:58 and "Live"). Database done (supabase/compare-states.sql,
  compares_states()). R4s see the Admin tab with Compare alone; the pair of states is still one for everyone.
- New Year: LIVE 31 Dec (her, 13:55: "Push it to the live"), dates in the database (sp-new-year-yearly, confirmed for 2026). Facts from her
  screenshots of the event; from guides only: what the five shop chests hold, the names Echoes of Time and Flyaway. Every chest on the site
  opens the custom packs' pop-up of tiles.

## Now: New Year (her, 29 Dec 17:23: "we need to build the new year's event") - branch new-year-event, NOT on preview, NOT live
- On the festival base: New Year's Prelude (pass), Silverfrost Shop (shop, also standalone; the old silver-shell event). New in
  the base: a shop with milestones. Facts and sources: data/captures/new-year.md. Opens 31 Dec 00:00 UTC.
- Tabs: Timeline, Prelude (track, missions), Silverfrost Shop (milestones, 31 items, chest chances in the "i"), Packs (Silver Shell,
  Dawn Rhythm, Dawn Symphony). Base changed: a festival with no main game shows its whole-length parts on the timeline.
- On the same branch: every odd pack with gems shows them above the limit (Kasia, Dawn Market, Exclusive Gear, Chief Stamina, Harvests
  change with it), weight 700.
- Not in the database yet: the yearly schedule (sp-new-year-yearly, on:new-years-eve, 5 days) and 2026's confirmed run. At release.
- All pictures are in (29 Dec 18:15), no "?" left. WAITS ON HER: preview or live.
- Levels from 1,000 are estimated: check on 31 Dec. Two purple books: her pictures and WoSTools name them the other way round; the track
  shows them as the game's picture does (swords at 600, flag at 800). Which name is right: to see in the game.

## Now: no flicker, one fox. On the live site and the preview, 29 Dec (her 10:19, Tif's two videos)
- Coming back: the page is drawn again only when what was read changed (main.ts putPage, drawQuietly), and pictures already on
  the screen are kept when it is. The phone's band is drawn in the page (.bar-cutout), not a picture swapped on each swipe.
- The open section's cutout lies in the row of sections itself (drawCutoutInRow), so it moves with the name (her, 10:35); the
  sections fade at the row's edges one by one (fadeSections). Live 29 Dec 16:45, her yes. Not checked on an iPhone.
- The loading fox: from the first moment until the page is there, no fade (her 10:20). The other fox is taken to be the app's
  icon Android shows while opening the installed app; WAITS ON HER to say whether that is the one. Not checked on an iPhone.

## One way of editing for every plan page - live 28 Dec 23:30
SvS Plan, Map, Rules; Tyrant instructions, setups, map: status and Edit, then Cancel, Save, Publish or Unpublish
(notes/standards/editing.md). Tried on the real database, undone: admin and battle manager can start, publish and
unpublish; an R4 without a battle role cannot, as before. AT RELEASE: share her private versions of 2 Jan
(battle_drafts 17 plan and 23 map: is_shared = true), or the other planners do not see them. Fortress season keeps its
own drafts until discussed.
Next, her 13:55: think about the map's Players and Areas ("maybe we want to think about that one a little bit"); the
view of the battle Plan and Formations has to be fixed, a bit later. Tyrant's "+ Setup"
stays (her, 14:00: nothing she made before is removed unless she is sure), at the left under the cards.

## Now: the site's own store of players' photos. Database part DONE 27 Dec 20:00; the pages are on the PREVIEW only (07cd2cfb, branch photo-store), NOT live: waits on her look
Her, 19:52: "Do we depend on what some other site is showing instead of requesting it, getting it, storing it ourselves,
and then only changing it when a new one shows up? Players also can store 4 different photos and swap between them very
fast, so I think we should do the same"; 19:55: "Then add the player photos too."
- Database (supabase/player-pictures.sql, migration player_pictures_store): player_pictures (address, the picture
  itself), player_picture_seen (who has had which), player_picture_failures; admin_tools.keep_pictures() notes who has
  which picture and fetches the ones not held (only the game's picture server and Whiteout Stats' default pictures);
  the cron job player-pictures runs it every minute, 30 at most. Nothing is ever removed. First fill: all 663 pictures
  of the 802 players, 20 MB, no failures.
- public.photo(address) hands a picture over as a picture to anyone (GET .../rest/v1/rpc/photo?address=...&apikey=...,
  the "*/*" type). Exact picture: kept by the browser for a year. A new address not held yet: the last picture held of
  that player, kept five minutes. Checked from the database with a plain GET: 200, image/png, the same bytes, and the
  permission a page needs to draw it.
- Pages (preview only): pictureAddress() in src/ui/broken-picture.ts gives the store's address for every player photo;
  should the store not have it, the watcher asks the picture's own address, then once more, then the stand-in. The
  export draws straight from the store (the fetch function player_picture() of the same day is no longer called; it
  is still in the database). Sign-in keeps the picture's own address.
- Tried: the store's answer from the database; the page's loading on a small test page with a held photo, a new one
  not held (falls back to the game server) and a default one. NOT tried: the real preview in a browser, her phone.
- To release: merge photo-store into main on her word, then preview again.

## Now: two fixes released together 27 Dec 19:36 (her, 19:31: "let's make the fixes here and release them when we have more than one"), preview has them too
From now in this work: fixes are gathered and released when there is more than one, not one by one.
- All photos (her, 19:29: "I want all the photos correctly"): the game's default pictures come from Whiteout Stats as a
  path on its own site (/assets/icons/hero_headpic_N.png, lord_man_pic_N.png, lord_woman_pic_N.png; 164 of the state's
  676 players). pictureAddress() in src/ui/broken-picture.ts writes them whole (https://api.whiteoutstats.com + path;
  checked: answers 200) for every photo the site draws and at sign-in; player_picture() lets that site's
  /assets/icons/ pictures through for the export (migration player_picture_default_pictures; tried as an R4).
- The Export preview keeps its place when Copy, Download or a choice is tapped (her: "the pop-up jumps at the top"):
  .sp-export-view is one of main.ts's KEPT_BOXES, named by its day so another day starts at its top. Tried locally.
- Not checked on the real site or her phone.
- WAITS ON HER: the text of the available slots. Four to a line with spaces is "not good enough for the text" (19:33).
  Either a dot between them, grouped so a group fits one row in the game, or one to a row with a dot in front; she has
  not decided and is testing how many characters and new lines a message in the game takes. Her rule for every text
  exported for the game: it fits one message or two, and where it is split, it is split in the right place. Change
  nothing in the text until she gives the limits.
  The limits, from her (27 Dec 20:04, counted on her own paste; 19:50 for the lines): a message in the game takes 512
  characters and 11 new lines. (My 494 was a miscount.) Still open: how many characters fit on one row of the game's
  chat before it wraps, and which of the two shapes she picks.
  Her photo of the 512 letters in the game's chat (27 Dec 20:07): 36 letters to a row (14 full rows and 8), the game
  wraps by itself. The font is not fixed-width and digits are wider than letters; the photo has no time slots, so how
  many slots fit a row is not known yet (three looks at the edge, two fit). Asked her for one message of slots.
  Her photo of six slots with a dot between, sent as one line (27 Dec 20:10): the game wraps at a space and never cuts
  a slot; two slots fit a row, the dot stays at the end of the row. So the live text (four to a line) wraps in the
  game. Waiting on her choice of shape; nothing changed.

## Now: Export draws the players' own photos; the loading fox. RELEASED to the live site 27 Dec 19:26 (her "Yes"), 0c25512e, preview has it too
- Why it showed letters: the game's picture server (gof-formal-avatar.akamaized.net) sends a picture without the
  permission a browser needs to draw it into a downloadable image (checked: no Access-Control-Allow-Origin). So the
  database fetches it: public.player_picture(address) returns a data address; only for manages_preparation(), only
  that server's addresses (migration player_picture_for_export; tried as an R4: got it; another site: nothing; a
  player with no role and not signed in: refused). The page asks through playerPictureForExport (src/data/svs-prep.ts),
  one fetch per address a visit; exportPicture takes it as its photo fetcher. Where none comes within 8 s, the letter.
- Her rule (19:20): "For anything that takes a bit, you put the loading fox." src/ui/loading-fox.ts (loadingFox(), look
  in shell.css, movements from index.html). In Export it stands where the pictures will be until they are drawn.
- Seen, not asked: 164 of the state's 676 players have the game's default picture, written as a path on the API's own
  site (/assets/icons/hero_headpic_....png). The site asks its own address for it, which fails, so they show the
  broken-picture stand-in everywhere.
- Checked: the database function on the real database; the drawing with a made-up photo and with none (a small test
  page); the fox's place in a local render. NOT checked: the real site with real photos, her phone.

## Now: Export fixes from her phone, RELEASED to the live site 27 Dec 19:07 (bugs she reported on live), 0498c7e3, preview has it too
- Available slots: every free half hour is its own slot, four in a row in the picture and four to a line in the text;
  they are never joined into a stretch (a free day was one tile "00:00-24:00"; her: "why do I have open spots, only
  one?", "the data is not correct"). ExportList.freeSlots; tests updated.
- The page holds still behind a Preparation pop-up (touchmove on .sp-pop, in svs-prep.ts; what scrolls inside still
  scrolls). For every .sp-pop, not only Export.
- No flash of the picture's text with a broken-picture mark when Export opens: the picture's place is kept
  (exportPictureSize) and it stays hidden until drawn; every tab's pictures are made at opening.
- The preview keeps both lists, reserved then available (her, 19:02: "It's fine as long as you don't merge them when
  you export them"). Each export is its own text and its own picture.
- Mr Boombastic's photo (her, 19:00 and 19:13: "If whatever we get is broken, we use the last thing that we had that
  wasn't broken"): his address had not changed since 21 Dec and the game's picture server answered 200 for it
  (admin_tools.http_head), so the data was fine. The site's own rule was the bug: one failed load marked the address
  broken until the app was reloaded. Fixed 27 Dec 19:20, live: a failed photo is tried once more after 1.5 s, and after
  two failures again on a drawing 30 s later (src/ui/broken-picture.ts). Tried locally with photos that fail once,
  twice and always. Not done: keeping the old address when the game gives a new one that does not load (the old
  addresses are in game_daily_copies).
- Checked on local renders only (phone size): the opening moment, the slots, the copied text, a made-up touch on the
  pop-up and on the scrolling preview. Not on her phone.

## Now: Preparation is run by the R4s too, RELEASED to the live site 27 Dec 18:24 (her: "All our R4s should be able to see that from all alliances. Fix that right now"; "all are for the R4s"), 25cb1420, preview has it too
Everything admins had on Preparation (Confirm, Remove, Reject, Add appointment, the gear, the copy icon, Export) is now
for managesPreparation(person) (src/data/auth.ts): admins, state managers, battle managers and alliance managers of any
alliance, the same people as plansForts. Database: manages_preparation() and the rules on svs_prep_settings,
svs_prep_applications, svs_prep_confirmed, svs_prep_rejected and player_inbox (insert) use it (migration
svs_prep_for_r4s, her "Yes" 18:22; tried first as each role and undone: the five roles yes; map keeper, state comparer
and a player with no role refused). An R4 on the site is someone given the alliance manager role (5 people on 27 Dec).
- 27 Dec 18:50, her "Fix these 2": a cancelled spot now tells everyone who runs Preparation, once, on their main
  account (tell_admins_spot_cancelled, migration svs_prep_cancelled_tells_r4s; 7 people that day). NOT tried on the
  real database first: her app could not show the database's question about the trial (it deletes a test spot), so it
  was applied without it, on her word; only read back afterwards.
- R4s with no role: she chose "By admin", not automatic from the game's rank (the site cannot prove an in-game ID is
  the person's), and "Only top4 r4s". Given 27 Dec: alliance manager, for their own alliance, to the 14 signed-in
  accounts whose main is R4 in DVL, TOP, SKY or RUU (8, 3, 1, 2); not ARS's R4. Later R4s get it from Admin.
- The Battle and Rules tabs: opened to players 28 Dec (see above).
- The database's confirmation questions (anything with a delete or drop) cannot be shown in her phone app: they time
  out after two minutes or are cancelled at once. Say so instead of resending.
- Not checked: signed in as a real R4 in a browser.

## Now: Preparation, copy an ID and Export, RELEASED to the live site 27 Dec 17:53 (her word: "Push the rest on the live"), b2541087, preview has it too
For admins only. A confirmed spot has Transfers' copy icon (copies the ID, no toast). Export (controls row on a
computer, end of the day tabs on a phone) opens a pop-up: the page's days as tabs plus All days (the merged list), the
preview (the reserved slots' picture, then the available slots'; each is the very picture that is downloaded), then
Copy and Download, each opening Reserved slots / Available slots right under it and acting at once. Code:
src/ui/svs-prep-export.ts (ExportList, exportText, exportPicture), exportPop in svs-prep.ts; tests/svs-prep-export.test.ts
runs in the build. Checked on local renders at phone and laptop sizes only: not on a real phone (share sheet), not with
real players' pictures in the image.
- WAITS ON HER: the logo. She wants one logo: 1458 DRAWN in the fox's brush strokes (thick and thin, flowing, never a
  font), as tall as the fox, then the fox logo that already has STATE HUB in it (public/icons/logo-colour-light.svg;
  not STATE HUB typed beside it). My brushed digits were refused ("two different worlds"); she said stop, "we'll figure
  out the logo later". She has the logo as a 3000 px transparent PNG. The export foot keeps the fox, 1458 in the fox's
  colours (her "Yes, do that", 17:10) and STATE HUB until then.
- Not asked, seen: the list head says "6 of 5 confirmed" when one player holds two spots.
- The pop-up's choices took 14 wrong versions (notes/mistakes.md, 27 Dec): what is taken is part of the action.

## Now: Records with everyone and their status, Details fixed, RELEASED to the live site 27 Dec (her word: "Live")

The site now saves Transferred by itself when a player on the current transfer's list is read in 1458
(admin_tools.copy_invite_game, tried on the real database and undone, then on, 27 Dec).

## Now: editing the times on the alliance page, RELEASED to the live site 27 Dec (her word: "Yes, on the live, all the fixes")

Tried on the real database and undone: owner, admin and DVL's R4 can change, add and remove; TOP's R4 cannot touch DVL's.
Open: whether Mercenaries come every 3 or 4 weeks in 1458; ask her on 16 Jan (data/captures/mercenary-prestige.md).

## Now: signing in with an in-game ID and a password, RELEASED to the live site 26 Dec 10:15 (her word: "I want it live")

With it: a result saved once and one per event, date, alliance and legion (supabase/one-result-per-event.sql); the fox while the
page loads (index.html; public/icons/fox-loading.webp). What the login is: notes/what-this-is.md, "Signing in". The test login is
deleted. Not tried by a person yet: the whole Sign up on a real phone, "Save as picture" on a phone.
- RELEASED 26 Dec 10:45 to both sites (her word: "Both"): Google and Discord connected to a password account, on the profile
  (src/ui/connect-login.ts). Tried on the real server up to Discord's and Google's own page; the way back not yet by a person.
- RELEASED 28 Dec 03:27 (her word: "Live"): the two logos for every login, not only a password one. The five empty second
  accounts are deleted (28 Dec, checked). Still to do by them: zCal, Tif, Boom and Zike add Google, Vivi adds Discord.
- RELEASED 28 Dec 05:07 (her word: "Live"): Battle and Rules open for players from when the SvS attendance is asked until the
  castle ends (withAttendance in shell.ts; accounts under 100M or furnace 30 get Rules only); tabs on any page come closer
  together when that makes all of them fit (fitTabs in main.ts), the letters never shrink. Nothing is published for the
  2 Jan SvS yet: players see "No rules yet." and "No plan yet."
- RELEASED 28 Dec: SvS Battle > Plan on a phone, the lock by Private and the Edit icon drawn again (a bug she reported live;
  the lock since lock C, Edit from before 13 Dec: their colours lay in the computer's hidden drafts bar).
- RELEASED 28 Dec ~06:20 (a bug she reported live: "I can't add an area. On the phone at least"): Rules > map on a phone, the
  areas' tools open right above the map, under Players | Areas; before, above the draft's row. Her phone had sent no area at
  all, so + Area was most likely not found; adding one worked in the test before and after. She confirmed it works (28 Dec 12:56).
- RELEASED 28 Dec 05:55 (her: "For now yes, but we'll be fixing it later"): the Plan on a phone closer together, names whole.
  She comes back to this page. Seen: on a computer four leads in one wave still have their names cut.
- Waiting on her, one by one: the inbox mockup (fuller messages, full page on the phone); joining two logins, branch
  join-logins, built and its database part run and tried (supabase/join-logins.sql), not on the preview or live.
- Seen, not touched: Add character is a narrow strip on a computer for someone with no player yet.
- Birthdays by player ID, also for players without a login: table player_birthdays (supabase/player-birthdays.sql, 28 Dec, her yes),
  131 from the "Birthdays" sheet. Left out: Titou_ (Boom has that account now) and 154532708 (two names, two dates; asked her).
  Nothing on the site reads it yet: the birthday calendar will, with the profile's own birthday first.
- Known and accepted by her (26 Dec 09:57, "it is what it is"): signing up with a 1458 ID shows what the state's players see.

## Now: SvS Preparation, the calculator (25 Dec), on the PREVIEW (pushed 20:15 on her word; nothing live; git ls-remote origin preview for the commit)

RELEASED to the live site 26 Dec 02:08 (her word: "Yes."): main and preview are both 62034cff. In it: the phone's
calculator line shows Training's estimate (it read 0 with nothing planned); the phone list goes down to 8px from the
foot of the screen; Best ranks a plan worth under 0.7 of the stockpile's estimate by the stockpile (PARTIAL_PLAN,
Section.estimate; rough numbers marked with the approximately sign and "estimate", exact ones "points"); no
Cancel/Confirm on any level picker, so an upgrade let go by pressing its level again stays let go; what an applicant
has is one row on a computer. Open: she reported being able to pick "downgrades"; not reproduced (the upgrade picker
only offers higher levels, a level now over the target clears it); waiting for which building or research.

RELEASED to the live site 26 Dec 00:47 (her word: "Yes, everything"): main and preview are both e00eac63. In it:
an opened spot keeps its height in the phone's list (it was drawn over the next rows after the 00:06 list fix); one
site-wide rule lifts the pop-up being typed in to just above the phone's keyboard (src/ui/keyboard-lift.ts; tested
only with a simulated keyboard, the flicker she saw is unconfirmed); a rough estimate counts speedups too, 30 points a
minute, the general ones once for Construction and Research and again for Training; tree titles on their tree's
middle line; Set max, small, right of each tree's title, per tab, first setup only (shows while nothing under the tab
is set); Back closes what is open over Preparation, the top one first (backLevel/prepOpenLayers); a name breaks at its
space (hers is a no-break space) or underscore; the picture and name centred in the phone's stockpile panel.
Not done, she has not asked: the calculator's own tabs as Back steps; an open app noticing a new release by itself.

RELEASED to the live site 26 Dec 00:16 (her word: "Yes, push it to live"): main and preview are both ac7643e0. Since
23:27, each on her word: (25 Dec 23:59) SvS shows players Preparation only, every signed-in one, the limited view
included (shell.ts: preparation forLimited; side-by-side, battle, battle-map adminOnly until she says when each shows);
(26 Dec 00:06) the buildings keep their scroll place when a level is picked (KEPT_BOXES) and the phone list scrolls
inside its card with whole spots; (00:16) the research trees keep their place, All MAX per research kind with Undo
(beside the tabs on a computer, in the tree's top-left corner on a phone), no Cancel/Confirm on the "level now" pickers,
and a buff with everything at its last level counts exactly 0 (nothingLeft in svs-prep-plan.ts). Pushes to live need
her yes in the chat each time: the session's safety check blocks them otherwise.

RELEASED to the live site 25 Dec 23:27 (her word, 23:26: "Live"): main and preview are both 3379c6b8. The warning on
cancelling upgrades: an orange "Warning" icon button in the calculator's head (Construction and Research; the mark alone
on a phone, in the opened calculator); pressed, an orange pop-up "Cancelling an upgrade takes its points back" with the
game's rule in the site's words (CANCEL_RULE in svs-prep.ts; the game's update of 21 Dec 2026, patch notes point 27,
read on whiteoutsurvival.wiki/sneak-peek/121935948en). The full official paragraph is not copied into the site.

RELEASED to the live site 25 Dec 22:55 (her word, 22:54: "Live"): main and preview are both 3c5f70fd. First on
the preview 22:48: (1) Details for R4s: a button under what an applicant has, when he planned something in the day's
calculators; it opens his calculator as he filled it (detailsPop in svs-prep.ts), read only, the size of the page's
calculator, full screen on a phone. Tested only locally with a made-up plan. (2) Inbox words for kind prep-cancelled
("<name> cancelled"). The database part IS applied (migration svs_prep_cancelled_tells_admins, supabase/svs-prep.sql):
a player deleting his own confirmed spot writes a notice to every admin's main account; tested in a rolled-back
transaction (2 admins, 2 notices). Two guide pictures for Discord were made in the chat (text left and right): R4s (with Details) and players (apply, calculator).

RELEASED to the live site 25 Dec 22:25 (her word, 22:09: "Release it"): main and preview are both 9ba9d6b7. Preparation
and the bug reports are live. The Map, the Hive and Skills were NOT released: they are marked previewOnly in shell.ts
and show on the preview only; when she releases them, take the mark off. Checked on the live site in her Chrome after
the build: Preparation loads, no console errors, two lists, nothing overflowing, no Map/Hive/Skills tab, State, My
alliance, Calendar and Fortress open. Not checked live: a real phone, a report from a non-admin account.
She asked for a message explaining the page to the R4s; three drafts were poor (a feature list, invented "don't touch
the gear", "ladybird"); the fourth is a start-to-finish workflow with one example. In an opened spot the estimate does
not say whether it is rough (stockpile only) or exact (planned in the calculator).

Pushed 22:15 (1db8fefc, preview), on her "just fix what I said already": three lists use the PHONE'S skill layout
(tiles in one row, speed line under; the phone's rules written again for .lists-three at the end of svs-prep.css);
a phone list has one line per spot (names beside the time, as many as fit whole, then +N); Exalted pieces stay on show
while one is only planned (the tree shows by itself once all five are at their last level).
ASKED BY HER AND STILL NOT THERE (told her 22:15): troop resource cost on Training (20:03; T12 base costs not known);
the "set your buffs" notice a week before and showing the page to everyone only once the buffs are set (18:41);
testing in her real browser (only one pass, 19:40); from earlier today: More buildings, Exalted requirements between
researches, carrying a player's numbers to the next preparation.

21:58 she could not keep up with the questions ("I can't follow, I don't even know what you are asking"). PARKED, do not
raise again until she does: the phone list one-line mock-up; Exalted pieces staying on show while one is planned; troop
cost on Training; a notice when a rejected player is added back; the phone's skill tiles for three lists (her idea,
21:55; the open point was the full-width speed line); hiding the page until the buffs are set; the "set your buffs"
notice. Pushed 22:05 (80ab0523, preview): Apply and Add player are the site's own button with its plus (SPOT_PLUS, its
colours defined once on the page), both on an opened free spot; "+1" is a small dim mark. What she needs now: look at
the preview and say release, or say what is wrong. One thing at a time.

Pushed 21:50-22:00 (d8f64f02, preview), her 21:33-21:43: a skill's name and bonus are a pair centred beside its picture
(switch or level top right); three lists: Research and Training skills on the four columns; the phone top bar stays on
one row with the bug button and a long name; the stockpile folded is one line, each amount short beside its small
picture; the phone's calculator line IS the button ("Go to calculator", the blue of chosen buttons, tap anywhere). She
REFUSED boxes inside the panel and arrows there (21:42-21:43): never add a panel inside a panel, or arrows, to say
"tappable".
WAITS FOR HER WORD: the phone list "very wide and empty" (she does not want two columns: "fix that one column"); a
mock-up with one line per spot (names beside the time) was sent, NOT built; Exalted pieces staying on show while one
is only planned.

Pushed 21:30-21:45 (preview), her 21:13-21:28: BUG REPORTS ARE TICKETS (her: "Build the ticket too"): tables bug_reports
and bug_report_messages (supabase/bug-reports.sql, applied), src/ui/bug-report.ts + src/data/bug-reports.ts; the top
bar button is her bug picture alone (public/images/site/report-a-bug.png, "Report a bug" on hover), with a mark when a
report waits; it opens the reports as cards (Open / Fixed), a new report, and a report's thread; admins set New / In
progress / Fixed; the sender gets an inbox notice when an admin writes and when it is fixed (pressing it opens the
report). Lists: spots fill the list exactly (fitLists sets --spot-h; no gap over the first spot, none under the last, no
snapping: snapping made the last spot jump). Advanced Training on by default (noAdvancedTraining). Research tabs close
under the skills; a skill's level has no Confirm (press away keeps it); the speed box stops at 999.9; three lists:
what a skill gives wraps so the row stays in the panel.
OPEN: her saved plan has Infantry: Exalted Armament 0 -> MAX, so Exalted shows 1; she could not see it because a troop
whose five pieces are at or planned to their last level shows its tree, not its pieces (told her; waits for her word).

Pushed 21:10-21:25 (1b241e60, preview), her 21:05-21:11: a building card has three centred looks (nothing planned:
larger picture; planned: the settled card; maxed: blue) and moves from one to the other (CARD_WAS / .turn); your own
comment in an opened spot is pressed to change it; the rejection comment is KEPT (svs_prep_rejected.reason, applied
with her yes) and shown under the rejected player; Report a bug is a button in the TOP BAR of every page (not in the
menu: "it has to be visible"), src/ui/bug-report.ts, sends a player_inbox row (kind bug-report, player_id owner) shown
in the owner's inbox.
Still to do: test on the real preview (reject sent, add back, add player saved, comment, account swap); phone lists
still end on a cut spot (spots there are of different heights).

Pushed 21:03 (b213e444, preview), her 20:45-20:58: NO CUTS: the building cards' box shows whole rows only (.sp-bscroll,
--fit/--rows, stops on a row) and every list shows whole spots only (fitLists); the building card is the settled
two-list card at every number of lists (picture 3.25rem, never scaled up; do not change it again); Construction for
two AND three lists stands on the same four columns: skills, the speed card (one column, beside the two skill rows)
and the buildings; four lists or more on a computer are shown by day with the phone's day tabs (the four-list left
column and tools/css/four-lists.py are gone).
STILL TO DO from her 20:45: tap (phone) / double click (computer) on your own comment edits it; keep the rejection
comment in the database (she said "Keep the rejection comment because that is needed": add the reason column and
write it); test on the real preview: reject sent, add back, add player saved, comment, account swap; propose a
"Report a bug" button, generic for the site, that sends her a message (mockup first).

Pushed 20:40 (5be330cf, preview), her 20:15-20:37 review: four lists keep the calculator OPEN IN THE LEFT COLUMN in the
phone's formatting (not a pop-up; rules written by tools/css/four-lists.py, run it after any phone rule of the left
panel changes), Train and Promote both fit there; the building cards' grid sits in .sp-bscroll so every card is one
height; cards one colour at every width (--card-on / --card-off, a little see-through); on a computer with two or three
lists the trees are as tall as their panel (--uy; not the Exalted wheel) and the cost stands under a planned upgrade
(COST.under, every tree's lay() gives the room), on the pointer no more there; a research's pop-up: the tree waits for
Confirm, six levels or fewer in rows of three, picture at its tree size; Cancel/Confirm small in every pop-up; Apply
opens the comment pop-up at once (every Apply, that day's comment in it); pop-ups close each other; days boxes fit
9,999; "1M" not "1000K". Checked with fit.py at 1280/1491/1864/2560 for 2, 3 and 4 lists: nothing cut or outside.

Her 18:37-18:49 messages, built and pushed: the arrows between the Exalted pieces are marks turned along their way,
faint to strong, from one piece's edge to the stud on the next (arrowsBetween in piecesShape; TreeMark); no picture is
dimmed, grey lines and the lock say what is closed; an upgrade's cost shows on hover and in the "Upgrade to" picker, not
under the research; Preparation is SvS's first tab, and for players the other tabs come by where the week is
(svsHiddenTabs in main.ts: before the preparation only Preparation; once it started Battle and Rules, and Side by side
once the opponent is set; admins keep all); today's list has a border and is the one a phone opens on; building cards
are on their middle line (levels as "now -> to"), the maxed one bigger with MAXED and "Total cost"; a skill's whole
card is pressed and its level is picked in the site's picker (pop kind 'skill'); the speed card is a label.
18:55: no browser list is left on the page (Training's promote/train and tiers, the Add appointment time: pop kind
'tier', prep.adding.time); the maxed building has a small "Maxed" and its whole card opens its levels.
19:08: MAX is written on a maxed building's picture and its card is as short as the others; Training is cards in the
buildings' style (sp-bcard building troop; .sp-way for promote or train), new rows start from the picked account's own
tier (PrepSource.tier, from the game read; when no read is there it still falls to the highest tier); the Add
appointment time is a centred scrolling list of from-to times. Training's cost is a later step (her word).
19:15-19:16: a level chip is one box on a computer too (.sp-set-box > .sp-level has no background of its own); MAX is
a tiny pill at the right of the maxed building's picture; New appointment has its title, the preparation's pop-up look
and the time on one line that opens the list of free times (prep.adding.times); her transparent pictures for the speeds
are in public/images/form (construction-speed.png, research-speed.png; cropped to their content and made 512 px, not
cut). Training's two panels: she said they make no sense; asked her whether it becomes one panel, NOT rebuilt yet.
19:19-19:31: an opened spot nobody applied for keeps its size; Training is ONE panel with one Promote and one Train
(the Add training button is gone once both are there; only an extra row saved before has a cross) and the chief order
Advanced Training (+20% training speed, data/captures/svs-prep-buffs.md); a skill's level is a chip, "Lv. ?" until set;
stockpile pictures no longer lift on hover or focus (they jumped at every key, because the page is drawn again while
typing) and a stockpile box takes at most 9,999 days or 999,999 items (STOCK_MOST; the limit's size was my choice, she
asked for a limit); the speed card on the one line of skills is a grid with its picture at the left; .sp-backdrop no
longer dims. Power: the captured list of point actions (wostools-daily-brief.json, a guide) has none for building,
research or troop power on any of the five days; told her.
Tested on the real preview in her Chrome (1491 x 766): apply, its toast, withdraw, an empty spot opened, a confirmed
spot opened, the building / research / skill pickers and Cancel, confirm with Undo, the reject pop-up (cancelled), the
inbox, New appointment (opened, not saved), the settings (opened, not changed); no errors in the console; her data left
as it was. NOT tested there: a reject sent, add back, a player added, a comment, the account swap, and the phone layout
(her Chrome window cannot be made narrow; the phone is checked in the local renders only).
19:41-19:44: a skill's switch or level is at the top of its card on every card (the text starts at the top, the control
at the right end of the name's line); Promote and Train are TWO cards built as the buildings' are, with the three troop
pictures of the tier (the site's rule for a troop's picture: 12 exalted, 11 helios); her single helmet is Training
speed's picture; the one line of skills fits on Research and Training (tools: /tmp checks are gone with the chat, the
check is: no child of .sp-buffs ends right of it, at 1491, 1864 and 2560). She does not like Training yet ("It's not how
it works ... You have screenshots for in-game"): no screenshot of the game's own Train / Promote screen is in the repo
or this chat; ask her for one before changing Training again.
19:47-19:50: "with the buffs" is gone from the speed card (her: "Of course"); her screenshots of the game's Troop
Promotion and of a camp are the reference for Training (uploads of this chat, not yet in data/captures): Promote shows
the troops promoted, two green arrows and the troops they become, each tier's chip under its pictures; Train its tier's
troops; her "game accurate" helmet is Training speed's picture (form/training-speed.png); a chief order's picture is
shown whole.
19:59: Train is shown first, Promote second (CSS order; the promotion is still worked out first). The skills' pictures
have a fixed size on a computer (2.25rem) and the speed's card fills the rest of the one line again.
20:02: the free room on the one line of skills is shared by all five cards (flex 1 1 auto each), not given to the
speed's card. The line is full at her laptop window (618 px for five cards); asked her whether it stays one line.
20:03, her: for troops "input the number of speeds, or at least tell the player how many troops they can train with
those speeds and add resource cost for it too". The Train card already says how many troops the speedups left can train
and which speedups it uses (shown to her with a picture). Resource cost NOT built: a troop's meat, wood, coal and iron
differ by troop type at every tier (onechilledgamer.com/whiteout-survival-troop-guide, a guide, T1 to T11; matches what
data/captures/troops.md says of WOS Nerds up to T10), no source has T12's base cost, and an account pays less by its
research (her screenshot 19:49: 1 Exalted Marksman 3,759 meat, 5,562 wood, 933 coal, 301 iron; 1 Helios to Exalted
926 / 1,370 / 230 / 74). Asked her which troop type the cost is for.
20:06: Train's troops is a box (her: "only suggestions ... input the number ourselves to check"): empty, its
placeholder is what the speedups left can train (RowOutcome.most) and that is what counts; a number typed is counted as
a promotion's is, with what is missing under it (TrainingWork.row in svs-prep-plan.ts).
20:08-20:12: Training's two cards take the panel's height and every number stands over its words (.sp-troop-stat;
"Troops your speedups can train" under the box); Double Time counts unless turned off (amounts.noDoubleTime; the old
doubleTime is no longer read); no dash in any picker, the picked tile pressed again lets go; Construction's speed card
is built as the other two; on a computer an opened empty spot keeps Apply, Add player is the phone's (.sp-on-phone /
.sp-on-computer); a building's card always shows what its upgrade is worth (paler when the stockpile is short; the
total still counts what the stockpile reaches) and all building cards are one height (grid-auto-rows 1fr, the cost and
points lines keep their place).
Waiting on her: whether the notice to set the buffs a week before goes to admins' inbox; the
page hidden from players until the buffs are set is NOT built.


Her reviews at 18:21, 18:26, 18:31 and 18:34, built and pushed: research levels in the site's picker (highest first, beside
the research on a computer), no arrows on the nodes, what is missing one under the other without a box, Helios opening
room under an upgrade, the Exalted pieces staying until Research is asked for and joined by small arrows, the helm on
top again when all are at MAX, lines grey until the research they lead to is open, locked ones fainter in colour; the
stockpile and the calculator's settings fold away; trees fade out at the calculator's edge. The inbox is in the
profile's menu (src/ui/player-profile.ts accountMenu, inboxPop in svs-prep.ts), not by the account. An opened spot does
not repeat its people; Add player is drawn as Apply; an application's buttons sit beside what he has and his words;
Reject asks first with a comment for the player (kept in the notice; a reason column on svs_prep_rejected was refused
by the session's guard and is NOT in the database); the rejected stay on show with Add back. No dark sheet behind
pop-ups. The word at the foot goes after 2.6 s.
- Open question for her: whether adding back a rejected player should tell him. (The comment is answered: its
  pop-up opens on Apply; do not ask again.)

Her review at 18:15, built and pushed 18:21: an R4 who opens a free spot gets Add player where Apply was, and its
pop-up only looks for the player (the list and the time are the spot's); the word at the foot has Undo and goes after
three seconds, and notices are sent only then (a player taken off one spot and given another of the same list within
that time gets one "Time changed" notice); Apply's word offers Add comment, and an applied row has the comment's
pencil (comments are kept per day, under the day's first buff); the level picker opens beside its card on a computer.
Buildings stay at 30 by default (her: "Leave it at 30"). She likes the level picker.

Added 18:01-18:11 on her yes ("Yes, to everything"): tables svs_prep_rejected and player_inbox (supabase/svs-prep.sql,
in the database); R4s reject an application for a spot; notices (confirmed, removed, rejected) to the player's inbox,
a bell by the account on the Preparation page; on a phone R4s add a player from an opened spot; the buildings' level
picker (FC10 down, then the steps), FC10 as a level with the maxed card. Pictures were sent as each was made; she has
not yet answered on these looks, and the flow has not been clicked through on the preview.

On the preview since 17:59 (25 Dec), reviewed by her as pictures first: the phone version (schedule line with the lion
opening the settings, account and stockpile in one panel with pop-ups for an amount and for swapping the account, the
calculator as one line that opens a page of its own, the site's day tabs, tight lists), the trees with lines carried to
the pictures' middles and one tree at a time on a phone (tabs or a swipe), troop names as coloured class logos without
the diamond, the Research Center's hexagon and line colour from her screenshots, her calculator logo, tabs as wide as
their line, the schedule's line light blue. Her FC10 building pictures are in public/images/buildings/*-fc10.png, not used yet.
- Asked for, not built: a "More buildings" button with the buildings before FC1 (phone and computer); the Training tab
  redone; the Exalted requirements between researches; carrying a player's numbers into the next preparation; the inbox
  anywhere but the Preparation page; the real click-through of the preview as a player and as an admin.
- public/images/troops/*-exalted.png and *-helios.png exist (profile): candidates for the top of the Exalted trees.

First buff day is Monday 28 Dec. She approves looks from pictures in the chat first; the preview only on her word.
On the preview, at desktop sizes: the schedule and the lists as before; the player's panel with the stockpile row and the
calculator. Construction: the six settings and the eight buildings as cards. Research: three kinds as the game's trees,
one tree class (TreeShape in src/ui/svs-prep.ts): Helios (three troops side by side, the War Academy's shape), Exalted
(three columns; a troop's column is either its five pieces on a wheel, the next one big with its levels in an arc and the
rest locked in order, or its tree once the five are at or planned to their last level), Research Center (Growth, Economy,
Battle from WOS Nerds' rows and requirements). Rows sit close and open, with a slide, where an upgrade is planned.
- Not done: the Training tab is still the old rows; the phone shows no trees (their styles are desktop only); what each
  Exalted skill asks of the others is not in (only the unlock locks); the pieces' order is outof.games' listing, not
  checked in the game; settings are not carried per account into the next preparation; notifications not built (table
  not approved); costs not checked against the game; src/ui/svs-prep.css needs its override blocks merged into one.
- Waiting on her: the game's "Exalted Infantry / Lancer / Marksman" pictures for the top of the Exalted trees (the Helm in
  the ring stands there now); her hammer for "Construction speed" and her calculator logo; a screenshot of the game's
  Research Center tree (its lines are a plain colour now); her test of the preview.
- Pictures: public/images/research/ (wiki originals from her zip "WOS research pictures.zip", untouched; the three rings
  made from the Solar Supremacy medallions on her word), listed on notes/crops.md.

## Now: castle skins (her, 19 Dec 03:08), on the preview (6097c23)
- Zoomed in, every castle above furnace level 30 shows the FC castle (her FC10 picture, all FCs; her 03:14); 30 and
  under keep the plain castle. City.furnace from game_players data.player.furnace_level.
- 40 of her pictures cut (notes/crops.md, last section): FC castle + 43 skins (37 named from the WOS Wiki, 6 from her
  game; the boxing ring unnamed), in PICTURES as castle-skin-<name> (City.skin picks one; no way to set a player's skin yet). Frost Sphere I-III pictures made (no globe on the map yet).
- Skin column on the preview (19 Dec 05:15): select a castle, a second column beside the tools (two a row, as tall as
  the map) with plain castle, FC castle, Frost Spheres I-III, then skins by name; pictures at their map size next to
  each other (her 05:10). Admins, map keepers and the castle's own player. Saved (her yes 05:20): table castle_skins
  (supabase/castle-skins.sql), one row a player; picking the shown skin again clears it.
- Names: at most 16 letters, never wider than two tiles, so they never overlap (her 05:16).
- Resources after a refresh: asked for as soon as they are read (they waited for the next move, her 05:28).
- Sizes and places (her okay 19 Dec 23:24): every castle and skin measured on what is seen, same weight as the
  default castle, same resting point: tools/images/measure-skins.py writes them (IGNORE_ABOVE, SCALE for hand fixes).
- Column: big picture under the pointer (phone: hold a second); stays from castle to castle; any site role sets skins.
- Next, asked by her: live map updates for every change (not only lakes); phone: taller map, full screen right
  corner with the other three before it, no arrow and hand.
- Resources stay until two strongholds and the castle fit across a laptop's map (her 20 Dec 00:16).
- Sunfire Castle and turrets: true place, no growing, 62% of their squares like other buildings (her okay 00:30).
- Names (her yes 23:31): smaller, clearer blue, on a see-through bar; BT labels under their building, same bar.
- Her see-through pictures (05:49 batch) replace cuts; never measure or cut her see-through pictures.

## Now: drawn ground
- 21 Dec 05:00 her: draw the ground as the game does, a flat colour and shape layers, clean, matching the game; keep the
  map's speed work. Way chosen: vector shapes (tools/images/ground/draw_shapes.py, render_shapes.py), sharp at every
  zoom, one set of shapes coloured per zone. Icefield close up (her PNG shots 21 Dec, screenshots branch map/2026-12-21-icefield-x258-y69, same in all five):
  snow 216,220,240, shade 199,205,227; zoomed out two more tones show, 203,208,230 and 213,217,238. Tundra 21 Dec (screenshots map/2026-12-21-tundra-x360-y360-zoom-steps, numbered in the order she sent = close to far):
  light 181,189,214, dark 144,153,182; layers by shot: 1-2 close (small crisp shapes, glitter), 3 close + middle
  crowded, 4 middle only, 5 middle + a bigger layer fading in, 6 that layer, 7 overlap again, 8-9 far (soft,
  watercolour edges, lines): at least three layers with fades between, not two. Border (map/2026-12-21-icefield-tundra-
  border-x329-y521): the same shapes cross the zone edge, only the colours slide, over many tiles. Fades (her 10:14, measured on shot 3): the two layers cross-fade as whole pictures (light ground + dark shapes
  each); shapes in both stay the full dark, shapes only in the going layer turn lighter (169,177,203), only in the coming
  one 159,167,194; never darker than the dark tone. 10:13 her: don't draw yet. 10:16 her: draw and show each layer. Zoom of her Tundra shots: shot 2 about 206 px a tile (buildings), 3-9 about
  8.3, 7.8, 6.8, 6.5, 4.9, 4.2, 3.1 (minimap frame); big jump between 2 and 3. Drawn (draw_shapes.py args): layer 1
  period 48 cells 12 blot 3.2 bump 1.1/.35 cover .27; layer 2: 360 1.2 32 11 .35 .40; layer 3: 960 .5 75 25 .35 .40;
  (noise layers rejected 10:23: generic shapes, blur.) Now traced from her shots (trace_layer.py,
  show_traced.py): Tundra layers 1 (shot 2), 2 and 3 (shot 3, the fade rebuilt matches), 3 (shot 4), 4 (shot 6), 5
  (shot 8); covered ground filled and outlined pink. Shot 9 (far) is several layers fading at once plus the zone slide:
  not traced yet. Icefield zoom steps saved (map/2026-12-21-icefield-x222-y130-zoom-steps), her 10:27: Tundra first
  until right, then the Icefield the same way, game and ours side by side. 10:32 her: yes to quilting from the game's traced
  shapes, show how it happens (pictures, or on the site with only the Tundra changing). quilt_layer.py: close layer from
  Tundra shot 2 (206 px a tile) and border shot 1 (203, measured on the lake): works, but the samples are small and a
  third covered. 10:38 her five close Tundra shots
  (map/2026-12-21-tundra-close-x368-y388-to-x372-y430), 206 px a tile (checked on the alliance buildings). Run 2: seven
  shots, patches 5 tiles, cells 32, dark share kept at the game's 42%, seams kept off patch edges; outline_mask.py makes
  the outlines. Close view looks like the game; 60-tile square still shows its edge when repeated. 10:56 her: build the
  whole Tundra. Icefield steps (x222 y130): 2, 4, 6, 8, 10 one layer alone; 3, 5, 7, 9 fades; zooms 8.3, 8.0, 7.5, 6.7,
  6.5, 4.9, 4.3, 3.2, 2.1 px a tile (minimap), like the Tundra steps. Layers 2-6 quilted on the tile grid (seamless
  ring): big shapes break into small pieces, because a patch on the tile grid can be at most ~60 tiles inside one shot.
  Then quilt_screen.py (screen view, 640 px pieces): big shapes kept. On branch tundra-ground (publishes nothing):
  map-ground.ts ZoneGround/GroundLayer, Tundra layers 1-6 (public/images/map/ground/tundra), fades by zoom
  (map-pan-zoom data-fades, her phone pixels a tile: 2 at 30-20 (a guess), 3 at 8.6-7.6, 4 at 7.1-6.5, 5 at 5.4-4.4,
  6 at 3.6-2.6). Pairs from our map shown 11:2x; preview or live not asked yet. 11:19 her: Tundra liked ("almost everything, maybe all"), build
  the Icefield the same way. Done on tundra-ground: the layers grown over the whole state around the kept Tundra
  (quilt_screen.py KEEP=), files public/images/map/ground/layers (white shapes, a mask), map-ground.ts LayeredGround +
  GroundZone (Icefield 216,220,240 / 199,205,227; Tundra 181,189,214 / 144,153,182), Fertile and grey keep the old
  ground. Our flat map shows the state's edge at X:222 Y:130 step 2 where the game does not (to look into). 11:58 her: one complete
  picture for the whole state, zones differ only in colour; 14 and 16 wrong (Tundra flat, shapes too few and geometric,
  mismatched at the border). Done: layers 5 and 6 rebuilt as one picture (no kept Tundra), outlines from 4x with rounded
  corners and small islands kept (12:00 her: far shapes too geometric); zone colours from make_zone_weights.py (game
  squares, ~90-tile slide measured on her border shots 4 and 5). Open: the game's far view has several tones (layers
  overlapping), ours two; our far shots show more ground than hers (minimap zoom reading may be off far out). 12:08 her: one continuous pattern
  from the edges to the centre, same shapes and detail in every zone, only colours differ; follow the Icefield. Done:
  layers 5 and 6 dropped (they were one piece in rows, from far shots whose zone slide was traced as shapes), layer 4
  shows to the farthest zoom; Fertile (160,170,196 / 146,153,180) and grey area (110,115,139 / 86,88,108, the old
  ground's colours from her 20 Dec shots) on the same layers; Fertile's smudges kept on top. Far layers wait on her far
  shots (Icefield steps 8 and 10 zooms at X:150 Y:1050, X:1050 Y:150, X:600 Y:380, Threats and Resources off). 12:17
  her: seam at the Tundra, square corners, far too crowded. Done: layers 2-4 rebuilt as one picture over the state
  (nothing kept); far layers 5 and 6 = layer 3's shapes 2.5x and 5x as big (her 12:27: better, retouch at the end);
  zones as rounded squares with soft wide fades (make_zone_weights.py). Fertile Land (her shots X:691 Y:685, saved):
  plain 161,170,199, no dark shapes, reddish smudges on top; grey area by the castle plain 95,97,118: the shapes fade
  out towards the middle. Layer 4 came out 18% dark (game 30%). 12:42 her: grey area's ragged edge ok; fix layer 4; do the middle. Done: grey area
  out to the Ruins (552-648) with a ragged edge, shapes in 106,110,135 / 95,97,118 (her shot 15 Dec -28); red zone
  glass over it as before. Layer 4 rebuilt at 30% dark (ground-work/V4c, AIM=0.37). 12:48 her: grey area a diamond
  (done: square 552-648, edge a little ragged); dark patches far too small close up: her shot -28 is about 42 px a
  tile (from the Ruins edge) and shows big patches; we draw layer 1 there (from the 206 px shots). A layer between
  (Wrong: that pair was at the wrong zoom; nothing missing.) 13:11 her: zones keep shape and
  corners, blend evenly both sides (done, 90 tiles). 13:17 her: put it on the preview: tundra-ground pushed to preview
  (7de2983), built and published. 13:37 her (monitor shots of the preview): her shot of
  X:614 Y:544 has the right mix for Icefield and Tundra (connected shapes, much white); one zoom out still ok (a bit
  crowded); fully out the big patch in the middle is bad ("spilled coffee"). The maze (diagonal branching strips) is
  from no shot of hers: never. Detail changes by zoom in steps (about 4 in game); ours keep one size, so tiny far,
  big and blurry close. Fertile in that shot: patches should be bigger and dimmer. Shapes start in the Icefield and
  end at the Tundra's border, nothing crowded added inside. Ruins (forts, strongholds, castle) are their own kind of
  area: straight edges, ragged only at the farthest zoom; she sends zoom steps for each. The monitor shows more map:
  the ground stays a quiet texture, mountains, lakes, mills, cities must read. WAIT for her shots per level; touch
  nothing (Fertile included) until she says. Zoom by zoom (her 13:39). Whole state (monitor, ~1.6 px a tile) approved
  13:45-13:50: Tundra shapes thinned towards Fertile (thin_towards_middle.py, layers 2-6), castle ruin ground fades
  out with layer 4, Fertile smudges bigger only from layer 5 out. Fixed 14:08 (layer 5 full by then: dark spots
  only 199,205,227). 14:10 her: right at that zoom; on the preview (e8cefb7). Next: the zoom in (layer 4, ~2.1 px a
  tile on her monitor) and the fade 4 to 5 (~1.8): shots sent, waits on her. 15:40 her (corrected): a mountain button (top bar, after Territory and
  Squares) with a tick list Mountains / Lakes / Resources; by default all go at RESOURCES_GONE, ticked ones stay;
  nothing ticked at start; per browser (hiveShowWhenFar). Built and on the preview. Fertile smudges in her shots (X:691 Y:685, 01 close
  to 06 far), 4 stages: 01 small crisp reddish streaks, strongest; 02 small soft blobs, many, faint; 03-04 bigger soft
  blobs (about twice 02 on screen), few, medium; 05 very faint; 06 almost none. Step 2 is near shot 04. 17:24 her: match the stages to our layers (no zoom readings needed): smudges now one
  stage a layer (map-ground.ts SMUDGE_STEPS: specks x0.35 layer 1, few x1.3 layers 2-3, few x7 layer 4, few x10 faint
  layer 5, none layer 6). On tundra-ground; step 2 shown. 17:49 her: the steps go by zoom level (1 fully zoomed out), the same on every screen: done
  (data-fades-by="zoom", map-ground.ts zoomOf: her monitor full screen fully out = 0.8665 units a pixel = zoom 1).
  Site work goes straight on the preview branch (her 17:30). Next: all steps again, one by one, one image each. Mountains (her 10:15: ours look like stickers): in game the brightest snow on a mountain = the light
  ground of its zone (Icefield 218,222,238; Tundra 184,191,214; on the border in between, 209,214,235), the rock darkens
  with it (darkest Icefield 90,97,128, Tundra 64,69,103), soft skirt into the ground. Ours (preview): one colouring per
  picture, no zone tint; 8x8 carries Tundra snow 184,192,214 everywhere; 4x4 far too dark (brightest 90,94,110); hard edges. Next: other zones, middle/far, fades. Not on the site.
  Her 20 Dec shots and videos are lost; ground-texture.jpg (10 Dec) is a Gemini picture, not the game's.
- 20 Dec 07:25: castle approved (her 07:10): approved size zoomed in, old size zoomed out; commit 6f3679c0 on preview, not pushed. Castle ground: solid diamond 594-605 from her two castle shots (castle_square.py), crystals and cores kept; shown, waits on her.
- 20 Dec 06:40: on the preview: ground in layers (map-ground.ts groundMarkup): base colours fading between areas, shade patches from her shots (make_layers.py, quilt.py, make_site_layers.py), near=middle texture, far from her Icefield video. Middle zoom shows a block grid (too little clean source); she judges on the map.
- 20 Dec 06:05: her "Everything" is wrong with the drawn ground; now taking the ground from her shots (clean_ground.py: objects painted out). Next: stitch pieces along the patch edges (a plain half-shift blend ghosts). Commit 04d9f905 on preview not pushed and superseded.
- 20 Dec 06:00: castle grows like the forts up to the red area, turrets go when reached: on the preview (02e29cc8). Her "Horrible" (05:49, whole-state view): next build committed, not pushed (waits on her): bigger patches (make_ground_tiles_big.py), far level one picture per kind (make_far_ground.py), zones fade over 24 tiles through fade-600/300 masks.
- 20 Dec 05:45: on the preview (233a7aa2): three ground levels (first version, tools/images/ground/make_ground_tiles.py at 7c6552de); red area uses the grey ground; zone edges still straight. Second version ready if too detailed: make_ground_tiles_big.py. Castle growing when zoomed out: preview code has no growing since 00:31; asked her to reopen, screenshot if it remains.
- 20 Dec 05:05: three levels (near, middle, far) built from her zoom shots: Icefield 200:200 video, Fertile 500:500, grey area 570:570; red area ground = grey area (her); the castle's own dark ground differs (a picture of it to ask her for). Tundra from her 360:360 shots (05:20). 9 pictures shown, waits on her.
- 20 Dec 04:16, her rule: two levels like the game, far (big soft patches, 48-tile pieces) when zoomed out, near detail (12-tile see-through pieces) added when zoomed in; built, 10 pictures shown, waits on her.
- 20 Dec 04:0x: each zone now has its own game colours from the video (no darkening), softer edges; Fertile flat with soft smudges; 5 zone pictures shown, waits on her.
- 20 Dec, her video: one snow everywhere, darker towards the castle (Tundra ~18%, Fertile ~26% + reddish smudges, castle ground dark ~93,93,117), each zone fading in softly. Pieces remade (icefield, ruins/redzone, smudge); 4 game-vs-ours pictures shown; waits on her before the preview. for the Hive map (her, 20 Dec 01:39-02:16)
- Our ice field is a washed-out, bluer copy of the game snow; the game has 3 zones (her shots 01:36-01:37, other
  account): Icefield light 221,225,245 / shade 203,209,231; Tundra lavender 187,178,211 + darker patches; Fertile Land
  164,150,193 + reddish patches 155,122,145. She asked for a ground that never repeats: drawn with code
  (tools/images/ground/draw_ground.py: two tones in noise-shaped patches, edges wobbled). Icefield test shown; her
  "It's good" (02:17). Then "seamless": each pixel drawn from its map place, so pieces join exactly (checked: 0 diff).
  Speed (her 02:24 "test it"): drawn live on the graphics chip, tools/images/ground/speed-test.html, also her artifact
  claude.ai/artifact/Fe3BgWRQG9tZrcmdiDyLxz. Workspace has no graphics chip (software: 135 ms a frame), so the real
  number is from her devices. Her idea 02:25: a small set of pictures whose edges match (tiles that fit any way).
- 03:04 her: use her idea, make every kind of ground, put it on the preview. 03:22: daylight. BUILT on the preview
  (e08c4c82): src/ui/map-ground.ts (GroundKind), 16 pieces a kind in public/images/map/ground/<kind>/g-<corners>.webp
  (tools/images/ground/make_ground_tiles.py; corner-kind pieces, 12x12 tiles, laid 4x4 in an SVG pattern, so it
  repeats only every 48 tiles). Zones: Icefield, Tundra square 300-899, Fertile Land 450-749, the castle's grey area
  (RUINS, fade kept) and the red zone (under its red glass). Night shots to daylight by the Icefield in both lights.
  Plain edges between zones (her blend shots not yet). Forts' ruins keep castle-ground. Not yet measured for speed.
  Preview was NOT merged with main (conflicts in main.ts, tyrant-schedule.ts, castle-skins.sql from the live Tyrant
  release): left for a careful merge.
- 03:40 her on the preview (733423a7): "Not ok, the difference in colour too big, wait for in game screenshots".
  Waiting on her border shots; nothing more changed until they come.
  Not on the site. Then mountains go back to real colours on their own zone's ground.

## Now: mountains (her, 19 Dec 03:07; started 20 Dec 00:35)
- Next (her 00:39): a picture for each of the 6 sizes, from her new mountain shots, cut the lakes' way
  (tools/images/lake-from-shots; detect.json, the red tile in each shot, was never saved: remake it on her shots).
- 4x4 (622:562, her 7 shots 00:42): grid solved (x up-right, y up-left; her bar's 624:564 = screen centre). Her
  00:48: no cut-out, one soft crop around the ruins faded into our map. tools/images/mountains/mountain_4x4_soft.py,
  on_map.py; shown on our ice field; her 00:50 "keep more of the ground": kept the game ground relit to our snow, wider area, then her 00:51 "smooth transition with the exterior": the ground only darkens our snow (plain ground = see-through), wider fade; her 00:52: the map there is the castle Ruins ground (RUINS 552-647, castle-ground.webp), not the ice field: redone on it. Her 00:55: real colours, fade by transparency; 00:57: nothing cut inside the diamond, a more abrupt fade (20 px past the edge); the two corner tips past every shot filled with the nearby ground colour. 00:58 (her "try"): the light ground patches fade out over 110 px inside the edge. 00:59 (her "I need a 10 out of 10"): all plain ground fades over 150 px inside the edge, ruins and scorch solid to it; checked at all three 4x4s (622:562, 583:628, 633:632). Unknown: whether the other two look the same in the game.
- 5x5 (563:567, her 6 shots 01:01, red tiles on 4 of its corners: matches WOS Nerds exactly): same method, shared
  in tools/images/mountains/mountain_soft.py (make), mountain_5x5.py; on_map.py shows any size on the castle ground.
  Shown 01:10. Her 01:05: every mountain of one size uses the same picture, same way round (WOS Nerds agrees: each
  size always lies the same way). 4x4 and 5x5 APPROVED (her 01:06), kept in tools/images/mountains/approved/ (not on
  the site; ask preview or live when they go on the map). Next (her 01:06 "we move on"): 6x6, 8x8, 4x6, 5x3 from her shots.
- 5x3 (563:848, Tundra, her 5 shots 01:07; red tiles on two opposite corners: matches WOS Nerds): per pixel the least
  red shot; the game orange territory line along its lower right edge taken out; on snow, rock (darker than the snow by
  40+) stays solid. tools/images/mountains/mountain_5x3.py. Her 01:10: no fading inside the mountain; keep a little
  snow round its base and fade that: rock solid, 18 px of snow round it solid, then 30 px fade. Waiting on her verdict. Not in public/ yet.
- 1,929 WOS Nerds mountains saved 20 Dec (data/captures/wos-nerds-mountains.json; six sizes in wos-nerds-map.md),
  drawn
  once in their own layer over the territory, like lakes and resources (fixed-squares.ts / lake pictures).

## Now: Hive map (19 Dec 01:05, on the preview)
- Lakes: all 538 as shapes (supabase/map-lakes.sql), 30 locked; Water tool, Locked N/538, Find next (random). Mountains
  not imported; she handles them.
- State › Map and My alliance › Hive (one plan per alliance, supabase/map-plans.sql); Import (E) of our own banners/HQs/traps.
- Zoom: castles + resources go at a 13 px tile, names shrink and go at 17 px. Forts show their holder Fri-Sun, then
  the next planned phase.
- Drawn once (no region rebuild): lakes one small picture each + a sharp one for lakes seen close; lakes under
  territory, mountains over. Zoom steps ~0.13 s here (were up to 0.9 s). Resources built in as squares of pictures
  (src/ui/fixed-squares.ts, sharp and light sets); 8,700 pieces on the map in all.
- 19 Dec 03:10: territory draws only the version on screen; a change replaces only its own pieces (patchPage, PIECE).
  A banner move is ~0.25 s here, mostly the browser repainting the one SVG. Tried: will-change per part (worse),
  separate stacked SVG sheets (no gain here, 0.3 s): both taken out. To judge on her laptop.

## Now: hero database and joiner groups (18 Dec 18:40)
- 20 Dec 20:25, live: the battle card's closed Capital row shows 17:00 (it kept 12:00).
- 20 Dec 19:50, live: Tyrant timeline: Battle 11:00-17:00, Rearmament from 17:00 (Capital close) for 55 h.
- 20 Dec 16:40, live: Tyrant timeline counts down on the real clock to the second (it ran up to a minute late) and
  moves on by itself at 0.
- 20 Dec 12:55, live: Tyrant cards' joiner hero list saved the pick into the SvS plan; now the page's own plan.
- Goal (her): a picker. Pick 3 rally lead heroes (9 expedition skills, all at Lv. 5), then rank joiners by what their
  first expedition skill adds on top. Same group adds, different groups multiply; groups only count once confirmed.
  Garrison the same way (hold against several rallies). Hero pages show all 5 levels; math always Lv. 5; tests keep the
  level used. Chance / every-N-turns skills stored as worded, never averaged, until tested. Exploration skills stored,
  not used.
- Step 1 done: data/captures/hero-skills-wiki.json, every WOS Wiki hero page (68 heroes incl. S18 Jordan, Nikola,
  Aisha), all skills in order and the widgets, wording exact.
- Step 2 started (18 Dec 18:55): data/captures/skill-labels.json sorts every expedition skill into a wording kind; the
  game labels for 30 skills she read (18 Dec 19:25, her ok) cover every kind; the other skills carry their kind's
  label. Mia S2's game text differs from the wiki (Attack, not damage). Test plan: notes/hero-tests.md (18 Dec 19:40). Database (18 Dec 21:45, her yes; admins only): heroes, hero_skills, skill_groups, skill_effects, skill_tests, skill_test_skills, filled by tools/heroes/fill-skills.py. Admin › Skills on the preview (19 Dec 02:40): categories with first skills only, confirmed (tested, or saying exactly what a tested one says) then suspected; rally leads = generations 11-12, their 2nd and 3rd skills apart below. Next: step 3, check every WOS Nerds test (only those whose numbers hold go in, rejected ones with reason).
- Her tests: Claude Sheet "WOS rally tests" (claude.ai/artifact/XnttRNjR14x45N4WcSaTkh, Facility tests tab = clean runs).

## Now: Tyrant level 6 and predictions (18 Dec 13:55)
- 19 Dec 23:24, branch level6-all (not on preview or live; ask which): all alliances at Level 6 keeps the chest line, "Level 6 reached in ..." in plain white (timeline and Info); phone tabs' row has Test at the left, Settings gear at the right.
- LIVE 19 Dec 22:10 (her "Live"; main dbd3993): the 16 Dec and 18 Dec Tyrant commits only, Hive map/skins/Fortress Leads not taken. The preview branch does not have the 18 Dec part yet. Built on branch tyrant-level-six: Settings on the Timeline's line (R4s/R5s of
  the registered alliances, admins) with a Level 6 tick each; chests go to the others; "Level 6 reached in DVL" + bonuses
  in line with "Open"; "PREDICTIONS are open." in dispatch and Eve; Export on dark glass. Needs supabase/tyrant-level-six.sql
  applied (her ok 13:56); DVL saved as reached. Trivia answers shown picked (her 13:59; TRIVIA_PICKS by run). Info on 6, 5, 5 columns (her 14:05). Levels as a ladder: bonuses just under the bar, centred between dots, Lv. 5-6 gives both, nothing after 6 (her 14:20-14:25). Battlefield: Capital, Spires (names, bonuses), Dragonite with sources; no clock times (timeline has them); Personal Points only once every source is known. Her Dragonite picture in (18 Dec 17:44), on Dragonite and the Crystal Skill costs.
  Predictions end 23 Dec 00:00 UTC (her game timer). Live has the 16 Dec trivia answers now.

## Now: Hive map on the PREVIEW (15 Dec; nothing live until she says)
- 18 Dec 03:00 (newest; read first): on the preview: lake/mountain locks (keepers lock, others ask; Submissions),
  Lock C shown only when selected, ice corners by hand, neck pieces 61-64, facility alliance in the top bar (left
  alliances listed last), taps patch only what changed, castles go when a tile is under ~50 phone px, and the map
  draws only what is on and around the screen (e3814ac). Speed fix 2 (sliding) is off at her word; its code is unused.
  Since (06:10): map elements read in pages of 1000; locked lakes and mountains kept whole (map_shapes, one row and
  one picture; 705 locked tiles became 22 lakes, 301 rows left); 4 TOP facilities and 138:138 added; FUN takes a free
  colour (olive) until she says. Still possibly missing: one Lv. 1 Gathering, near the top edge past 666:1068.
  12:42: lake pictures made in a background worker and none far out (the page stopped answering); on the preview
  (356ea25, branch lake-shapes). Facilities complete (74) and locked with forts and strongholds.
  18 Dec 13:15 freeze check (workspace, her laptop window 1864x950, preview code): opening, zooming out to the whole
  state and in over the 4 biggest lakes, scrolling: the page always answered; longest stall 0.15 s (0.4 s opening).
  With the CPU slowed 4x: up to 0.6 s zooming over lakes, 2 s opening. Not yet checked on her laptop itself.
  Waiting on her: FUN's colour (its orange #F5A35C or another); banner pieces (frame, Base, white Badge) for facility
  names when zoomed out. Open: facilities grow a little when zoomed out, up to their ruins.
- Where it stands, 16 Dec 22:30 (read first in a new chat):
  - Castle, forts, strongholds grow as in the game up to their ruins' size, then shrink with the map; ruins go when
    outgrown; fortresses drawn 20% smaller; names over the base in the selected blue #74E4FB (map.md, last section).
  - Facility names at close zoom: she called them too crowded and liked the alliance tag showing who holds each;
    asked her whether to show only the tag until closer: no answer yet.
  - Next she named: once she has placed them, facilities, forts, castle and turrets are fixed (no one else edits them)
    and their side tools become navigation only (go to them).
  - Still open from her list: the bottom X box's first click after load goes to the map; mountains and water to check
    on the page; cities on Plan from players with their current tag (picture first); skins and a simple/skin view;
    the map as squares view; a holder's tag under forts and the castle.
  - Tests only in the workspace (tools/render, /tmp/shots scripts), never her browser; no test data in her map.
- Fortress work of 16 Dec is done and live (notes/pages/fortress.md, last sections); season planning's new places and
  totals order are on the preview only.
- Everything she specified is in notes/pages/map.md, section "The Hive map as she specified it", with her notes not
  built yet and the open questions. Read it whole before any Hive work.
- On the preview (last push 15 Dec 19:15 local): selection as ground, one selection until right click/Esc, HQ and
  bear trap as single elements taking the alliance of the territory under them or asking (search window), X and Y
  boxes with Enter (place / move / go to), 53 facilities placed from the facilities table, trap and HQ sizes from her
  sliders. She is not happy with the flow as a whole.
- 16 Dec 01:40: the map's objects designed as classes, her first rule (CLAUDE.md): src/ui/map-objects.ts on the
  preview branch, compiled and tested, not wired into the map yet. Every rule she gave on 15-16 Dec is in map.md under
  "The Hive map as she specified it" (the object, zones, banner order and connection to the HQ, labels, pop-up pick,
  colours) and "How the game highlights" (her video 1000131809.mp4: selected, territory zoomed in and out).
- 16 Dec 12:15: her verdict on the 02:45 look: not identical ("copy the game images identically ... shades,
  thickness, sizing, everything"). Rebuilt on the preview from measurements of her video (src/ui/map-objects.ts:
  Mark, AreaLook; sizes in the game's phone pixels, lines in screen pixels): selected glow added to the ground, line
  pulse, ring that leaves the line once a second; territory band zoomed in, square lines zoomed out; picture sizes
  matched to the frames (tools/render/fit-picture.py); the tile shape the game's zoomed in, square root of 2. Pictures:
  tools/render/map-objects-gallery.py OUT (the game beside ours, the states, the movement). Waits on her verdict and
  on: tile shape 1.41 vs the map's 1.56. 12:45 her: a selected banner or HQ has the dotted border; built (its square:
  16% of its colour and the game's dashes, 30 px on, 12.5 off, 8 thick). 12:51 her: borders when two alliances meet;
  built: each territory keeps the tiles its alliance holds (lower order wins between alliances, one alliance's squares
  overlap freely); the dotted border and the zoomed-out squares follow them. 12:55 her: the banner placed first holds
  the overlap (Territory.placedAt; saving it needs a database column when the map is wired: ask her then); borders sit
  inside their edge, 1 phone pixel of ground clear, as the game's. 13:52 her: OK on that; borders rounded at the
  corners, not sharp: done (5 phone px round, dashes with round ends). 14:00 her: the selected border is just
  dotted; the solid line is left out along it. 14:01 her: line too rigid; now soft, fading into the band.
  14:02 her: open the Hive map closer (her screenshot): preview opens at a tile about 76 px across.
  14:07 her, built on the preview: the Hive map draws elements and cities with the map objects (game look, tile shape
  the game's 1.41, territory always shown, hover/selected/placing marks); X and Y in a small bar at the bottom of the
  map; slider and "Move to" removed (elements move by dragging); opens where the screen holds the most players; City
  has a skin field for the castle skins to come. Cities kept at her 0.3. 14:40 her: could not select, banners showed no
  territory: tapping another element or city now selects it; dead banners (dvl's two, no dvl HQ placed) show grey.
  15:17-15:20 her, built: territory tint (gone only closer than the opening zoom unless a banner/HQ is active); banners
  placed one after another until right click; BT1/BT2 and HQ labels under their objects. 15:21 her: the alliance picker
  (list with names, from 15 Dec 19:15) is not what she asked; asked her how it should be.
  15:25-15:30 her, built: banners not needed (removing one changes no tile's alliance) get an amber mark on the ground
  and "not needed" in their tooltip (look is Claude's, shown to her); X Y + Enter places the chosen element (banners again
  and again, X ready) or moves the selected element there, the map going to the tile; Ctrl+Z puts the last moved item back.
  15:40-16:16 her, built (5e06e77..): the bottom bar is navigation only, never empty (selected object, else the bottom
  middle tile); a placer: the element's button in the side bar grows (bar two columns wide, a toolbar) into the forts'
  alliance choices + "New tag" box (admins add an approved alliance) then X, Enter, Y, Enter (map goes there, ghost),
  Enter places; can sit under Now/Plan instead (⇄). Banners, HQs, traps, facilities take an alliance; HQ zone from the
  area, saved as hq:<zone>, in the Icefield a Tundra choice while the alliance has none, none on Fertile Land. Tapping
  another tile selects it; drag only an already selected element; building labels in alliance colour; side buttons
  lighter. Answered 16:44 (cities on Plan from players).
  16:27-16:52: she asked for pictures first, always; toolbar now as her picture (16:48 approved with cancel left):
  one rectangle with the map, one button size, placer in the grown button, Territory/Squares switch. Next, each shown
  first: mountains and lakes, cities on Plan, skins and the simple/skin view, the map as squares.
  12:36 her: every object is selected the same way with the same animation; her frames are moments of it. Built so:
  one ring and line beat for all, each comparison stopped at its frame's moment.
- 17 Dec 15:10, on the preview: lakes with the game's lake pieces (LakeShape in map-objects.ts; pieces from
  tools/images/lake-pieces.py, cracks from tools/images/lake-surface.py). A corner is ice when its 4 tiles are lake;
  each tile's piece from its 4 corners; a lake tile with no ice corner shows a puddle. Selecting a water tile offers
  the pieces that fit it + Auto: the choice turns corners to land (table lake_corners, her yes 15:01), neighbours follow.
- 17 Dec 20:11, on the preview: the picker offers only pieces that fit, looked up in the table of what may touch what
  (fits/open in src/data/lake-pieces.json, made by tools/images/lake-from-shots/export_lake_pieces.py), thumbnails are
  the v2 pieces. A picked shape is saved in lake_pieces (her yes 20:14;
  supabase/lake-pieces.sql) and drawn (the map had drawn the lake without picks: fixed 20:20).
- 17 Dec 19:30, on the preview (7ebe6be): lakes drawn from the 30 confirmed game pieces (public/images/map/lake/v2,
  src/data/lake-pieces.json from tools/images/lake-from-shots/export_lake_pieces.py); LakeShape.chosenPieces picks by
  corners, then edges matching neighbours, ties to the default; 1-3 tile water as one puddle. Cracks on the preview
  too (2e5d521, src/ui/lake-cracks.ts, one picture per lake, made in the browser from its shape). Next: check that
  placing tiles does not lag on her devices; swapping a variant by hand (needs a table: ask her first).
- 17 Dec 17:00, workspace only (her rule: nothing to the site without her yes): lake pieces rebuilt from her shots
  with real game pixels. tools/images/lake-from-shots/build_lake.py lines up every set (all overlaps within ~1.5 px),
  cuts 550x390 tiles on the game grid. Sets: lake1 0-32, lake2 64-97 (+ her full picture 98), lake3 99-127,
  lake3b 33-36, lake4 38-43, lake5 55-63, lake6 44-53. Next, each with her okay: remove lake2's pale blob and dark
  marks; cut only the land snow outside the shore (fade a few px on the land side); sort tiles by corner state and
  check the joining rules rebuild every lake; then she sends lake pictures to check nothing is missing.
  Water and mountains selected in red. The Hive map keeps its place and zoom across reloads (localStorage).
  Live 14:45 (her yes): one fresh reload when code files are gone; publishing keeps the last day's code files.
- Waits on her: mountain pictures; slider numbers for the other elements; yes or no on a tag column in
  map_elements; whether a dead banner holds tiles; TOP and top's colours (their banner colours offered).

## Parked (her, 15 Dec 13:11: "skip it, we're gonna get to it later")
- Foundry settings: its tier (only "S" known from her screenshots; no tier list saved). Needs her screenshot of the tiers and a
  database field; then Foundry's history gets the gear with its tier.

Released 15 Dec 13:14 (her word): Canyon's history opens; Back in the event's colour on every screen.

## Now: RELEASED to the live site 15 Dec 05:24 (her word), everything below that was on the preview

Nothing goes live until she says. Read tools/render/mockups/README.md first. The mockup scripts there are the specification (what each looks
like, with her words in the comments); render with shot_all.py / shot_short.py (full and short data: tools/render/data
copies made by hand; Showdown day points and "Sample" MVPs are made up, never saved) and calwidth.py, roster3.py.

On the preview already (real code): Edit in the event's head (Foundry, Championship); phone result panel keeps 310 px,
centred; tags without brackets; every card on one line; her pictures (podium-1..3, foundry-victory/-defeat with rays,
siege-victory/-defeat, siege-gear, arsenal-bullet); the opponent's box mirrored (number, then picture); Showdown's day
MVPs inside the card; calendar colours Showdown #2673B7/#175796 and Winter Siege #4463C3/#3048A6 (logo blues, logoColors),
Championship #3E60A8/#BE3C2E with logoColors (bars start with the darker colour: blue, purple, red).

BUILT on the preview 15 Dec 04:40 (matching the mockups' measurements): every card's colours and strength, sub-cards,
Showdown azure / numbers / MVP band, Winter Siege castle and boxes, Championship podium (from saved Ranking details;
the rank badge while none), lanes and our row, ROUNDS lower, Foundry cannons with Legion on the card, short cards one
height with round bottom corners, short Foundry's Members row, full Showdown as tall as Foundry. 05:00: Canyon card
(shows once she gives Canyon results; keys in src/ui/canyon-result.ts: our_points, opponent_points(_2), opponent_name(_2),
{stat}_total / _mvp / _mvp_id / _amount, members), Winter Siege gears by rank (WoSTools' table), calendar card widths,
her MVP crest (Foundry's battle MVP, the MVP band). All on the preview, waiting for her release.
15 Dec 05:15 (her 04:38-04:46): Results 5 a row on the laptop, 6 on the monitor (kept); a card narrower than the laptop's in
text units is drawn at the laptop's and scaled (monitor); Winter Siege no longer under Showdown (each next card under the
shortest column, leftmost first); VS clear of the names; every card's bottom corners round; phone cards with half the side
room (Results; the calendar as far as the event panel allows).
15 Dec 05:15 (her, preview): phone Results: only the site's gear (as before), in the tabs row's corner, no Settings row; an
event's history in the event's colour (tabs, gear); no Back on the phone, the phone's back closes the history. A gear
drawn with depth was refused ("forget the gear and just use the one you had before").
To build (all approved by her as mocked, 14 Dec 17:00-15 Dec 02:59):
- Result cards: every card at the in-between strength (stops 0.62 / 0.56 / 0.62; Canyon 0.62 / 0.56 / 0.52 ending in the
  calendar's #E8B85A); Members / Ranking details cards in the same style and strength; Showdown azure #2673B7->#175796,
  Winter Siege cobalt #4463C3->#3048A6, Championship blue #3E60A8 / purple / red #BE3C2E; short cards' bottom corners as
  round as the top (30); short cards one height, extra room half above, half under the content; full Showdown as tall
  as the others (extra shared between its rows); rows on dark glass rgba(10,14,26,.40) everywhere (Canyon too).
- Numbers as Foundry's on every card: ours light (green / azure #BCDCF6 / cobalt #C4D0FA), theirs light red #FFA999; totals
  on the rows' dark glass (Showdown), Winter Siege boxes rgba(12,16,52,.42); no yellow text. Showdown MVP band on the rows'
  background; an opponent's MVP name in light red. Championship lanes: won golden (#D9A93E->#F8D068), lost light grey;
  our Ranking details row in the WIN's yellow #F8D068; ROUNDS 4 px lower; Canyon legion 4 px lower.
- Foundry: her cannon Victory / Defeat (foundry_art_mock.js), legion label on the card. Short Foundry: Members as a row
  inside ("ours Members theirs"), no Members card (it cannot open).
- Canyon card (canyon_mock.js + uniform_mock.js): podium of her shields, legion under it, one line per stat (MVP picture,
  name as the MVP band's, the stat as the rows' labels, white; their part / the total). Canyon has no saved results:
  the card needs Canyon results to be entered (the only data is her 1060 xSK mail, other-states.md).
- Championship: podium of the top 3 from Ranking Details (champ_mock.js).
- Winter Siege (siege_mock.js): no VS; castle 8rem rising 52 px, its plate in the card; gear row (her gear picture,
  "+1"/"+2"/"-1", white) only when a run's gear change is known: she has none for past runs, so it shows nothing yet.
- Calendar (calwidth.py): the card 19.375rem on the phone; on a computer min(22.875rem, panel - 2.45rem), centred.
- Tyrant line-up (roster3.css, roster3-add.js): three alliances BUILT on the preview 15 Dec 03:55 (Attendance 8 columns,
  alliances share 8, row squeezed, threshold at the first alliance's card); "Add player" and "Add alliance" BUILT 04:05
  (a full role says so in the panel). Four alliances BUILT 04:10 (her pick, option 2): Attendance 6 columns in two-line
  rows, alliances share 10. Spec was:
  "Add player" and "Add alliance" (her words, in place of Add); Add player: name or in-game ID search, then the
  alliance (ICE lit first) and the role, Cancel / Add.

Database, her yes (15 Dec 03:02):
- Those who pick may put a player on a list who has not answered: the database already allows it; Add player does it.
- Answer for a player: BUILT on the preview 15 Dec 03:40 (supabase/answer-for-player.sql applied). Tyrant: above the
  Attendance card in Add's row (her, 03:37), on the phone over the small tabs on Attendance; SvS: on top of its list.
  R4s/R5s for their alliance's players, planners and admins for any; the same search, the
  player's own pop-up (Cancel for Later); "by" the leader under the times; the player's own answer replaces it.
- Tyrant Attendance (her, 03:35): only the rows scroll, the button and the heads stay, phone and computer: on the preview.
- Name matcher BUILT on the preview 15 Dec 04:15 (matchTypedName in src/ui/player-search.ts, every search box that saves a
  name). Old MVPs: 13 battle MVPs written with their ID (exact "[TAG]Name" in 1458's rosters today, one player each:
  results 7, 9, 10, 11, 13, 17, 18, 32, 34, 38, 43, 50, 87) and [DVL]Kote, now in TOP (result 35): 14, as today's
  rosters give. The tag only decides between players who share a name (her, 04:00: players move).

## In order (her, 12 Dec)

0. Results from her screenshots (13 Dec): Foundry Legion 1 DVL saved (results 5). Alliance Showdown banner like
   Foundry's, on the preview: full card with day rows, short card (totals and one MVP line) whose fade is gone before the
   MVP line ends. Showdown long and short APPROVED (her, 13 Dec 19:10). The 20 Battle Record runs (results 6-25) and
   DVL star rating 9 saved 13 Dec 19:11; s-showdown first_date moved to 2025-06-23 so every run opens with its card.
   Winter Siege: 5 DVL runs saved 13 Dec 19:45, start moved to 2026-08-17; no card yet (she designs it). DVL tier saved
   Exalted (was Legendary); level III and 3 gears saved (new columns winter_siege_level, winter_siege_gears). Card: short version only (her), APPROVED 13 Dec 19:53.
   Foundry Battle Record: 100 DVL legion battles (29 Dec 2024 to 13 Dec 2026) saved 13 Dec 20:10, start moved to
   2024-12-23 (data/captures/foundry-battle.md). Tables over 1000 rows are now read in pages (preview), so they all show.
   Lists on the PC (13 Dec, preview): Tyrant Line-up attendance scrolls in its card; the mouse wheel moves rows that
   scroll only sideways (src/ui/wheel-sideways.ts). Swept every page on laptop and monitor: no other list was cut off.
   My alliance › Results (14 Dec, preview): tapping an event's panel opens its history (every saved result, newest
   first, same panels, each titled by its date; Foundry with the legion), Back returns to the latest. Not approved yet.
   Alliance Championship card APPROVED (her, 14 Dec 02:17): Group ranking with the 1/2/3 badge and place first, then
   the rounds (WIN on the winner's side, lane bars), then Ranking details that open and close; inside the banner's V shape going blue to red, the rank badge where
   Victory sits (her, 14 Dec 02:36; not approved yet). Ends just after Ranking details, which fold
   like Foundry's Members; no fade (02:46). KO points written as millions, 41.9M (02:46).
   Cards end just after their last line, no fade: Foundry, Showdown, Championship. Members and Ranking details are
   cards of their own under the main card, one piece blue to red (her, 14 Dec 03:01). Championship: rank badge smaller,
   golden shine behind it, no Group ranking line (03:01-03:03). On the preview. On My alliance › Results
   after Winter Siege (place not said by her), with its history.
   Arrangement (her, 14 Dec 03:29, preview): Foundry once over both legions (2 columns, legion in the card's corner),
   Showdown with Winter Siege under it in the 3rd column, Championship after; each opens its history. Titles: her pick A
   (14 Dec 03:33): as written, white, centred, go-to arrow; legions white just above their cards on the left.
   History page (14 Dec 03:51-03:57, preview): no counter, no logo per result; Foundry legion placed as on Results;
   each card under the shortest column in date order (04:00), the date once over a day's two legions side by side, on each when they
   are apart (phone: each); its name on the same row as Back (04:06). Approved and released (her, 14 Dec 04:06).
   14 Dec 04:11 (preview): Winter Siege card ends after its last line like the others; Championship third, Showdown
   with Winter Siege under it after.
   History (14 Dec 04:14, preview): two short cards take one full card's height, the second ending with it, so
   rows line up at the bottom.
   14 Dec 04:27 (preview): Members opens fast on the history (places again, no redraw of every card: 709 to 22 ms in
   the render); MVP and member pictures read from game_players by ID when the result has none.
   14 Dec 04:34 (preview): cards drawn in read-then-write steps (render: history open 1.4 s to 0.33 s, resize 1.0 s
   to 0.16 s); pictures read in parts, drawn once.
   14 Dec 04:41 (preview): the calendar's Foundry week card (Mon-Sun) shows the results of our legions' day in it
   (it looked for results on the Monday). Showdown, Winter Siege, Championship cards already showed theirs.
   Panel width: 5 a row on her laptop, 6 on her monitor (her, 14 Dec 00:41); least width 310 px.
   On My alliance › Results now: Foundry (both legions), Showdown, Winter Siege. Not approved yet (waits on her): Foundry long (MVPs in the card) and short (totals, members count, one
   MVP), State of Power card: goes on the State page, to be talked about later (her, 14 Dec 00:11); parked.
   Her pictures in (notes/crops.md): Victory/Defeat/ice VS on the banners, foundry power sword, Showdown star trophy;
   Winter Siege star and power wait for siege results with stars/power remaining. All on the preview.

1. Every page on the 18 columns (notes/standards/layout.md), the most natural move for each page we have; pages with
   no content are hidden until they have some. Already on the 18: Calendar, Fortress, Transfers, SvS, Tyrant, State
   Alliances, My alliance Times, the player profile. Fortress Phase keeps its proportions on the small laptop, her
   laptop and the monitor (checked 12 Dec; the old fix on branch site-scale is not needed).
2. Frostdragon Tyrant, live (released 12 Dec 19:15): tabs Overview / Line-up / Info; on the phone each with small tabs
   (Timeline, Instructions, Setups and map; Attendance, Line-up; Champions' Eve, Prediction, Rearmament). A Test box by the
   tabs shows the test slider. On the preview (12 Dec 19:55): Battle setup has the drafts bar too (Edit), the phone's
   Setups tab as well; waits for her release. Detail in notes/events/frostdragon-tyrant.md. Open: icons (she says which go where); which
   level gives the first Preparation buff (she confirms this week); a Dragonite picture for Escorts (ask her).
3. The Hive map (12 Dec, discussing): one state map, saved once; a Hive view per alliance family (its area in full,
   neighbours fainter) and a state-wide view. Where: My alliance Times | Hive | Results and a Map tab under State were
   proposed, not decided. Her facts: no-teleport zones around forts, strongholds and facilities; mountains, lakes and
   alliance mills are fixed scenery; two views, players' current positions and the plan; a globe (Lv. 1-6) comes with a
   player and gives a see-through area around the city, its size by level (she checks). She sends in-game screenshots.
   notes/pages/map.md holds the rest.

Released to the live site 12 Dec 19:15 (was on the preview): every computer page on the 18 columns; empty pages hidden (Map, Rules except
SvS, Plan for Tyrant); State Results as panels (State of Power 1-7, Sunfire 8-11, Tyrant 12-16); State Leaderboards
five a line; My alliance Results (Settings sheet by event, latest Foundry cards by legion); Admin's Settings, Roles
and Alliance requests as three cards on one page.

## Open

- DVL Foundry Legion 1, 13 Dec saved (results id 5, her screenshots). Legion 2 still to come if she sends it.

- Released 13 Dec 17:15 (all of 12–13 Dec's preview work). Earlier note: calendar redraws on a new day; held dates hidden under an open
  day; reward tiles' top line one size (16% of the tile) everywhere; pop-ups plain glass with spaced tiles; Alt needs
  500M power (under it Farm; El Gato and Janice made farms in the database); empty troop slots keep no margins.
- Roles: the database part is done (13 Dec, her yes).
- Limited view (13 Dec 04:01, on the preview): a 1458 player under 100M power or furnace 30 sees Calendar, Fortress
  Phase/Season without alliances, Transfers Timeline, State Alliances and Results, My alliance Times and Members,
  Tyrant Timeline and Info, SvS Rules. Database part done 13 Dec 17:22 (supabase/planning-limit.sql). Good Girl made a farm; mains need 500M.
- Profile on the preview (13 Dec 03:20): alliance badge in the corner, the same person's characters (Main/Alt/Farm) under
  the name, Arena team open; pop-ups frosted white (72%) with dark words.
- Good Girl (902072173, 0.4M) is a main, its owner's only account: waits for her word on mains under 500M.

- Phone grid (12 Dec 20:15, on the preview, waits for her release): 4 columns, 8px edges and gaps; every phone page
  and the top bar measured on the 8px edges.

- Roles (12 Dec 20:00): State manager and Battle planner have the same rights for now (she divides them later). The
  site's part is on the preview; the database's is done.

- Armament and Officer Project: one row on the calendar (her, 12 Dec, live). Runs of 11 and 13 Dec confirmed from her
  in-game calendar (event_occurrences). Still to build: one event each, a tab per version.
  21–26 Dec confirmed and a Monday Armament estimate added (22 Dec); her check every 2 weeks (reminder 4 Jan).
- Kasia's Wish House: two single runs, no repeat (her, 23 Dec); a new run when she sees it.
- Ice Traveler and Ice Conqueror: a pair, on one row (her, 12 Dec; ids glacial-traveller and conqueror-pack). Ice
  Traveler's 5 packs and their items: to search on the web (live: its logo, 3-5 Dec, pack 1's gems and points).
- Trial admin (12 Dec): Discord "ice2thecore" sees all an admin sees, saves nothing (src/data/trial-sandbox.ts).
- The preview: site address + /preview/, from the preview branch; the installed app on her phone has no address bar.

## Parked (not raised again)

- Christmas: her screenshots on the screenshots branch (notes/events/christmas.md).
- Her ~4,000 phone screenshots: she shrinks and pushes them (tools/images/shrink-screenshots.py), folder phone/.
- Icefire Warhymn League (branch wip-icefire) and Hellfire's availability: when she gets there.
- Pictures Claude cropped, for her to check: notes/crops.md. Pictures she will add: notes/pictures-missing.md.
- What Harvests and Feasts left open: notes/events/harvests-and-feasts.md.

## To discuss later (her, 11 Dec: "I'll put it in the notes and we'll discuss it later")

- Showing the signed-in player "you are here": their spot on the map, their row in lists (her idea, 11 Dec). Her
  concern: "we might want to show something from our side to someone else, and we don't want us to be highlighted
  then". Open: all her linked accounts or only the main.
- Snapshots of a part of the site as a picture to post on Discord, without controls or the personal highlight ("just
  the pretty pictures"): the map, state times, a plan. Ready-made tool: html-to-image. Open: share it herself, or post
  to a channel too.
- 14 Dec 18:21: opponent's score box mirrors ours (number then picture) on Foundry, Showdown, Winter Siege: on the preview. Mockups (not code): Showdown azure #2673B7→#175796, Winter Siege cobalt #4463C3→#3048A6 from their logos, short cards' bottom corners 30, Winter Siege without VS, castle 8rem, white numbers.
- 14 Dec 18:37: Showdown's day MVPs inside the card: on the preview.
- 14 Dec 19:46-19:50: calendar colours on the preview: Showdown #2673B7/#175796 and Winter Siege #4463C3/#3048A6 (logo blues, logoColors), Championship #3E60A8/#BE3C2E with logoColors (blue, purple, red). Mockups: Canyon card ends in #E8B85A; calendar cards 19.375rem on the phone, min(22.875rem, panel - 2.45rem) on a computer.
- 15 Dec 02:35: Tyrant line-up with 3 alliances mocked (tools/render/mockups/roster3.css): Attendance 8 columns, alliances share 8; row squeezed. Waiting on her.
- 16 Dec: Tyrant pictures all on their rewards; Truck and Prediction shops (Shop tab) and Frostwind missions (Missions tab) added on her yes (preview). Line-up: threshold 59,813,611,399 saved, alliances DVL SKY TOP; their game powers saved in rosters.game_power (her yes) and shown on the cards. Not on the site: the 5 titles, Tyrant's Gift, Commendation chest pictures, Alliance Preparation Points picture (hers).

## SvS preparation ranking and season lines (live 17 Dec 00:05)
- Live and on the preview: State > Results ranking, Fortress > Season ranking, the season lines, 11 columns, place colours, EX counting for 1ST-4TH, season arrows.
- 7 Nov alliance prep points: not on Whiteout Stats; only the game or WoS Oracle (Discord sign-in) might have them.
- 5 Dec state total and days replaced with Whiteout Stats' exact numbers (her yes, 17 Dec).
- Waits on the alliances: each main alliance adds a third alliance just for forts (the EX places are placeholders until then).

- 17 Dec: shard rewards follow the generation by each phase's battle day (2 heroes of 2 generations back); live and preview. Next: eye + name for shared drafts before Edit (view only), mockup first.
- 17 Dec 03:15: live and preview: shared-draft view (eye), Rewards/Bars switch, bars beside the season only while editing, not editing the side is ranking, Fort, SH, forts per phase (forts only, ranking order), prep points in full, ranking without academies. Open: "a slight space at the top" (not done, unclear).
- Next (her, 17 Dec 03:14): anyone may edit someone else's shared draft, but saving never overwrites the maker's draft (save as their own copy). Mockup first.
- 17 Dec 03:28: live and preview: Rank/Tag while viewing a draft; TIF (lord_tif) given DVL R4 + state manager (keeps Compare); Bombastic given Compare. She said "we're gonna fix it another time" about the season page.

- 18 Dec 20:05: live fix: a player's furnace level was dropped when the alliance member list was newer than their own read, so most members got the reduced (under 100M / Furnace 30) view. Fixed on main (35e2b62); preview gets it at the next merge of main.

## Mountains (21 Dec 03:50)
- On the preview: mountains drawn with her pictures (src/ui/mountain-pictures.ts), one per size, laid on their tile
  diamonds (corners from the red tiles in her shots). Sizes: 4x4, 5x5 (her approved), 5x3, 4x6, 6x6, 8x8 (21 Dec method,
  tools/images/mountains/mountain_asset.py). A mountain whose tiles fill no such size keeps the stand-in shape.
- Next: she goes over the 4x4 and 5x5. Originals and every cut: screenshots branch, mountains/.
- Castle (approved 20 Dec 07:10) is now on the preview too.
- 21 Dec 03:56: the six mountains saved in map_elements (180 tiles, kind mountain, map both), her shots as the source:
  4x4 622:562, 5x5 563:567, 5x3 563:848, 4x6 10:235, 6x6 639:979, 8x8 598:834 (corner tile, x then y).

## Sharpness, pixels a tile (21 Dec 03:58, her: compare the lakes, cities, buildings with the ground)
- Lake pieces: 550 px a tile. Buildings: 490-640 px pictures for 2-3 tiles (about 200-300 px a tile).
  Mountains: about 150-200 px a tile. Sunfire Castle 1024 px.
- Ground (map-ground.ts): near and middle 24 px a tile, far 4 px; base and weight pictures 600 px for the whole map.
  So the ground is 8-20 times softer than everything on it: blurry next to sharp lakes and buildings.
- 21 Dec 04:35: all 1,929 WOS Nerds mountains imported as map_shapes (kind mountain, locked, 67,699 tiles; the 180 hand
  tiles replaced). The map now reads map_shapes in pages (it got only the first 1000: 462 mountains). Every mountain shows
  with its picture. Cost: a jump on the map about 0.7 s more at 4x slowed CPU (open 17 s, worst task 6 s at 4x).
  The old line "Mountains not imported; she handles them" (19 Dec) had no words of hers behind it.

- 21 Dec 20:40: step 1 (fully out) accepted by her ("this will be it"): layer-5 Tundra rebuilt (tools/images/ground/tundra), Fertile far smudges round the castle (smudge-fertile-far). Committed on the preview branch locally (7262ac9), not pushed: asked her preview yes. Now step 2 (layer 4 alone, editor tile 2.12 css px).
- 21 Dec 23:50: step 2 accepted ("next step"). Steps by editor tile (css px, her monitor): 1 = 1.63 (layer 5), 2 = 1.85 (layer 4), 3 = 2.25 (layer 3), 4 = 2.6+ (layer 2). Every step is step 1's ground (orig layer-5 shapes) at a smaller scale: 0.75, 0.55, 0.41 (step 4, tile 3.0), 0.14 quilted (step 5, layer 1, tile 9); tools/images/ground/step2. Steps 1-5 on the preview since 22 Dec 15:55 (her yes 15:50). Smudges per step still open: asked her clean cut or drawn.
- 22 Dec 15:50: zoom of her Tundra x360 shots (phone px per tile width, from the Lv3 Tech Facility at 327,327): 03 111, 04 72, 05 51, 06 37, 07 18, 08 13, 09 8.2. Ours on her phone: step 1 4.6, 2 5.2, 3 6.3, 4 8.4 (= shot 09), 5 at editor tile 13.27 css = shot 06. Step 5 rebuilt to match shot 06 (quilt 0.22, outlines smoothed 1.3). Her 15:44: fix each step now, check the shapes-stay-in-place idea at the end.
- 22 Dec 17:35: on the preview: steps 1-6 (step 6 = layer-7.webp, a 128-tile repeating floor of small game shapes, closest zooms from ~95 px a tile, her shot 03), Fertile clouds, Tundra-Fertile fade inside Fertile, ruins zone (forts, strongholds, facilities: Tundra shapes in greys, soft fade), castle grey soft edge, mountain snow per zone, vivid territory colours. Waiting: castle wreckage texture (cut from shots 01-03), ruins mountain on map (needs DB kind change, ask), two-tone detail at step 6 (not done), speed (bake into tiles once settled).

- 22 Dec 18:30: on the preview: step 5b, bigger step 6, smudges by zoom and only on Fertile ground, smudges mottled with soft uneven edges, ruins mountains by the castle. Castle wreckage built but off: she wants it as the game draws it (two tones, layered patches, darker crater blobs with the wreckage inside, castle colours differ from other ruins). Next: measure intensity, frequency and size per zoom from her shots into notes (her 18:15), then the castle ruins.
- 22 Dec 21:05: on the preview: castle ruins in the game's greys; up close a third of step 6's dark patches are textured whole (layered blobs, crater rings, wreckage cut from her shots 01-03, laid in the screen plane), the rest plain; Fertile smudges mottled. Tools: castle_craters.py, mottle_smudges.py, measure_ground.py. Still to do: intensity/frequency/size notes per zoom (her 18:15); facilities' colour over the whole square far out, white dotted border kept (her 17:57, not started).
- 23 Dec 03:50: on the preview: close steps measured on her X758 Y491 shots (01 = step 5b, 02 = step 6; zoom from her bear traps' spacing), then lightened for the map and scaled about 2x for the monitor (her 03:40: a mix, same feel, more of the lighter ones): 5b dark 32%; 6 dark 18% + toned-down shade 46% (TonedGroundLayer, layer-8-toned); castle 13% textured, 18% plain. Still to do: facilities' colour over the whole square far out, white dotted border kept (her 17:57 on 22 Dec).
- 23 Dec 13:25: speed, step 1 on the preview: the ground's layers drawn from baked zone fields (bake_zone_fields.py), layers under a whole close layer not drawn. One full draw at the closest zoom 1950 -> 480 ms, middle 550 -> 300 ms (headless, no GPU); pictures identical. Next: smudges and the castle texture, then the rest of the map.
- 23 Dec 15:28: on the preview: step 6's lighter patches as their own set (tools/images/ground/separate_toned_floor.py; dark 18%, lighter 46%, plain 36%, as before), and the 5x3 and 8x8 mountains lit for Tundra in snow_by_zone.py (their Icefield snow was Tundra's). 4x4 and 5x5 stand only round the castle. Agreed (her 15:17): the SVG only makes the pictures; the site will show pictures per zoom step (tiles), only live things drawn. Waits on her look at the preview.
- 23 Dec 16:05: on the preview: far and middle ground (layers 1-6 with their smudge stages) shown as baked pictures, src/ui/map-ground-tiles.ts, made by tools/images/ground/bake_ground_tiles.py from the site at ?ground=drawn (7 min, 24 MB, public/images/map/ground/tiles; copy its index.json to src/ui/map-ground-tiles.json). Zones ruins/grey/castle are their own see-through squares. Same look (mean pixel difference under 1). One draw at middle zooms ~280 -> ~105 ms headless. Next: the close layers 7-8 (masks over repeat floors), then objects. Re-bake after any change to layers 1-6, zone colours or smudges.
- 23 Dec 19:50: on the preview: SvS Preparation with the buff days announced as the President's skills (her pictures), titles with her pictures, everything on screen at once on a computer, application with Save then Edit, training points. Sample data only; not saved, no notifications yet. Open: Mobilize in the training time; training speed per game account (DB column).
- 24 Dec 04:44, SvS Preparation, where it stands (handed to a new chat; she is exhausted after a very bad night with this work):
  - Code: branch prep-work (pushed, publishes nothing; d99fceaa), not on the preview. The preview still has 23 Dec's version.
    Merge main into it before working; push to the preview only when she says preview.
  - What the page has: Buff schedule band (no box, dead centre, "Buff schedule" left); application cards at the left (3 days:
    Construction Mon, Research Tue, Training Thu; or 2 days), lists at the right (4 columns, 3 with four lists), game-style
    spots with Apply, R4s open a spot and Confirm, Add appointment (player search, title, day, time), settings gear (buff days,
    Training-day Vice President). Heads blue, hint of red, alternating rows. Saving code written (src/data/svs-prep.ts,
    main.ts prepSource) for three tables in supabase/svs-prep.sql: NOT created; auto mode blocked it, needs her clear yes.
  - Her needs, checked before every picture: notes/events/svs.md "Preparation: her needs". Her mistakes list: notes/mistakes.md.
  - Open, in her words where she gave them: the application cards ("absolutely hate those cards ... nothing and everything is
    crowded"; empty space under them is never acceptable, nor a big card with nothing in it; it must not copy her old form
    nor drop what she decided after it); "4 is too wide" (which part not answered); the estimate must count only what a
    player can actually do with what he has (a calculator: buildings/research from-to levels, costs per level from Out of
    Games, quackulator.com as the closest example); phone after the computer; alts cannot apply yet.
  - Never move what is established without her okay; show a picture (and one with the columns) of every change; ask before
    building anything she did not ask for.
- 24 Dec 13:40, SvS Preparation (preview, 836dc3d2): the page she steered sketch by sketch from 06:55 to 13:20, built and saving.
  My 05:37 rebuild (prep-page, pushed without her yes) was rejected and is replaced; branch prep-work stays as it was.
  Left, five columns: a card per buff (Construction, Research, Training, apart even on one day). The card is what the player has:
  boxes with the picture inside; general speedups and Refined typed once in Construction, the next cards say what is left (dashed).
  Under it "Calculator", closed until pressed: speed, rows (building or research from a level to as far as it goes, green; Promote
  T11 to T12 so many troops; Train, how many the speedups left allow), Add building / research / troops, a cross per row.
  Estimated points at the card's bottom. Not calculated: only the items count (her), Training shows its days of speedups (her 13:20).
  Right: the lists share the other columns. Head: both sides and the picture the same height, the weekday as big as the title's name.
  A row: the time, who has it (tick), who applied with their estimate (as many as fit, "+2 more"), Apply. Everyone opens a row and sees
  who applied; only admins have Confirm (a tap on Confirmed takes it back, Undo in the toast). His own: Applied / Confirmed, a tap asks
  before withdrawing or cancelling. Add appointment and the gear as before.
  Code: src/ui/svs-prep.ts (page; BuffKind > UpgradeKind > Construction/Research, Training; Section), svs-prep-plan.ts (calculator:
  Work > UpgradeWork, TrainingWork; outcomes()), src/data/prep-costs.ts (costs, sources), src/data/svs-prep.ts (saving).
  Database: supabase/svs-prep.sql (three tables), run 24 Dec 17:20 on her yes. The rules checked in the database as a player and as
  an admin, rolled back: a player applies and changes only his own, cannot confirm, cancels only his own confirmed spot; admins
  confirm, unconfirm and save the settings.
  Checked in her Chrome on the preview (13:43, before the tables): the page loads, the calculators give the sketch's numbers.
  Not yet checked there: the clicks that save (apply, confirm, withdraw, unconfirm); her Chrome was disconnected at 17:20.
  24 Dec 17:34 "Add what is missing"; done and on the preview (d2cb9361, then the Exalted commit): the account the player is on
  applies (myAccountRow, not always the main); a Comment box per buff card, shown in an opened row; research picked under its troop
  and tech (Infantry, Helios ...); the phone (a buff day at a time, two boxes a line, the people on their own line under the time);
  the 66 Exalted researches (outof.games, sums checked; src/data/prep-costs.ts). A calculated buff takes the Refined and the general
  speedups first; the others count what is left.
  24 Dec 22:13 "fix it": the general speedups and the Refined can be typed on every card (Research: both; Training: general). Left
  alone the box says what the cards before left (dashed); typed, it is that card's own number and the next card follows it; emptied,
  it goes back. Someone who only researches fills only the Research card. The research pick, in her order: Research Center (the
  general research, by tree: Growth, Economy, Battle; WOS Nerds wos-data 6f781f6, 191 researches), Helios by troop, Exalted by troop.
  The points are the ones already captured (data/captures/wostools-daily-brief.json, "svs"): speedups 30 a minute for construction,
  research and training on days 1, 2 and 5; Shards 1,000; Refined 30,000 for buildings and for research; troops per tier on day 4.
  No points there for research power, so the general research scores its speedups only.
  24 Dec 22:24-22:52, her on the preview (abc8dd89): the estimate sits inside the open calculator, on the Add button's line, 18px
  (was 24, outside); names and pictures come from the state's rosters by in-game ID (the accounts table has no name: she saw her
  ID); for admins the one who has the spot has Remove, not a second Confirmed, with Undo in the toast; the lists follow what the
  player types (his estimate live, the rest when he leaves a box). Seen in her Chrome after a reload: her saved amounts came back,
  her row shows her name, picture and 3.3M. So saving works on the preview.
  24 Dec 22:59 (her: "Why the fuck are not all the changes I'm talking about on the preview right now?" - what she describes is
  built and pushed to the preview, not asked about again), on the preview (1cd7cf85): no Undo in the messages; who applies is
  picked on the page, a line above the cards ("Applying as", only for a person with several characters of this state: main, alts,
  farms; main.ts prepSource gives them, the page keeps the pick); two lists show their times in two columns, the people on their
  own line under the time, an opened spot's applications above the times; the boxes that start with what is left are boxes as the
  others, the green "left" saying where the number came from. The lists are drawn again a moment after a box is left, never
  during a press.
  25 Dec 03:01-03:05, her: the "Applying as" list on the page is gone ("I don't like the fucking lists ... swap accounts like any
  normal site would"). Swapping is in the bar's menu (top right): a person with several accounts has them at the top of the menu,
  main, alts and farms, picture, what it is over the name, the one they are on ringed; a tap swaps on the page being looked at
  (player-profile.ts accountMenu, main.ts data-switch-account, setActiveAccount). Preparation and the bar go by accountOnAny(), a
  farm too; the other pages go by myAccountRow(), for which a farm is its main. Own accounts' names and pictures come from what
  the game said (gameReads), others' from the rosters. Two columns of times keep every row one line ("2 columns are useless if
  the rows are taller"): the time, one picture (who has the spot, else the best applicant) and "+2", Apply; names and estimates
  on pointing at the picture and in the opened spot above the times. On the preview: acae86bc; seen in her Chrome (her main and
  seven farms in the menu with names and pictures).
  Still missing: notifications (need a table: described to her, no yes yet); game pictures for the picker (she would send them);
  Helios Healing / First Aid / Training (outof.games rounds their last two levels).
  Costs: buildings and research from guides, not checked in the game; training times match her screenshots of 23 Dec 18:07-18:15 (Drive).

## Fortress: filling in the season after each battle (26 Dec)
- Live 26 Dec (her "Straight to live"): Edit on Phase, Season plan for an empty season, the drafts' list on a phone.
  Rules in notes/pages/fortress.md, last section. On the preview too, the same as live.

## SvS Preparation: Edit per tab, RELEASED to the live site 29 Dec 23:43 (her "Yes"), preview has it too

- Each research tree and the eight buildings have Edit: Max levels, Reset levels, Clear plan, each with Undo (branch
  calc-levels, which joined prep-phone with the site of 29 Dec). It had been approved on 26 Dec and forgotten on its
  branch. Training gets no Edit unless she asks.
- The trees no longer fade at the bottom; they scroll until the last row stands whole, with room under it.
- "More buildings": only ideas were given to her (one "Other buildings" card with a build time typed in, or every
  building as its own card, which needs guide times and her pictures). Nothing built; she decides.

## SvS tabs for players: RELEASED to the live site 27 Dec 02:13 (her "Yes"), b40b6fe5, preview has it too

- Side by side is no longer admins only: svsHiddenTabs (main.ts) hides it from players until this SvS's opponent state
  is set (her, 27 Dec 02:03). Battle and Rules: opened 28 Dec. Small accounts still get only Preparation.
- Checked on a local copy (not an admin: with the opponent Preparation + Side by side, without it Preparation only).
  Not checked with a real player's account. Branch side-by-side-opens.

## RELEASED to the live site 27 Dec 02:56 (her "Yes"), 49023aa0, preview has it too: four fixes

- Game data (src/data/game-reads.ts, new): every account's read is stored in one place (GameReads), where the Furnace
  level is at least the last level read (her: "they are at least the last level read"); an alliance's roster laid over
  a read replaces only what a roster knows; the Furnace level is a required field of a read; missing data never counts
  as a small account. Cause: the roster's overlay left the Furnace level out, so every account under a newer roster
  counted as small (Mr Boombastic was sent from Admin to the calendar and would not get Side by side). It had been
  fixed on 18 Dec 20:04 (35e2b628) and the next commit, a note, put the old file back (09d06764).
- The build now runs tests/game-reads.test.ts and tests/plain-name.test.ts (package.json): a failure stops the release.
  The older tests are not in the build; css-tokens still reports four names the code sets at run time.
- Styles: var(--muted) never existed; ten rules (fortress.css, tyrant-roster.css, attendance-page.css) use
  var(--text-muted). Shown to her: Fortress > Leads "No one yet." and the New appointment's TITLE label.
- Leaderboards: Hero Power Without Equip and Hero Equip Power are on none of them (boardsFrom, state-leaderboards.ts).
  The profile still ranks Hero Equip Power when there is no Hero Power rank; she said leaderboards only.
- Name search (plain-name.ts): the letters found by going through the state's 676 names, drawing left out, a letter
  listed in one case read in the other. "tif", "daddy" find Santa Daddy Tif.
- Not checked on a real phone or with a real player's account. Not opened: a comparer who really is a small account is
  still sent from Admin to the calendar (told her, she has not answered).
- Still waiting on her, not live: the Edit per tab (prep-phone 99b8ee89): the arrow back at the end of its line with
  Edit to its left (asked 26 Dec 15:42), then preview or live.

## Compare stuck on Updating (her, 27 Dec 23:30) - LIVE 23:38 (4c53e842, her "Yes"), preview 244212cf
- Cause: after Refresh the page read the pair once and nothing drew it again, so "Updating" stayed until the next tap,
  though the database had finished (read_at 21:14 UTC, refresh_asked_at empty). The render's copy "read at once", so
  renders never showed it.
- Fix: branch compare-looks-again (from main), src/main.ts: while the pair is being read the page looks again every
  15 seconds by itself, and once more when the 10 minutes are over. Tried locally with a copy that takes time to read:
  live code stays on Updating for good, the fix goes back to Refresh by itself (after the read, and after 10 minutes
  when the read never comes). Not tried on the real site.

## Export's text for the game (28 Dec 00:30) - stopped, nothing built
- Known from her: the game takes 512 characters and 11 new lines a message; two slots fit a row; the shape she picked
  for the game is "· slot · slot ·" on each row; one choice that moves to the next message (1/2, 2/2); full text or
  game text is a pick ("I think"). To "shall I draw the third button?" she said "No, it's fine", then "No" when I
  started building. Her answer (28 Dec 00:32): no drawing and no building for now, the Export is left alone tonight.
  Nothing is built. It waits until she raises it again; where the full text / game text pick goes is still open.

## Inbox, Submissions, account pages, publish question (28 Dec 21:00) - live 28 Dec 23:30 (with edit-one-way)
- On top of edit-one-way (goes out with it). Her mockups of 28 Dec 19:30-20:39, her go 20:40.
- src/ui/inbox.ts (one class a kind of notice), src/ui/submissions.ts (cards; all five alliance events; Review in the
  page), shell.ts ACCOUNT_PAGES (name in the cutout, title, logo goes back), battle-planning.ts publishQuestion.
- Only the R4s of the member's own alliance get a submission (and admins); members submit for their own alliance only.
- Database run 28 Dec 23:26 (supabase/inbox-notices.sql, end of result-submissions.sql), tried undone first.
- battle_drafts 17 and 23 (2 Jan plan and map) shared at the release.
- A member's Championship has no group ranking to submit (only R4s add it, after the rounds are saved): its card shows
  the event's logo where the place would be.

## Sign up (28 Dec 22:19-22:53) - live
- A player making an account could not use backspace (box and phone unknown; not reproduced here). The likely cause taken
  away: the boxes are never drawn again while typed in or after an error (sign-in.ts showFound, showState). If it is
  reported again: ask which box and which phone.
- The box says In-game ID (required); without it Sign up says so and keeps the username and password.

## Login request cards (28 Dec 23:34) - branch login-code-state, waits on her yes for the database change
- No "Make a code" once a code is made (works 3 days) or the request is over; the card says who made it.
  supabase/login-help-state.sql, not run. Asked again after the code: the button is back.
- Open: she thought a private version could stay private; the new editing has one shared version. Ask what she wants.

## SvS rules' pictures (29 Dec 02:10) - live
- Location, Battle and Other (Global in the picker, Tyrant too) are her own pictures: public/images/rules, battle-map.ts RULE_ICONS.
- Waits on her: an X on the Inbox line on the phone; Private back for plan versions; the login-code-state database change.

## SvS rules' title and publishing (29 Dec 06:36) - live
- Her VS between the states, the numbers in its blue and fire (battle-map.css .bt-rules-heading). Where a plan stands is a
  button (battle-common.ts editBar, seenIcon): Not published asks to publish, Published to unpublish.
- Everything else too (her, 29 Dec 08:44: "i want everything else fixed"): after a minute away, or 5 minutes on a computer when
  the window is picked again, the calendar, alliances, transfers and every list are read again (main.ts freshenPage).
- Messages: the red dot only, no popup (her, 29 Dec 08:44). Phone notifications: later.
