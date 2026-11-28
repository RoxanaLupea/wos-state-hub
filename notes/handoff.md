# Handover: where the work stands

Do CLAUDE.md's setup first. Rewritten 27 Nov, night. Keep this file short and current: what
is live, what is next, what is open. What was done goes to notes/history.md, not here.

## Why we are redesigning

The site was first built squeezed into narrow widths, and poor decisions were made for lack
of room. On 26 Nov Roxanne set the common screen, 1920 x 1080, as the resolution we design
for, then the site is made to look the same on every screen ("take back all the poor
decisions we made because we didn't have enough width"; design-decisions.md, "Redesign for
the common screen"). We go through the site screen by screen with her, phone first, and fix
each one for that resolution. That is the list below. It must not be forgotten.

## How to work (her words, 27 Nov night)

"Your job is to be a better chat and be thorough, professional and systematic." The last two
chats applied her rules only on the page she was looking at; she found the gaps herself.
- A rule for panels holds for every event. Build it once in the shared code and data, never
  in one event's branch, and check it on every event: `python3 tools/render/panels.py /tmp/rb
  OUT` renders every event's every tab and writes every timeline row to OUT/panels.txt. Go
  through all of it before showing her anything.
- "Every event" in her words means every event: state events (SvS, Sunfire, Tyrant, TAL),
  alliance events and personal events alike.
- Don't say something is done or live unless it is on main and the build is green.

## Branches

- main (live): everything up to 27 Nov night, pushed with her yes: the panel audit (results on every
  event, timelines without mail rows), the shops as game cards, SvS results from the numbers, ticket
  lines, Flame and Fangs (Timeline and Shop, its plan with preparation dots and cores, the shop's
  extra day dashed, red colours, its preparation on the calendar as growing dots).
- Pushed 28 Nov, 16:10 (her yes, build green): DVL and dvl times from Ace007's chat, other alliances' placeholder times
  removed, Foundry's battle-day card opens its panel, and the alliance-times feature on Foundry's and Canyon's Battle row
  (follow with the eye, Edit, add with only free choices, remove with the pop-up). Mockups and her words in the notes.
- Pushed 28 Nov, 04:31 (her yes, build green): Foundry (plain panel, Buildings tab, Rules, Rewards split 4 and 3 by
  colour, no rule line, no Mine, no Alliance times; result banner and times not built), Fishing's rewards as tabs
  (Club bright, skins first), Showdown's Rewards as Daily / Star / Ranking tabs with Daily by colour and Victory Points
  kept for results only, her crops list (notes/crops.md), the mockups (Foundry result, Foundry tabs, Showdown Results).
- wip-27-nov: behind main; delete it once the live site is checked with her.
- screenshots: her game screenshots, a folder per event (no code).

## Now: the panel audit (27 Nov, night)

She found agreed rules missing from some panels. Found by rendering every panel:
1. Results (accepted 27 Nov night: "Yes, I like the add results"; committed on wip-27-nov): one rule for every event with results, from the event's own entry in
   event-types.json; no Results tab until the run has results; the trophy Results button in
   the head for whoever may add them, once there is something to record. Was coded only for
   alliance events: SvS and Sunfire showed a Results tab with only the Records link and no
   button; TAL and Tyrant opened straight into a form with Save; Showdown's Total score
   showed an empty 0-0; Foundry and Canyon showed the button from Voting day.
2. Rewards and shops saved as text, so they skip the reward standard and the Merchant tab:
   Hero's Mission and Vision of Dawn rewards, Wander Theater's Bizarre Bazaar. The Emporium of
   Enigma shop shows nowhere from Frosty Fortune; Crazy Joe's rewards are saved but not shown.
3. Shops (her answer, 27 Nov night, design-decisions.md "Shops"): the Merchant tab becomes Shop,
   each offer a card drawn like the game's shop cards in the event's colours. Accepted 27 Nov
   night ("the shops are perfect", 4th version), committed. PC versions shown next.
4. Timelines on wip-27-nov: checked row by row, no rewards or mail row anywhere, no time
   written twice.

## Next

0. To remember (her ask, 27 Nov night): SvS gets rules, so everyone knows what we agreed with the
   other state. Specific to SvS; to be discussed with her later. Don't forget it.
1. Finish the audit fixes above, show her the screens (phone first, full screens).
2. The rewards pass (notes/rewards-requests.md 32): every event's Rewards and Merchant tabs
   follow her rules. Found and not fixed yet:
   - King of Icefield's Stage 1-7 and Ranking tabs, and Winter Siege's six tier tabs, are too
     long for a phone line (fitRewardLabels writes them very small). Needs a design: say so, ask.
   - Dreamscape's "Chapter 1"... and Showdown's "Loss or draw" labels go onto two lines.
   - Showdown's Victory Points horn has no tile.
   - Treasure Hunt Drill and Emporium of Enigma not checked.
   - Pictures to come from her: Custom Mythic Hero Gear Chest, Storm of Destruction.
3. The redesign list, screen by screen. For every event panel, ask whether its fold arrows
   stay (removed on Alliance Championship).
   1-4. Month view with the day card; Alliance Championship Timeline, Rules, Rewards: done.
   5-6. SvS panel and its Results tab: "It's good for now. Anything else can be updated later."
      (27 Nov night). Later: enter the Grants and Castle Battle Ranking Rewards (data/captures/svs.md)
      so its Rewards tab shows; the SvS rules agreed with the other state (item 0).
   7. Foundry Battle panel: designed 27-28 Nov night (notes/design-decisions.md, Foundry entries; mockups in
      tools/render/mockups/). To build: the shared Times button and legion times (kept until changed,
      academies under their main alliance), results per legion with the settled layout, no Mine, no
      Alliance times tab, no rule line. Facts: data/captures/foundry-battle.md. MVPs: "We'll figure them out
      later" (28 Nov night). The four item names (statue, puzzle piece, "?" chest, gold ticket): she will
      recognise them; tell her where to look (Foundry's Rewards tab; their crops in notes/crops.md).
   7b. Foundry built 28 Nov night, live 28 Nov 04:31: the generic glass panel with lines in the site's colour,
      no rule line, no Mine, no Alliance times tab, the Buildings tab, Rules and Rewards (split 4 and 3 by
      colour). Still to build, needing database changes and her yes first: legions with their kept times
      (the Times button) and results saved per legion, which the result banner shows (mockup accepted:
      tools/render/mockups/foundry-legion-result-game.py). Her crops to check: notes/crops.md.
      After Foundry is pushed: show her Fishing and Showdown split 4 and 3 by colour ("you will have to show
      me, but after we see the foundry and push it"). Later: Fabian with his skills on the Rewards tab.
   8. Filters.
   9. The account menu.
   10. Week view: "exactly like the month, but for a week" (28 Nov night).
   11. Year view.
   12-19. The other pages (Fortress season and rewards, Invites, New group, the State page, My
       alliance pages, the player profile, Submissions, Transfers), one at a time.

## Questions still open (one at a time, never dropped)


- Showdown's trucks (Roxanne, 28 Nov night): "we don't explain what they are, how they work, if they give anything,
  what do they give. And there's an expert for it too. I don't know. Maybe later." To come back to.

- Shops on the biggest screen: a proposal for scaling them is with her; she decides (27 Nov night).
- Flame and Fangs' shop, Fire Crystals: a guide site's picture shows x5 with "Left: 6", the site has
  x9 with limit 8. Needs her game check before anything changes.
- Mine on the personal events: she said Mine is only for events with something to record; which
  keep it is asked (27 Nov night).

- Fishing's ranks with 7 rewards: how should the 7 sit? (built as 3 + 4, not confirmed)
- How many days old is 1458? (the Champion Shop's amounts depend on it; saved: over 448 days)
- Alliance Championship Ultimate rank 2: is the 25.6K orange tile the Championship Badge, and
  should ranks 2-3 be 25,600 (the site has 19,000)? (her mail screenshot: screenshots branch)
- How should "ROUND 1 - GOLD & SILVER" fit on one line on the phone (TAL timeline)?
- The Harvest Festival concierge mockup waits for her feedback and her rewards/packs screenshots.
- Older open items: notes/history.md "Still open" and "Open", and design-decisions.md "Open".

## Waiting for their design (do not build without her)

- Alliance times, accepted 28 Nov (mockup tools/render/mockups/foundry-battle-legions.py), one shared feature for Foundry,
  Canyon, Mercenaries, Bear (2 traps) and Crazy Joe (Tuesday and Thursday, each kept): members see the times they follow
  under the event's row, "Follow another legion" opens every alliance's times in time order with an eye after each name,
  Done closes it; R4s get Edit after the row's name: saved times fixed but for the time box, a bin after the name that asks
  in the site's pop-up, "Add legion" (clock icon) with the alliance and the legion picked apart, suggested on the first one
  not set, before Cancel and Save. Times are kept for every following run. Built 28 Nov for Foundry and Canyon
  (src/ui/alliance-times-rows.ts, catalog timesOnRow/groupWord; follows kept in the player's choices: followedScheduleIds
  for other alliances' times, hiddenScheduleIds for their own). Still to do: Bear, Crazy Joe and Mercenaries ("add time
  per event", where it sits to settle with her); Tundra Arms League (state planners or admins, legions without a preset
  time, each match's time set after the game shows it); R4s adding and removing times needs a database change (today only
  the owner may insert and delete schedules, supabase/access-by-role.sql) — ask her before; the calendar still shows every
  legion, not only the followed ones (27 Nov decision; ask her).
- Following ("add to my timeline") is now part of the feature above ("Follow another legion").
- Alliance times (28 Nov): only DVL's 9 and dvl's 3 times from Ace007's chat are saved; every other alliance adds its own.

- Adding results in place for Foundry, Canyon, Showdown, Winter Siege, TAL and Tyrant (their
  Results button opens the old forms meanwhile). Foundry's results element is also TAL's.
- The admin menu, where event dates and repeats will be changed.
- Submissions page design and its GIFs (remind her).
- The event tier's tiny edit picker, the tier saved per run.

## Renders

tools/render/README.md. Phone 384 x 832 at 2.8125, her laptop 1536 x 864 at 1.25, her monitor
2560 x 1440 at 1. Whole panels: tools/render/panels.py.

## Accepted, to build for the next push
- Showdown's Results tab (accepted 28 Nov, mockup tools/render/mockups/showdown-results.py): the view is accepted; its
  editing (each day's points on both sides, the MVP with the player search) is to mock next, then build.

## Waiting on Roxanne
- Whether every timeline's times (the phases' 00:00 on every event) also get the small UTC, as the legion times now do.
- Push of the legion times' UTC (committed 28 Nov, not pushed).

## Ideas to do later (Roxanne's, kept here until we get to them)
- Move the work tracking to Jira (Roxanne, 28 Nov): "link these to a Jira project and have everything there with different
  categories like bugs, features, improvements ... it goes into the ticket descriptions with pictures and everything, data,
  requirements". Plan: the Atlassian connector; CLAUDE.md and the standing rules stay in the repo; every open item becomes a
  ticket. After Bear, Crazy Joe and Mercenaries ("we're gonna do the Jira thing after").
- Personal rally tracking for Bear (Roxanne, 28 Nov): maybe later, each player keeps how much their rallies hit, private.

