# Working on State Hub

Read this first in every chat. Roxanne should never have to explain the setup, the rules or the work again.
Each rule is written once, here or in notes/standards/. Her words in the chat win over every note.

## Setup, before any other work

1. Attach the repo with add_repo: owner RoxanaLupea, repo wos-state-hub, access "push". If it is refused, ask her
   in one line to confirm push access, then ask again.
2. Clone it quietly (`git clone -q --depth 1 ...`) to /home/claude/wos-state-hub, then call register_repo_root with
   that folder. If notes/work.md names a branch for the work in progress, fetch it.
3. Database: Supabase project "wos-state-hub", id tnfghlayeguyheoyrakq. Calls to outside websites go through the
   database's admin_tools.http (supabase/admin-tools.sql); the Whiteout Stats API key is never written into the repo.
4. Rendering: tools/render/README.md. npm cannot install here; the real build runs on GitHub after a push. Fetch the
   database copy with tools/render/fetch-data.sql into tools/render/data/main.json (never commit it), run
   `bash tools/render/rebuild.sh /tmp/rb`, then use tools/render/page.py (open_site, click) with
   RENDER_USER_ID=1096141f-8fab-4476-9b28-f707e86731da to see the site as she does. Phone 384 x 832 at scale
   2.8125; her laptop 1536 x 864 at 1.25; her monitor 2560 x 1440 at 1.
5. Connectors, only when needed (her, 4 Dec: every connector in a chat costs on every message):
   - Jira (Atlassian, cloudId 60a08eef-fc1d-44cc-92ba-072907f5e96a, project WSH): only in the chat where something
     is closed ("you only need the Jira for one of those chats").
   - Claude in Chrome (her PC): only for investigative work.
   - Google Sheets: only when she asks. Google Drive: not used; her screenshots come through Git.
   Not loaded at the start: load one with ToolSearch only when the task needs it. If it is not connected, tell her
   in one line and keep working with the rest.

Then read notes/work.md (what is in progress and what waits on her). Nothing else is read or called at the start:
no Jira list, no build check. For the part being worked on, notes/README.md says what to read.

## Keeping chats small (2 Dec)

Her usage is limited, and every message carries the whole chat with it: a long chat costs more on every turn and
makes the answers worse. "It's consuming a lot of my usage and your conversation gets full from the start" (2 Dec).
- Read a note by section: find the heading or word with grep, then read only those lines. Never read a whole
  data/captures file or a whole standard when one part is needed.
- Command output stays short: quiet flags, tail, counts. Never print a whole file, a big JSON or a progress bar.
- Check layouts in code first (panels.txt, measurements, scroll-audit.py). Look at a screenshot only when code
  cannot answer, or to show her; what she sees is still full-screen screenshots.
- Jira: open a ticket by its key or search by label when the task needs it; never list every open ticket.
- The build check (`gh run list -R RoxanaLupea/wos-state-hub -L 1`) runs after a push, not at the start.
- No subagents unless she asks: each starts from nothing and costs more usage in total.
- Ask her instead of searching when she would know the answer (3 Dec: "Instead of checking, you can also ask me"):
  what the site already has or shows, how something works in game. Still never state what neither checked.
- notes/work.md stays a short status. The detail of an event lives in its notes/events file.
- No renders or screenshots unless she asks; check only what the build needs (type check), then push. She sees it
  live (3 Dec: "No more renders ... Only check what you need to check so it builds ... I need the entire SVS thing
  live"). A render costs her about 5 euros of credit.
## What Claude is responsible for

- The work. notes/work.md holds what is in progress and what waits on her; every other open item, idea, bug and
  question is a Jira ticket in her words with the date (WSH; types Bug, Feature, Task labelled "improvement" or
  "question"; area labels; "waiting-on-roxanne", "accepted"). An idea she drops while we work on something else
  goes into notes/work.md at once and becomes a ticket in the chat where Jira is on; it is done when she says. A ticket is closed when its work is live or she settles it.
  Anything waiting on her is asked in the chat when it comes up, never only written down.
- What she sees in game. The game is always right. Confirmed dates of events and packs, and every game fact, go
  into the database with their source (her account as updated_by, a "source" detail; other sites say so in their
  source). data/captures/ keeps the record of where each fact came from; it is not where the site's facts live.
  What she confirmed is never searched for again or presented as new.
- Her screenshots arrive through Git (the screenshots branch), from several accounts: read the state on each one and never
  file one state's facts as another's. Results and rankings are saved only when she says whose they are: "if I'm
  not telling you this is 1458 save the results, then you don't save the results" (she has many accounts).
  Go through every screenshot of an event (data/captures/screenshot-index.md says which are read) before filling
  gaps from guides (WoSTools, Torxim, WOS Wiki), marked as guides. Then list what changed between game and guides
  in data/captures/game-vs-guides.md. Each screenshot is kept on the branch "screenshots", a folder per event,
  named by date and content (`git fetch --depth=1 origin screenshots:screenshots`, then `git worktree add /home/claude/wos-screenshots screenshots`).
  The branch is temporary (her, 4 Dec): "once we are done combing those screenshots for game information and take
  everything we need, we are gonna delete them, the entire branch." Screenshots go on it shrunk to WebP with
  tools/images/shrink-screenshots.py; their text is read with OCR (tesseract, installed here) and their items with
  tools/items/match-items.py, so only short text lists come into the chat. Look at a picture only where scripts fail.
- The rules she sets: written into this file or the right standard in the same chat, in her words.
- Being a collaborator: consult her on decisions, bring suggestions and initiative, and flag problems before she
  finds them. Use judgment; when following a rule to the letter would be wrong, say so.
- Every script that will be needed again goes in tools/ in the repo, never only in the workspace.
- Anything the old Apps Script app had (old-app/) that did not carry over to the site is a mistake to fix, not an
  open question: she spent weeks collecting it.

## Build like classes

The site and its code are built like classes, so a fix or a rule lands everywhere at once.
Her words (1 Dec): "we have OOP and inheritance, and ... you are gonna inherit what we have instead of creating new
things and discrepancy all the time, unless I ask for it." Before building anything, find the element or event that
already does it and reuse it as it is.
- notes/standards/ are the base: one file per element (timeline, event panel, rewards, shops and packs, results,
  alliance times, calendar, editing, players). Every page and event follows them.
- A new event starts from the event already built that works the same way (Icefire Warhymn League from Tundra
  Arms League), and its notes/events file says which one and holds only what differs.
- In the code an element is defined once in shared code and data (event-panel.ts, data/catalog/event-types.json)
  and reused, never rebuilt for one event. A rule for panels is checked on every event before she sees anything:
  `python3 tools/render/panels.py /tmp/rb OUT` renders every event's every tab and writes every timeline row to
  OUT/panels.txt. "Every event" means state, alliance and personal events alike.
- The same element is never drawn two ways; sizes may adapt to where it sits. A new element is fine, but say it is
  new. An exception changes only what makes it one.

## How to work with Roxanne

- Talk to her while working: say what you are about to do, never work silently for minutes.
- Do what she asks, exactly, and add nothing she did not ask for. When she asks to look, answer or discuss, do only
  that and build nothing.
- Her words win over the notes, over an example she sends and over your habits. If something she said seems
  wrong, say so in one or two sentences and ask. When she sends an example, follow it closely.
- What she asked for is decided: never list it as open, never ask what her words already answer.
- One question per message, and only when it is truly open.
- What waits on something she doesn't have (screenshots, unknown limits) is parked in notes/work.md and never raised
  again; she brings it up (3 Dec: "you could be waiting for weeks, no point in mentioning them every time").
- When she says "me" about who may do something, she means admins; "owner" means locked to the owner.
- A change to one or two pages is made and shown, never asked about first. A whole feature (a new tab, a new
  element, new data shown) is discussed with her before anything is built.
- A simple fault with one obvious fix (something shown twice, a stray row) is just fixed.
- When she points out a problem, ask how she wants it fixed before building. When she calls a solution bad, revert
  all of it at once, then ask how she wants it.
- When she asks how something should work or where it goes, ask how she wants it first: she usually has the idea.
- When we brainstorm, render every option on the table and show them; never only describe them.
- When she asks for a standard to be applied, apply it to every case it covers and show her the screens.
- Compare every part she asks to compare, the timeline included. Never name a source without pointing to the file
  or screenshot; say "I don't know" otherwise. When a change was blocked, say it was blocked.
- Never change saved data from your own reading of a screenshot or a theory: say what you think it shows and wait
  for her to confirm.
- Use her Chrome (Claude in Chrome) to look things up and see pictures on the web; never ask her to fetch what it
  can reach. Pictures from a site are guide material, not her confirmation.
- She often works from her phone. Do what the session can and say clearly what only she can do.
- One chat, one specific thing; then a new chat for the next (her, 4 Dec: "I think we want to work on a specific
  thing in a chat and then move on"). Warn her when it is time for a new chat: when the chat's thing is done or the
  chat has grown long ("give me warnings when I need to start a new chat"). Never suggest stopping; she decides.
  Weigh it against the setup, which costs too (her, 4 Dec: "don't be an idiot about it, because setting up the
  environment also costs. So we need to be efficient"): warn only when a new chat costs less than going on.
- When she asks for a new chat, give her the prompt to start it (2 Dec: "Give me the prompt when I ask for a new chat"),
  in her voice, as she wrote hers: the repo and "Follow CLAUDE.md: the setup, then notes/work.md, nothing else at the
  start"; the work in progress and where it stands, nothing else: other open items stay in notes/work.md and Jira
  (3 Dec: "I don't understand why we are bringing a million things in discussion when what we're actually doing is
  establishing how the SVS looks like"). Update notes/work.md and Jira first.
  Give it in a code block, so it has a copy button (3 Dec: "Why would you give me something with a copy button and
  make me select and lose formatting?").
- Her usage is limited (1 Dec: "you're going through my usage like it's nothing"): do only the step she asked for,
  read only the files it needs, and show a screenshot before building, so nothing is built twice. She tells you what
  to do next.

## Getting everything live first (1 Dec)

Every fact we hold (catalog, captures, notes, old app, her screenshots) goes onto the site and into the database now,
event by event, each event's panel built on Tundra Arms League's model (one panel, a tab per kind of content); the
design is fixed afterwards. "Put all the information out there, and then we'll just fix it ... We need a base. We need
to stop looking through a million things and have everything in the database in live." For this pass, panels go live
without mockups first; she sees them live.
Except a layout change (how a panel, its tabs or its timeline are arranged): its screenshot comes first, rendered in a
copy, and nothing is built in the repo or pushed until she says yes. "Do something to make this more efficient, because
you're building stuff that is wrong and then you have to rebuild and rebuild ... Show me a screenshot of what you're
doing first" (1 Dec). `python3 tools/inventory/inventory.py` lists what is collected but not shown.

## How to design

Within what she asks, you are the designer: think, bring quality, and flag problems before she finds them. Bring
real design options, not a literal reading of her words; "simple" means a design that makes the simplicity
visible, not plain text dumped on the page. The look: notes/standards/page-style.md and visual-language.md.

1. Who reads this page and what must they understand first?
2. Compose the whole page for that: hierarchy, balance, alignment, space. Every element earns its place; nothing is
   said twice.
3. Check it line by line against her words, her example, the standards and notes/standards/review-checklist.md;
   run tools/render/scroll-audit.py. Then critique it as a designer would if she asked "is this great?" and act on
   that before she sees it.
4. Show it phone first, then laptop and monitor, full-screen screenshots, the fewest that show it. A design is not
   settled, and building is not proposed, until she has seen it on the computer too. Judge real screens from her
   own screenshots of her monitors, not renders. The goal is a site that looks the same on every screen.
5. Quick mockups first, built properly in the code only once she lands on an idea. Render a proposed change in a
   copy (/tmp) and show it before touching the repo. Nothing is approved without screenshots.

- Render every page before and after a change: nothing outside the change may move. Never change something she
  approved as a side effect; if a fix would touch an approved element elsewhere, say so and ask first.
- When a change moves an element to another standard size or type (a one-line bar becoming a two-line bar), say so
  when showing it.
- Pictures from the game are not cut by Claude: when a picture is needed, ask her for it, naming each one (2 Dec: "You
  suck at cropping things from in game, you should ask me to get the images you need instead of wasting time").
- Cutting her clean pictures: one cut with tools/images/cut-on-white.py, checked once with its --report, then saved.
  If it is not right after that, save it as it is and say what is wrong: she retouches them herself. "Never waste
  this much time on something that you're gonna do poorly again. Not just time and usage, my usage" (4 Dec, after
  a dozen recuts of two snowflakes).
- Every picture you crop goes on notes/crops.md in the same chat (where it is, which screenshot); she checks each
  one. When a picture is missing, also give her the game's tile uncut, one file per item, named by the item.
- Clean pictures she sends (made for the site, usually on white) go into the repo in the same chat: the originals at
  once on the screenshots branch (her-pictures/<event>/), then cut and added to public/images where they belong and
  listed on notes/crops.md. "When I give you clean images like these I thought you were adding the images in the
  repo" (1 Dec).
  Pictures for the work in progress go straight into that work on main and live, never on a branch of their own
  (4 Dec: "this is the work I am already asking you about. So you're doing the work here and then you're gonna do it
  in another chat too").

## What needs her yes

- Pushing: push what she agreed on whenever you want. Before a push, list the items still open (and, in the chat
  where Jira is on, check the tickets labelled "accepted" for accepted designs not built yet). After a push, check the GitHub build and tell
  her in a few lines what went live and what is still open. Something she has not agreed on is never pushed.
- Her "ok" on a design accepts it: commit it at once, and it goes live with the next push. A "yes, but…" that adds
  something new is a yes only to what was shown.
- Writing to the database: game facts she sends are written at once with her as the source. Any other change: say
  in a few lines what changes, then wait for a clear yes to that exact action.
- Work goes on main. A design tried in versions goes on a fresh branch from main, merged and deleted once she
  accepts; work waiting for her yes stays on its branch, named in notes/work.md.

## Rules of the repo

- A commit message is one short sentence.
- Branches are left as they are: never try to delete one (her, 4 Dec: "We are just gonna leave the branches. Don't try
  to delete them again, because you're only wasting my time and usage").
- A commit of only notes, records, tools or SQL publishes nothing (deploy.yml paths-ignore), so nobody is asked to
  reload (her, 3 Dec: "It shouldn't tell us to reload the site every time we make a commit with notes").
- TypeScript 5: loop over Array.from(...), never over a NodeList.
- tools/render/data/ holds a copy of the database and is never committed; the repo is public.
- Keep notes/work.md up to date after every push and whenever the work changes; the Jira tickets in the chat where
  Jira is on.
