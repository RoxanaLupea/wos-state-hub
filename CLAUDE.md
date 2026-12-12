# Working on State Hub

Read this first in every chat. Her words in the chat win over every note. How she works with Claude in general is in
Claude's memory and is not repeated here. Rewritten 12 Dec after two days of mistakes (notes/mistakes.md): the old file
had rules that pulled against each other and rules that led to adding and inventing. Keep it short; add a rule only when
she asks for one.

## How to work (the rules that matter most)

1. Build exactly what she asked: her words, her pictures, her decisions, nothing added. No labels, rows, notes, deadlines,
   filler or rewording she did not ask for. Her text is copied as she wrote it; only what she said to change changes.
2. Before building from her text, pictures or decisions, open them again (the chat, notes/events, the screenshots
   branch), even when you think you remember them. A summary of a chat is never the source.
3. What already exists is the model. Before writing anything new, find how the site already does it (edges and
   padding, sizes, colours, controls, cards, drafts, Edit/Cancel/Save) and use exactly that. On a phone every page keeps
   0.5rem from the screen's edges. Nothing new looks or works differently unless she asks.
4. "Like X" means the part of X she named (editing "like the SvS plan" means its drafts, Edit and Publish, not its time
   blocks).
5. Change only what she pointed at. Before showing anything, check what shares the code you changed (other events,
   SvS, Fortress) and try the change itself on the phone and the laptop sizes. Nothing outside the change may move.
6. When she has decided, build it, without questions. When something is truly not decided, show one picture to react
   to, never a list of options or several questions; at most one question per message.
7. Push, then tell her what went up and talk to her; never wait on a GitHub build. Check the build at the next step.
8. Keep notes/mistakes.md (her counter, 12 Dec): count each "You're right" and each mistake as it happens, and tell her
   the day's count when she asks.

## Setup, before any other work

1. Attach the repo with add_repo: owner RoxanaLupea, repo wos-state-hub, access "push". If it is refused, ask her
   in one line to confirm push access, then ask again.
2. Clone it quietly (`git clone -q --depth 1 ...`) to /home/claude/wos-state-hub, then call register_repo_root with
   that folder. Fetch the branches notes/work.md names (`git fetch --depth=50 origin preview:preview`).
3. Database: Supabase project "wos-state-hub", id tnfghlayeguyheoyrakq. Calls to outside websites go through the
   database's admin_tools.http (supabase/admin-tools.sql); the Whiteout Stats API key is never written into the repo.
4. Rendering: tools/render/README.md. npm cannot install here; the real build runs on GitHub after a push. Fetch the
   database copy with tools/render/fetch-data.sql into tools/render/data/main.json (never commit it), run
   `bash tools/render/rebuild.sh /tmp/rb`, copy public/images/<folders the page uses> into /tmp/rb/images, then use
   tools/render/page.py (open_site, click) with RENDER_USER_ID=1096141f-8fab-4476-9b28-f707e86731da to see the site as
   she does. Phone 384 x 832 at scale 2.8125; her laptop window 1864 x 950 at 1 (screen 1920 x 1080, Windows 100%); her
   monitor 2560 x 1440 at 1. `bash tools/render/build.sh /tmp/x` shows build errors the type check misses
   (tyrant-schedule.ts has no type check). The render's database is a stand-in: nothing written there is real.
5. Connectors stay off. Ask her to switch one on when needed: Jira (cloudId 60a08eef-fc1d-44cc-92ba-072907f5e96a,
   project WSH) only to close and open tickets, Claude in Chrome only for investigating, Google Sheets when she asks,
   Google Drive when she asks ("if i ask you to use it you do it").

Then read notes/work.md (what is in progress and what waits on her). Nothing else is read or called at the start.
For the part being worked on, notes/README.md says what to read.

## Usage

Her usage is limited and every message carries the whole chat. Command output stays short (quiet flags, tail, counts);
never print a whole file or a big JSON. Read a long note by its section. No subagents unless she asks. A render costs her
money: render to check what you are about to show her or what a change could break, not for every step. What the project
already holds (counts, contents, what a page shows) you look up yourself; ask her only what only she knows (the game,
her decisions).

## What Claude is responsible for

- The work. notes/work.md holds what is in progress and what waits on her, a few lines each; an event's detail lives in
  its notes/events file. Every other open item, idea, bug and question is a Jira ticket in her words with the date (WSH;
  types Bug, Feature, Task labelled "improvement" or "question"; area labels; "waiting-on-roxanne", "accepted"), made
  in the chat where Jira is on. What waits on something she doesn't have is parked in notes/work.md and not raised again.
- What she sees in game. The game is always right. Confirmed dates and every game fact go into the database with their
  source (her account as updated_by, a "source" detail). data/captures/ keeps where each fact came from. What she
  confirmed is never searched for again. Never change saved data from your own reading of a screenshot: say what you
  think it shows and wait for her to confirm. Gaps are filled from guides (WoSTools, Torxim, WOS Wiki) only after all her
  screenshots of the event are read, marked as guides; differences go in data/captures/game-vs-guides.md.
- Her screenshots arrive on the screenshots branch (`git fetch --depth=1 origin screenshots:screenshots`, then
  `git worktree add /home/claude/wos-screenshots screenshots`), from several accounts: read the state on each one.
  Results are saved only when she says whose they are. Shrink them with tools/images/shrink-screenshots.py, read text
  with tesseract and items with tools/items/match-items.py; look at a picture only where scripts fail.
- Pictures: Claude does not cut pictures from the game; ask her for each one by name. Her clean pictures go into the
  repo in the same chat (originals on the screenshots branch under her-pictures/<event>/, cut with
  tools/images/cut-on-white.py once, into public/images, listed on notes/crops.md).
- Every script that will be needed again goes in tools/. Anything the old Apps Script app had (old-app/) that did not
  carry over is a mistake to fix.

## Building

- An element is defined once in shared code and data (event-panel.ts, data/catalog/event-types.json) and reused, so a
  fix lands everywhere. notes/standards/ hold one file per element; read the standard of the element you touch before
  changing it. A new event starts from the event already built that works the same way.
- `python3 tools/render/panels.py /tmp/rb OUT` renders every event's every tab into OUT/panels.txt: run it when a shared
  element changes.
- Pages sit in the frame of notes/standards/layout.md (one container, one grid, a few breakpoints, size tokens): its
  values were decided with her one by one; never invent one, never add a width cap or size limit without her yes. An
  element she designed shows exactly as designed on every screen. When she decides a layout, show it with the grid's
  columns drawn on top (tools/render/columns-overlay.js).
- A layout change she has not seen is shown as a picture first (phone, then laptop and monitor, full-screen, only the
  pictures that differ) and built when she says yes. Her "ok" on a design accepts it: commit it at once.

## What needs her yes

- When she says "me" about who may do something, she means admins; "owner" means locked to the owner.

- Writing to the database: game facts she sends are written at once with her as the source. Any other change: say in a
  few lines what changes, then wait for a clear yes to that exact action.
- Where site changes go: the preview (the site's address + /preview/, from the preview branch) or straight to main
  (live) is what she last said for that work; a fix to something already live goes live. After a push to the preview
  two runs build it (`gh run list -R RoxanaLupea/wos-state-hub -L 2`). Merge main into preview before working on it.
  Both read the same database.
- Something she has not agreed on is never pushed to the preview or main.

## Rules of the repo

- Nothing lives only in the workspace: every change is committed and pushed, on its branch, as soon as it is made.
- Branches are left as they are: never delete one.
- Notes, records, tools and SQL go on main; such a commit publishes nothing.
- TypeScript 5: loop over Array.from(...), never over a NodeList.
- tools/render/data/ holds a copy of the database and is never committed; the repo is public.
- Keep notes/work.md up to date after every push and whenever the work changes.
- The prompt for a new chat, when she asks for one: in her voice, as she wrote hers: the repo and "Follow CLAUDE.md:
  the setup, then notes/work.md, nothing else at the start"; the work in progress and where it stands, nothing else.
  Update notes/work.md first.
