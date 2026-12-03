# Notes

What each file holds, and when to read it. Her words win over every note; a note that is wrong is corrected
here first, then in the code.

## Read at the start of every chat

- CLAUDE.md (repo root): setup and how we work.
- notes/work.md: what is in progress and what waits on her. Everything else open is in Jira (project WSH).

## Read for the part being worked on

The site is built like classes: the standards are the base every page and event follows; a page or event file
holds only what is particular to it, and names the event it is built like.

- notes/standards/: one file per element, used by every page and event.
  site (name, navigation, sections, pop-ups, scrolling), editing, players (accounts, player data, records),
  calendar, event-panel (head, tabs, notes), timeline, rewards, shops-and-packs, results, alliance-times,
  game-data (where dates and facts come from), page-style, visual-language, review-checklist (run before
  showing her anything).
- notes/pages/: alliance-page, transfers, fortress, player-page, state-page, map.
- notes/events/: one file per event that has decisions or game rules of its own.
- notes/what-this-is.md: purpose, scale, who may do what, how the code is organised.

Before working on an event: its file in notes/events/, the standards it uses, the event it is built like, its
data/captures file and its schedule in the database.

## Records, read only when needed

- data/captures/: what her screenshots and the guides showed, one file per event, each fact with its source.
  data/captures/screenshot-index.md lists her Drive screenshots and which are read.
- notes/memory-archive.md: what Claude's memory held before 1 Dec; search it for an event's name when working on it,
  move what still holds into the right file, and delete it there.
- notes/crops.md: pictures Claude cut, for her to check. notes/pictures-missing.md: pictures she will add.
- git log: what was done and when. The old notes (design-decisions.md, handoff.md, history.md and the others) are
  in the history of 1 Dec 2026.
