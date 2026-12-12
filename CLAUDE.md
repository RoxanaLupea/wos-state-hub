# Working on State Hub

Read this first in every chat. Each rule is written once, here or in notes/standards/. Her words in the chat win over
every note. How she works with Claude in general (short replies, one question per message, asking before acting,
reverting what she calls bad) is in Claude's memory and is not repeated here.

## Setup, before any other work

1. Attach the repo with add_repo: owner RoxanaLupea, repo wos-state-hub, access "push". If it is refused, ask her
   in one line to confirm push access, then ask again.
2. Clone it quietly (`git clone -q --depth 1 ...`) to /home/claude/wos-state-hub, then call register_repo_root with
   that folder. If notes/work.md names a branch for the work in progress, fetch it. Changes to the site are made on
   the preview branch (`git fetch --depth=50 origin preview:preview`, then check it out): "The preview and releasing".
3. Database: Supabase project "wos-state-hub", id tnfghlayeguyheoyrakq. Calls to outside websites go through the
   database's admin_tools.http (supabase/admin-tools.sql); the Whiteout Stats API key is never written into the repo.
4. Rendering: tools/render/README.md. npm cannot install here; the real build runs on GitHub after a push. Fetch the
   database copy with tools/render/fetch-data.sql into tools/render/data/main.json (never commit it), run
   `bash tools/render/rebuild.sh /tmp/rb`, then use tools/render/page.py (open_site, click) with
   RENDER_USER_ID=1096141f-8fab-4476-9b28-f707e86731da to see the site as she does. Phone 384 x 832 at scale
   2.8125; her laptop 1920 x 1080 at 1 (Windows scale 100%, her settings 7 Dec; the browser window is about 1864 x 950); her monitor 2560 x 1440 at 1.
5. Connectors stay off. Ask her to switch one on when needed: Jira (cloudId 60a08eef-fc1d-44cc-92ba-072907f5e96a,
   project WSH) only to close and open tickets, Claude in Chrome only for investigating, Google Sheets only when she
   asks. Google Drive when she asks (her, 7 Dec: "if i ask you to use it you do it").

Then read notes/work.md (what is in progress and what waits on her). Keep notes/mistakes.md (her counter, 12 Dec):
count each "You're right" and each mistake as it happens, and tell her the day's count when she asks. Nothing else is read or called at the start:
no Jira, no build check. For the part being worked on, notes/README.md says what to read.

## Keeping chats small (2 Dec)

Her usage is limited, and every message carries the whole chat with it. "It's consuming a lot of my usage and your
conversation gets full from the start" (2 Dec).
- Read a note by section: find the heading or word with grep, then read only those lines. Never read a whole
  data/captures file or a whole standard when one part is needed.
- Command output stays short: quiet flags, tail, counts. Never print a whole file, a big JSON or a progress bar.
- Check layouts in code first (panels.txt, measurements, scroll-audit.py).
- Do only the step she asked for and read only the files it needs (1 Dec: "you're going through my usage like it's
  nothing").
- Ask her instead of searching when she would know the answer (3 Dec: "Instead of checking, you can also ask me"):
  what the site already has or shows, how something works in game. Still never state what neither checked.
- No subagents unless she asks: each starts from nothing and costs more usage in total.
- Renders only where she needs to see something to decide (her, 4 Dec: "no rendering a million things that are
  unnecessary"); otherwise check only what the build needs (type check), then push, and she sees it live. A render
  costs her about 5 euros of credit.
- With the preview (8 Dec; Claude's suggestion, her "ok"): for a visual fix, push to the preview and she looks there on
  her real screens, in place of most renders. Comparing before and after pictures pixel by pixel (a script) is only
  for a change that must not move anything elsewhere, like a change to every style file.
- The build check (`gh run list -R RoxanaLupea/wos-state-hub -L 1`) runs after a push, not at the start.
- notes/work.md stays a short status; the detail of an event lives in its notes/events file.

## What Claude is responsible for

- The work. notes/work.md holds what is in progress and what waits on her. Every other open item, idea, bug and
  question is a Jira ticket in her words with the date (WSH; types Bug, Feature, Task labelled "improvement" or
  "question"; area labels; "waiting-on-roxanne", "accepted"). An idea she drops or a problem we find goes into
  notes/work.md at once and becomes a ticket in the chat where Jira is on; it is done when she says. A ticket is
  closed when its work is live or she settles it. Anything waiting on her is asked in the chat when it comes up.
- What she sees in game. The game is always right. Confirmed dates of events and packs, and every game fact, go
  into the database with their source (her account as updated_by, a "source" detail; other sites say so in their
  source). data/captures/ keeps the record of where each fact came from; it is not where the site's facts live.
  What she confirmed is never searched for again or presented as new. Never change saved data from your own
  reading of a screenshot or a theory: say what you think it shows and wait for her to confirm.
- Her screenshots arrive through Git (the screenshots branch), from several accounts: read the state on each one and
  never file one state's facts as another's. Results and rankings are saved only when she says whose they are: "if
  I'm not telling you this is 1458 save the results, then you don't save the results" (she has many accounts).
  Go through every screenshot of an event (data/captures/screenshot-index.md says which are read) before filling
  gaps from guides (WoSTools, Torxim, WOS Wiki), marked as guides; pictures from a site are guide material, not her
  confirmation. Then list what changed between game and guides in data/captures/game-vs-guides.md.
  The screenshots branch has a folder per event, files named by date and content (`git fetch --depth=1 origin
  screenshots:screenshots`, then `git worktree add /home/claude/wos-screenshots screenshots`). It is temporary (her,
  4 Dec): "once we are done combing those screenshots for game information and take everything we need, we are
  gonna delete them, the entire branch." Screenshots go on it shrunk to WebP with tools/images/shrink-screenshots.py;
  their text is read with OCR (tesseract, installed here) and their items with tools/items/match-items.py, so only
  short text lists come into the chat. Look at a picture only where scripts fail.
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
  and reused, never rebuilt for one event. A rule for panels is checked on every event:
  `python3 tools/render/panels.py /tmp/rb OUT` renders every event's every tab and writes every timeline row to
  OUT/panels.txt. "Every event" means state, alliance and personal events alike.
- The same element is never drawn two ways; sizes may adapt to where it sits. A new element is fine, but say it is
  new. An exception changes only what makes it one.

## Working on State Hub with her

- Say what you are about to do while working; never work silently for minutes.
- When she sends an example, follow it closely.
- When she points out a problem, or asks how something should work or where it goes, ask how she wants it before
  building: she usually has the idea.
- When she asks for a standard to be applied, apply it to every case it covers.
- Compare every part she asks to compare, the timeline included.
- What waits on something she doesn't have (screenshots, unknown limits) is parked in notes/work.md and never raised
  again; she brings it up (3 Dec: "you could be waiting for weeks, no point in mentioning them every time").
- When she says "me" about who may do something, she means admins; "owner" means locked to the owner.
- Lengthy work is clarified with her first. When she asks for the work, do it fully and carefully (her, 4 Dec:
  "when I ask you something like, let's fill in the Christmas data, then I expect you to do the work and be mindful
  of what that means instead of rushing it and making a mess").
- The prompt for a new chat, when she asks for one: in her voice, as she wrote hers: the repo and "Follow CLAUDE.md:
  the setup, then notes/work.md, nothing else at the start"; the work in progress and where it stands, nothing else
  (3 Dec: "I don't understand why we are bringing a million things in discussion when what we're actually doing is
  establishing how the SVS looks like"). Update notes/work.md first.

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

Within what she asks, think as a designer: bring quality and real options, and flag problems before she finds them; "simple" means a design that makes the simplicity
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
   Every page keeps its ratios at any resolution: sized from one unit taken from the room there is, never fixed pixels
   tuned for one screen; check it at her laptop and monitor sizes before showing it (her, 7 Dec: "that is a must for
   the entire site, this is the second time you make me redesign something cause you are developing for one screen
   but don't keep the ratios").
5. Quick mockups first, built properly in the code only once she lands on an idea.
6. Every page sits in the frame of notes/standards/layout.md (one container, one grid, a few breakpoints, fluid type
   and spacing within bounds, size tokens, page templates): set in stone by her, 7 Dec. Its values are decided with
   her one by one; never invent one.
7. An element she designed shows exactly as designed, unless she says otherwise. A bigger or smaller screen shows the
   same design in the frame (layout.md): never stretched, re-laid out or changed, and no width or size limit without
   her yes (her, 7 Dec: "Stop stretching them. Stop changing elements.
   If I design an element, that's how that element will show, unless I tell you it should be different ... resize
   them without changing them"; "none of them were confirmed by me").

- Check every page before and after a change, in code first (panels.txt): nothing outside the change may move. Never change something she
  approved as a side effect; if a fix would touch an approved element elsewhere, say so and ask first.
- When a change moves an element to another standard size or type (a one-line bar becoming a two-line bar), say so
  when showing it.
- Pictures from the game are not cut by Claude: when a picture is needed, ask her for it, naming each one (2 Dec: "You
  suck at cropping things from in game, you should ask me to get the images you need instead of wasting time").
- Cutting her clean pictures: one cut with tools/images/cut-on-white.py, checked once with its --report, then saved.
  If it is not right after that, save it as it is and say what is wrong: she retouches them herself (4 Dec).
- Every picture you crop goes on notes/crops.md in the same chat (where it is, which screenshot); she checks each
  one. When a picture is missing, also give her the game's tile uncut, one file per item, named by the item.
- Clean pictures she sends (made for the site, usually on white) go into the repo in the same chat: the originals at
  once on the screenshots branch (her-pictures/<event>/), then cut and added to public/images where they belong and
  listed on notes/crops.md. "When I give you clean images like these I thought you were adding the images in the
  repo" (1 Dec). Pictures for the work in progress go straight into that work on main and live, never on a branch
  of their own (4 Dec: "this is the work I am already asking you about. So you're doing the work here and then
  you're gonna do it in another chat too").

## What needs her yes

- Pushing to the preview: push what she agreed on whenever you want; something she has not agreed on is never pushed.
  Pushing site changes to main is a release and needs her word ("The preview and releasing"). Before a
  push, list the items still open (and, in the chat where Jira is on, check the tickets labelled "accepted" for
  accepted designs not built yet). After a push, check the GitHub build and tell her in a few lines what went live
  and what is still open.
- Her "ok" on a design accepts it: commit it at once, and it goes live with the next push. A "yes, but…" that adds
  something new is a yes only to what was shown.
- Writing to the database: game facts she sends are written at once with her as the source. Any other change: say
  in a few lines what changes, then wait for a clear yes to that exact action.
- A design tried in versions goes on a fresh branch from preview, merged into preview once she accepts; work
  waiting for her yes stays on its branch, named in notes/work.md.

## The preview and releasing (8 Dec)

Her, 10 Dec 19:20: "Right now, all the work we do goes live." Until she says otherwise, site changes go straight to
main (live); the preview is not used. What follows is how it worked before that.

Her words: "we often end up ruining the site when we make changes and i only see them after they're live ... this
shouldn't be something users have to deal with, it should stay the same for them until I finish a feature and I'm
ready to release it for them."
- Every change to the site (src, public, index.html, data the site is built from) goes to the preview branch, never
  straight to main. It is published at the site's address + /preview/ (.github/workflows: deploy.yml builds the live
  site and the preview together, preview.yml asks for it after a push to preview). She checks it there on her phone,
  laptop and monitor.
- A release is hers to call. When she says to release: say in a few lines what goes to users, merge preview into main,
  push, check the build.
- Notes, records, tools and SQL files go on main as before (they publish nothing). Before working on the preview,
  merge main into it, so it has the notes and never falls behind.
- Both copies read the same database: a change to the database (tables, access rules, saved data) reaches users at
  once. It is flagged and waits for her yes as before, and is never part of a preview change she has not released.
- After a push to preview there are two runs to check (`gh run list -R RoxanaLupea/wos-state-hub -L 2`): "Publish the
  preview", then "Build and publish".

## Rules of the repo

- Nothing lives only in the workspace (her, 10 Dec, on a fix "built in a workspace that is gone": "That is not acceptable
  ever"): every change is committed and pushed to GitHub, on its branch, as soon as it is made.

- Branches are left as they are: never try to delete one (her, 4 Dec: "We are just gonna leave the branches. Don't try
  to delete them again, because you're only wasting my time and usage").
- A commit of only notes, records, tools or SQL publishes nothing (deploy.yml paths-ignore), so nobody is asked to
  reload (her, 3 Dec: "It shouldn't tell us to reload the site every time we make a commit with notes").
- TypeScript 5: loop over Array.from(...), never over a NodeList.
- tools/render/data/ holds a copy of the database and is never committed; the repo is public.
- Keep notes/work.md up to date after every push and whenever the work changes; the Jira tickets in the chat where
  Jira is on.
