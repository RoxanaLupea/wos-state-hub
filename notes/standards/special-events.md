# Special events (festivals): the base every festival inherits

Applies to every festival (Harvests and Feasts, Christmas, and Halloween, Lunar New Year, Easter... when they come).
A festival's notes/events file says only what differs. Her plan (4 Dec, late): a special-event base that Harvests and
Christmas inherit, Harvests unchanged. Her words (5 Dec): "make the architecture for these events and establish clear
designs for the common things ... Same timeliness, same patterns"; "I want this built without ruining the harvest and
applied to the Christmas event".

## What every festival is made of

Claude's list from the research below; her yes (5 Dec). Each is a kind of part (catalog event-types.json,
`festivalPart`), drawn once for every festival (event-panel.ts, festivalPartTabs). Harvests' drawing is the design.

| Kind | What it is | Harvests | Christmas 2026 | Drawn as |
|---|---|---|---|---|
| main-game | The game played with the festival's currency (`festivalGame`: cooking, marble, boxing) | Menu (cooking) | Penguin Park (marble) | Its game's own page |
| pass | Points track with paid tiers | Gourmet Rally | Ice Bomb Frenzy | Gourmet Rally's track (Fishing's club), one page under the part's name, missions in their own tab |
| login | 7-day login, a pack doubles the day | — | Holiday Greetings | The same track |
| king | 7 stages, one a day; stage and total rankings | King of the Meadows | King of the Frost | King of the Meadows' page (KING_PAGES) |
| board | Bingo board: rows and columns pay chests, the whole board a treasure | Fertile Symphony | Christmas Symphony | Fertile Symphony's board (SYMPHONY_PAGES) |
| top-up | Top-up Benefits | Top-up Benefits | Top-up Benefits | The top-up track |
| currency | Earning the currency in normal play | Gourmet Quest | — | Gourmet Quest's cards |
| shop | Shop paid in the currency | — | Penguin Shop | The shared shop |
| mini-game | A game that also runs alone (`festivalGame`: wish, digging) | Kasia's Wish House | Lost Loot, Find the Santa | Its game's own page |
| finale | What comes after the 7 days | Harvest Festival (the feast) | — | Its own page |
| packs | The festival's packs | Fertile Blessing, Hope's Villa, Extra Course | Winter's Marvel, Dream Workshop | Harvests' Packs page: picker, cards; with dates, lines on the timeline |

Boxing is the "hit a target" game: hit it ten times to zero and a special boss comes with a reward. Halloween's
pumpkins and Lunar New Year's Nians are the same game in other pictures (her, 5 Dec: "it's just the optics of the
attack").

A festival gives only its own values: KING_PAGES, SYMPHONY_PAGES and TRACK_NOTES in event-panel.ts, its data file
(data/catalog/festival.json for Harvests, christmas.json) with its packs (`packs`: name, kind, logo, colour, and its
dates: the ones seen, or `days` in the festival). A pack's kind is island (the island building's decoration pack:
Hope's Villa, Winter's Marvel), game (the main game's pack: Fertile Blessing, Dream Workshop) or finale (Extra
Course); its line stands where Harvests' pack of that kind stands. A pack whose dates were not seen takes the days of
the other festival's pack of the same kind (her, 5 Dec: "we already agreed that we are estimating and they have the
same structure").

## Timeline (built 5 Dec, waiting for her yes on Christmas' screenshot)

Harvests' timeline, as a rule (event-tree.ts, festivalMembers): the main game and King on the main line, King's days
under it, the finale after them; a part that runs only some of the days on its own line beside it (Kasia, Lost Loot);
a shop open after every other part has ended as Flame and Fangs' dotted line after the end; the parts that run the
whole festival (track, board, top-up, login) are not repeated on it, as Harvests' Rally and Symphony are not.

## Checking a change

Harvests must not move: `tools/render/panel-html.py` saves the HTML of every tab; save it before and after a change and
compare (`cmp`). 5 Dec: Harvests, its calendar and Kasia on her own came out identical.

## The research (guides, 4-5 Dec; not her game facts)

- Halloween 2026 (27 Oct - 2 Nov; outof.games, heaven-guardian.com): Pumpkin Invasion (boxing: Peculiar Flavored
  Candy, ten hits, the Nightmare Pumpkin King), Spooky Gathering (pass: Ghoul Baron, Scarlet Count), King of Phantoms
  (king), Halloween Tune (board, Phantom Fortune), Top-up Benefits, Sugar Storm (currency), Trick or Treat (three
  Candy Witch doors), Fantasy Disguise (disguise wands and cloaks), Kasia's Wish House (from day 2); packs Night of
  Wonders, Pumpkin Rhapsody Decoration Pack.
- Christmas 2025 (23-30 Dec; BlueStacks): Jolly Marble (marble, two Magic Rings), Marble Rally (pass: Dance of Dreams,
  Infinite Odyssey), King of the Frost, Curiosity Shop, Christmas Symphony, Holiday Greetings (login), Top-Up Benefits.
- Lunar New Year 2025, Gilded Jade (22-29 Jan): Attack of the Nian (boxing, Frostjade, Lucky Strike), Lucky Spring
  (pass, 21 tiers), King of Spring, Symphony of the New Year, Kasia's Wish House, Jade Quest. Spring Festival 2026: an
  arrow-throwing game.
- Others seen, not read: Easter 2026 (a number matrix), Valentine's Romance of the Snow (gifting ranking), the
  anniversary (Dawn Feasts, rock-paper-scissors).
- Myriad Bazaar: one guide (vortexgaming.io) calls it a pack that comes about every 4 weeks, not a festival's; no guide
  describes its layout.
