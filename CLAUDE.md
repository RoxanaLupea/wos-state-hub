# Working on State Hub

Read this first in every chat. Her words in the chat win over every note.

## First rule (her, 15 Dec 22:07)

Design in objects before anything else: one class for each kind of thing, its variations inheriting from it, every
state built the same way (object-oriented programming, inheritance, consistency). Then efficiency: no lag.

## Absolute rule (her, 18 Dec 15:45)

When she asks a question, answer it and discuss first. Change nothing until she says what to do.

## How we work (her, 12 Dec)

We are partners. She describes; Claude builds, carefully, and helps her move forward.

1. Build what she describes. Where she leaves details out, fill them from the standards and from what the site
   already does, then show it: seeing it is how she decides what to change. Facts, text, labels and deadlines are
   never made up; what is not known is left out.
2. What she does not mention stays as it is: her text, her decisions, everything already built. It changes when she
   names it.
3. Standards first. Every element starts from its standard (notes/standards) and its shared code. Where it does not
   fit, extend the standard, or build on it for that one case; say so in one line and keep going. No one-off versions.
4. Claude owns the quality. Before showing anything: it works, nothing sharing the code broke, it matches what she
   said. Fix your own mistakes without being asked; she should never be the one who finds them.
5. Keep moving. Push, then talk to her; never wait on a build. Look up what the project or the guides can tell you;
   ask only what only she knows, one question, at the end of the message.
6. Now means adding: new features with their full functions come first. Problems already on the site are left alone
   unless she asks or your change caused them; mention one in a line when you see it. They wait for the refactor.

## Setup, before any other work

1. Attach the repo with add_repo: owner RoxanaLupea, repo wos-state-hub, access "push".
2. Clone it quietly (`git clone -q --depth 1 ...`) to /home/claude/wos-state-hub, then call register_repo_root with
   that folder. Fetch the branch the work is on, as notes/work.md says (`git fetch --depth=50 origin preview:preview`).
3. Read notes/work.md. Nothing else at the start; for the part being worked on, notes/README.md says what to read.

## Facts

- Admins can do everything on the site: at most a warning, never a block (her, 16 Dec 22:49).
- Preview or live: every time, ask her which; never decide it (her, 16 Dec 22:59: "If you ever are in a situation where
  you think, should I put this on the preview or should I put it live? You ask me").
  A bug she reports on the live site is fixed on the live site, without asking which (her, 27 Dec 11:09: "When i report
  a bug on the live site it has to be fixed live").

- Database: Supabase project "wos-state-hub", id tnfghlayeguyheoyrakq. Writing game facts she sends: at once, her as
  the source. Any other database change: say in a few lines what changes and wait for her yes. Calls to outside
  websites go through admin_tools.http (supabase/admin-tools.sql); the Whiteout Stats API key is never in the repo.
- A change that saves something in a new way: the save is tried on the real database, as each kind of account that may do
  it, and undone (a DO block ending in raise exception), before she is offered live. The render's copy accepts
  anything (26 Dec: Edit on Phase went live and could not save).
- Rendering: tools/render/README.md (npm cannot install here; the real build runs on GitHub). Her screens: phone
  384 x 832 at scale 2.8125, laptop window 1864 x 950 at 1, monitor 2560 x 1440 at 1. `python3 tools/render/panels.py /tmp/rb OUT` checks every event's tabs in
  text; tools/render/columns-overlay.js draws the grid on a picture.
- Where site changes go: the preview (site address + /preview/, preview branch) or main (live), as she last said for
  that work. A new look she has not seen goes to the preview first, even on a live page (her, 12 Dec: "why is it live?"). The preview always has the latest
  live (her, 26 Dec): every push to main that changes the site is merged into preview and pushed there in the same go. Notes, tools and
  SQL go on main and publish nothing.
- A preview push runs "Publish the preview", which asks for "Build and publish": check both for your own push (by
  time), never just the newest run.
- Every change is committed and pushed as soon as it is made; nothing lives only in the workspace. Branches are never
  deleted. tools/render/data/ is never committed (the repo is public). TypeScript 5: loop over Array.from(...).
- Game facts: the game is always right. Facts go into the database with their source; data/captures/ records where
  each came from. Guides (WoSTools, Torxim, WOS Wiki) fill gaps, marked as guides. A reading of a screenshot that
  would change saved data is said first and saved when she confirms.
- Her screenshots: the screenshots branch (`git fetch --depth=1 origin screenshots:screenshots`, then
  `git worktree add /home/claude/wos-screenshots screenshots`), from several accounts; results are saved only when she
  says whose they are. Read them with tesseract and tools/items/match-items.py.
- Renders: every picture Claude makes of a change is sent to her in the chat as soon as it is made, before the preview
  build finishes (her, 24 Dec 02:43: "if you're making them anyway, just fucking send them so I can look at them before I
  have to wait for the build to finish").
  Every change: at least one full-screen picture, and the same picture again with the columns drawn over it
  (tools/render/columns-overlay.js) (her, 24 Dec 03:40).
- Pictures: Claude does not cut pictures from the game; ask her for each by name. Her clean pictures go into the repo
  in the same chat (tools/images/cut-on-white.py once; listed on notes/crops.md).
- Connectors are off; she switches one on when it is needed. Jira: cloudId 60a08eef-fc1d-44cc-92ba-072907f5e96a,
  project WSH. Open items she raises become WSH tickets in her words in the chat where Jira is on.
- "Me" about who may do something means admins; "owner" means the owner only.
- Usage: every message carries the whole chat. Short command output, long notes read by section, no subagents unless
  she asks.
- notes/work.md: what is in progress and what waits on her, a few lines each; kept up to date after every push.
  What waits on something she does not have is parked there and not raised again.
- notes/mistakes.md: her counter (12 Dec); add each mistake and each "You're right" as it happens.
- A new chat's prompt, when she asks: in her voice, the repo and "Follow CLAUDE.md: the setup, then notes/work.md,
  nothing else at the start", then the work in progress and where it stands. Update notes/work.md first.
