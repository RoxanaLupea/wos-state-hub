# Results

Applies to every event and page. A page or event never draws this element another way; an event's own file says only where it differs.

## Decisions

- Alliance tags on result cards are written without square brackets (Roxanne, 14 Dec 12:16 Canyon, 16:42 Foundry,
  Showdown, Winter Siege). Players' names keep their [TAG] prefix.

- Canyon card APPROVED as a mockup (Roxanne, 14 Dec 12:31: "Ok, I like it"; tools/render/mockups/canyon_mock.js):
  one card per legion in Canyon's orange (#E08A45 to a lighter orange of the same hue, #E9AB79, at the calendar bar's
  strength); her podium shields (results/podium-1..3) rise out of the top as far as Victory does on Foundry, side by
  side with space between the wings, 1 in the middle a little bigger and higher, each alliance written inside its
  shield (tag without brackets, name small, state, points), no glow; one line per stat as the game's mail: the MVP's
  picture, name, the stat small under it, then their part / the total; Members with the personal points, place
  numbers white; Edit in the head. Not built yet.

- Edit, every event with results (Roxanne, 14 Dec 11:21: "that should be how all of them are done"): once results
  are saved, Edit is in the event's head in Add results' place, never on the tabs' or legions' line; Cancel and Save
  stay on that line while editing. Foundry and Championship moved there 14 Dec (preview).

- Players of our alliance in results (MVPs, battle MVPs, members), old results too: always matched to their game
  account's ID, so the card shows the account with its picture; the written name only when no account is found
  (Roxanne, 14 Dec 06:39: "we should always try to match an id to display the account with the pic"). Matched by ID,
  the player shows the tag of where they are now (her, 15 Dec 04:00: "wherever they go, they get the tag"); the tag
  written in a result only decides between players who share a name.

- Each alliance records its own result for alliance events: Foundry, Canyon, Showdown,
  Winter Siege and Alliance Championship. Foundry and Canyon record one result per
  legion.
- Recording results is offered, never required, for every event and every field. An
  alliance records what it wants, or nothing.
- Per-member records, as the xSK sheets kept them, are an option for every alliance:
  each member's attendance, average, best and worst score and absences per event,
  worked out from the member lists in the results. Players are matched by their
  in-game id, and each player keeps their past names so a renamed player still
  matches.
- Entering member lists: first a paste box, where an R4 pastes what any AI app read
  from the screenshots, using a prompt the site gives, and the site matches the
  names. Uploading screenshots straight to the site (a vision model on Cloudflare's
  free plan, through a Supabase function) comes after tests show it reads them
  correctly. Gemini's free tier cannot be used, because its terms allow only paid
  use for users in the EEA, Switzerland and the UK.
- A player's own page shows them their own results and statistics.
- Both of the above come further along the line, not with the first results work.
- An alliance that leaves the state is marked with the day it left, never deleted. It
  disappears from the calendar, the filters and the forms; its past records keep its
  name. FUN left in the transfer that started on 9 Nov 2026: its times are removed, the alliance stays for the
  forts it held in season 16.
- State mergers are part of the logic from the start, even though 1458 has never had
  one. After a merger the game keeps each old state's presidents as Previous
  Presidents, and the site keeps its records the same way: each old state's history
  stays whole, and the merged state's starts at the merger.
- Each alliance's settings have a results section, run by its R4s and R5s, with one
  switch per event, all on by default. Switching an event off hides its results for
  that alliance, both the fields to fill in and where they show. Nothing recorded is
  deleted, so switching it back on brings everything back.
- Results of alliance events (Foundry, Canyon, Showdown, Winter Siege, Alliance
  Championship) are entered by the alliance's own R4 or R5, and only if the alliance
  wants to keep its history.
- An opponent alliance is known by its state and tag, and notes on it stay with it,
  so they are there whenever it shows up again. Only R4s and R5s write and read them.
  They see the notes of every 1458 alliance, and can turn off, in their own settings,
  the notes of other alliances or opponent notes altogether.
- Opponent notes can be translated, because they may be written in Japanese, Chinese,
  Korean, English or Turkish. DeepL's free API does it, called through a Supabase
  function so its key stays secret. A note is translated the first time someone asks
  for it in their language, and the translation is kept with the note.
- Results, every event (Roxanne, 27 Nov): "if at the start, when we have no results recorded, we
  should have a button instead of edit. We should have a button that says add results, and then
  they get the template in which they can fill in stuff, and this should be the common practice.
  Because before they add results, there should not be a results tab." Alliances without
  screenshots sent "have to be able to edit in place".
  Every event means every event with results, state events too (Roxanne, 27 Nov night: "the
  results are added, so then there is no results bar if they're not added and the top bar gets
  an add icon, it's not applied for svs so clearly you didn't cover all event panels").
- Who adds results (Roxanne, 27 Nov): "Our R4s need to know that add result is an option...
  Members should be able to add them. But they need to be confirmed by an R4."
- Adding results, every alliance event that has or can have results (Roxanne, 27 Nov):
  - The button is generic, "somewhere on top, and again it has to be graphical. It cannot be
    just another text on the ... bars, the navigation in the panel." Never as the last element
    of the timeline: "I hate it."
  - Only what already happened is asked for: "if they're filling in results during round 3,
    but round 3 wasn't fought yet, then you are gonna only ask for the first 2 rounds".
  - Editing in place, matching what is shown: "we show 3 bars. That's how they will input the
    data ... if they tap or click on the lanes, they get selected as victory lanes, and the ones
    that are not selected are losing lanes. If they don't select any of them and they save, then
    all 3 are losing lanes." At most a tiny "select victory lanes" message, "without changing
    how the thing shows ... You're not gonna move elements to add one more line."
  - "the points, you calculate them, so they do not insert numbers."
  - "when they have all 5 rounds filled in, that's when we ... give them another option of add
    ranking", filled in place. While filling, the rank column holds arrows to move a row up and
    down; "If they don't order it properly, then we sort it at the end, so they don't have to."
- Review of results (Roxanne, 27 Nov): "For R4, the button is save. For any other member of the
  alliance who can still add results, the button will become submit. And when results are
  submitted, our R4s will get notifications." An R4 gets "an extra thing in their menu ... for
  review or something, or an inbox": "a message with a red dot telling them that there's work
  for them to review, and a link to that particular event"; on that page "they have the option
  to accept the work someone else did or reject it. And the one who submitted the work gets a
  message telling them that it was accepted or rejected, or it's pending." Members also get "an
  option ... to keep track of this" in the sign-in menu. "This is alliance based, so each person
  can edit the events from their alliance, and the R4s of that alliance get the notifications."
  One R4's answer settles it ("We don't need for our R4s to approve the same thing"); the item
  shows its status, resolved, approved or rejected, and by whom.
- Instructions while editing (Roxanne, 27 Nov): "select victory lanes" rather than "tap the lanes
  you won"; "It doesn't have to be bold, it doesn't have to be that thick, and it can be like
  blue and have a star. Mark it as an instruction." Lanes start red and turn blue when tapped.
- Review items are tickets, not messages (Roxanne, 27 Nov): "they get a red dot when there are
  open tickets. When they are solved, they don't get red dots. But all of them can see the
  history of open tickets and see how it was resolved." The one who submitted gets a
  notification that it was approved (or rejected).
- Add results button (Roxanne, 27 Nov, accepted): a trophy with a plus and "Results" under it, at
  the top right of the event's head ("Yes, I like it. And we're gonna keep it at that for now").
  R4s can edit submitted results before accepting them, "so they can accept the input and just
  fix the mistakes if there are any, without having to write everything from the start."
- Credit for results (Roxanne, 27 Nov): "when we approve something, we will have a message below
  the results saying submitted by and then the user. We want to give credit to them." The
  ranking's up and down arrows look like the site's buttons, so it is clear the rows can be moved.
- Submissions, first version (Roxanne, 27 Nov): "It's enough to have them just as links": a
  Submissions item in the menu with a red dot when something is submitted, opening a page
  reached only from there, "basically just a list for now", each one taking the R4 "to the
  exact page that the result is submitted for", to review it and "approve it or reject it".
  "I don't really care how it looks. I need it to work." The design is revisited later.
- Contributors (Roxanne, 27 Nov): results are added round by round, so several members may
  submit for one results screen; each one whose results are approved is added once, in order,
  and all are shown under the results. "I want them to be displayed like with their picture and
  their name from in-game ... I want every spot where a user is shown to be that user, not just
  text." (person-chip.ts, used under results and on Submissions.)
- Submissions GIFs (Roxanne, 27 Nov): "To make the app fun, remind me to add GIFs on the
  submission page. We need something for approved, rejected, and submissions for when they are
  empty." Open: she adds the GIFs; remind her when the Submissions page is next worked on.
- Results button, every event (Roxanne, 27 Nov night): "Yes, I like the add results." The SvS will
  also get rules: "We are gonna also add rules here so everyone can know what we agreed with the
  other state, but that's specific to SES. We're gonna discuss it further along the way".
- Showdown's Results tab mockup accepted (Roxanne, 28 Nov: "That is good"), with Edit fixed: "Isn't it like add results
  and edit, they swap places, and the edit has the design we agreed on? What's an edit on that line doing there?" Edit
  takes Add results' place in the event's head, drawn the same way (the site's edit icon over its word), for every
  event's results; Cancel and Save stay on the tab line while editing.

## Selection and bars

- An opponent is recorded as its state and its alliance, written as text; opponent
  alliances are not added to the site's alliances (23 Nov).

## Writing results straight to the database
- Write them exactly as the site's own form saves them, so the card shows them: for SvS, the days given
  (points_ours_N, points_theirs_N) and the totals as their sums (points_ours, points_theirs); preparation is left empty
  until all five days are in (main.ts, the SvS save). 1 Dec: Day I of 1458 vs 1453 was first saved without the totals
  and the card showed nothing.
- SvS preparation ranking (her, 16 Dec): "alliance points, and percentage of the total", the last two months added up,
  "visible for everyone", with a minus where the points are missing. Built under the SvS history on State > Results:
  the main alliances and their academies, a column per SvS of the last two months, Total and its share of our state's
  points in the SvS whose alliance points are recorded. Saved on the SvS's result as prep_alliances
  ([{alliance, points}]) with prep_alliances_source. 5 Dec saved from Whiteout Stats (its SvS Rankings > Alliances, free
  on the site; only the latest SvS is kept there, so 7 Nov is not available). The official API's alliance ranks need Frosty.
