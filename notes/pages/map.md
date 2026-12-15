# Maps

## The Hive map as she specified it (15 Dec; kept here so it is never lost again)

- Moving: wheel up/down, mouse side wheel sideways, Shift nothing, Ctrl+wheel zoom; click-and-hold drag pans; zoom to a
  single tile; opens on most of our hive; text bigger closer. The map fills the screen; phone portrait, controls on top.
- Column: only the elements, no title. Banners (one per alliance), Alliance HQ and Bear trap (one element each, no
  alliance list), Alliance resources and Facilities (Lv 1-4 + type) open their choices beside them, two per row.
  X and Y on one line, plain boxes: X, Enter, Y, Enter. Build mode: places there; a selected element: moves it;
  otherwise: goes to that tile and selects it. Now/Plan on the map's corner.
- Placing: tap an element (build mode, the ghost follows the mouse) or drag it from the column; each tile red where it
  cannot go; Esc or right click cancels. Placing ends build mode, closes the choices, selects nothing.
- An HQ or a trap takes the alliance whose territory it stands on; otherwise a window asks, with a search box and the
  alliances in the site's order (mains, then academies). Any of the state's alliances should be possible (hundreds).
- Elements sit on their base inside their own squares, nothing overflows; sizes from her slider numbers.
- Hover: with nothing selected, a faint square (tile, or an element's or city's whole square). Selection: one thing at
  a time, its ground in light blue under its picture, never a shine over it; it stays until right click or Esc; while
  something is selected, hovering shows nothing. Unselected elements show no square.
- Territory shows only while a banner or an HQ is chosen, dragged or selected: thin dotted border whose dots meet at the
  corners, faint tint; our alliances blue, others their colours.
- Coordinates: a small X Y box following the mouse, no numbers on tiles.
- Cities small as in the game, name under them, selected as their whole 2x2.
- HQ zones (her, 19:07): one HQ in the Icefield and one in the Tundra; an Icefield HQ cannot go in the Tundra, a Tundra HQ
  can go in the Icefield. The zones' outline waits on her zoomed-out screenshot.
- Facilities: placed from the facilities table (53, 15 Dec), kind facility-<level>:<Type>, map 'both'; each saved
  coordinate taken as the facility's bottom tile (unconfirmed).
- Her notes on the preview as of 15 Dec 19:46, not built yet:
  - No label rows she did not ask for ("Place at", "Go to", titles): X and Y speak for themselves.
  - X and Y sit right next to the element chosen (under HQ when HQ is chosen), not at the bottom of the column;
    normal height, not tall.
  - Mountains and lakes are missing: put them in now with a stand-in look until her pictures come (do not wait for
    pictures). Proposed, not approved: placed tile by tile, drag to paint, blocking, on both Now and Plan.
- Open: the alliance window offers only the site's 11 alliances; any of the state's alliances needs a tag column on
  map_elements (asked, no answer). Element sizes beyond the trap and the HQ wait on her slider numbers (sliders show
  for a selected element; Copy gives "name size up side").
- Locking (her, 15 Dec 19:58): when she places an obstacle (a mill, a lake, a mountain) the site asks whether to lock
  it. Locked: it can be selected but not moved until unlocked. Everything can be locked except cities. Locked
  obstacles are synced on all maps.
- Her next step (19:49): a new chat that redoes the research on the best map UIs, goes through the UI, and writes the
  whole user flow with no loose ends before building.


Game rules and her plan for the maps.

## The Hive planner (her, 15 Dec 13:19)

- Its purpose: to build the hive the way the alliance wants it, not the way it is now.
- The elements (HQ, banners, traps, cities and the rest) wait at the side, she thinks on the right, and are dragged and
  dropped onto the map.
- A switch between the plan and the current positions (where everyone is now, from the game data); the plan may start
  from the current one (her, 13:22).
- Water, mountains and alliance mills are the same in the plan and the current view: set once, they hold for every map.
  She thinks these come first (13:22).

## Her description of her screenshots (15 Dec 13:18; screenshots branch, map/2026-12-15-*)

- Globe (domain): the blue "galaxy" ground around some cities is that player's domain, from a globe; its owner gives buffs.
  [dvl]Lord Daddy Tif has a globe 3; [dvl]Baby Tif a globe 1. A globe 1's domain holds exactly one castle around her city,
  Lord Daddy's globe 3 exactly two (her, 15 Dec 13:20: "it's exactly 1 or 2 castles").
- A banner claims 7x7. Territory goes to whoever claimed it first: a banner placed later takes only what is left of its
  7x7 (the blue area was built first and got its full square; the red one placed after got the rest). Where banners
  already cover the area, a new one adds only the lines still free (the cross shape in her screenshots).
- A Hunting Trap is 3x3 and claims no territory (her, 15 Dec 13:20: "It gives no territory. It does nothing").
  Hunting Trap 2's current position: X:747 Y:490.
- An HQ claims a lot: she thinks the HQ is 3x3 with about 6 tiles of territory on each side (unconfirmed). Alliance HQ
  (Tundra) at X:760 Y:506 in her screenshots.
- Zoomed out, the map should show names (alliances), not the castles.

## Game rules (confirmed in game unless marked)

- The state is 1200 by 1200 tiles, corners 0,0 and 1199,1199.
- The map is a diamond: tile 0,0 is the bottom point, 1199,1199 the top point (her, 10 Dec). A building's
  coordinates are its bottom tile: a 2x2 city at x,y covers x..x+1, y..y+1 (her: "the anchor is the bottom point").
- The game's angle (measured 10 Dec from her screenshot at X:1194 Y:1196, the state's corner, tools/map/measure-angle.py):
  the tile edges run about 32.5 degrees from the horizontal, a tile's width to height about 1.56 to 1. The site's SvS
  castle map (battle-map.ts, cells 104 x 60) draws 30 degrees, 1.73 to 1: flatter than the game.
- The game data (Whiteout Stats API) gives each player's city x and y (player.x, player.y; 779 players on 10 Dec).
  It gives no position for HQs, banners, facilities, traps or blockers: those are entered on the site.
- Cities are 2x2. Banners are 1x1 with a 7x7 territory centred on them.
- Territory starts at an alliance's HQs and spreads through its banners.
- A city may sit outside territory. It may not sit on mountains, water or alliance
  buildings.
- GAL (her, 15 Dec 14:11): an alliance connected to DVL, not its main academy; "we do hold some bears here i believe". Added 15 Dec 14:16 (her yes): alliances.connected_to_id = 'dvl' (supabase/connected-alliances.sql); name = tag until she gives it, no colour, in_nap false.
- Banner territory (her, 15 Dec 14:14): each banner gives territory to one alliance; territories are distinct between
  alliances; a city cannot teleport onto another alliance's territory, even if only 1x1 of its 2x2 is on it.
- The Hive map's layers (her, 15 Dec 14:56): the ice field texture over the whole map, the alliances' territory coloured
  over it, the castles (a picture, not coloured blocks) on the territory. Dark grey goes under the places no one can
  teleport to, like around facilities (her, 14:58).
- Sunfire Castle on the Hive map (15 Dec 15:10, her: "you know where the castle is placed in the turrets"): the SvS
  castle map's layout in tiles, centred on the state's middle: a dark 12x12 square from X:594 Y:594, turrets 2x2 at its
  corners (594,594 / 594,604 / 604,594 / 604,604), the castle on the middle 8x8 (from 596,596). Her screenshot puts the
  castle at X:599 Y:599. Turret coordinates from the game would replace these. Castle zones (her, 15 Dec 15:16; screenshots
  map/2026-12-15-27, -28): the square between the turrets has its own texture, the darkest; around it the red zone,
  the 4 rows on each side that the SvS castle map uses, a red square with a hard edge; around that about 15 (or 16)
  more rows, the grey area, same texture as the red zone, fading into the lighter ground. She will read the bottom
  corner of each area and of the castle in game.
- Facility area (her, 15 Dec 15:02; screenshots branch map/2026-12-15-25, -26): the facility's no-teleport area is
  drawn darker on the ground; an alliance's territory has to touch that area before the alliance can attack the
  facility. When an alliance holds it (Lv. 1 Production Facility, DVL), the area shows in that alliance's territory colour.
- Mountains and lakes (her screenshots 15 Dec 14:18-14:19, screenshots branch map/2026-12-15-10..24): a mountain or a
  lake is one big picture over an irregular group of tiles; trying to place a city on any of its tiles gives "Target cannot
  be occupied!" (red diamond). Red tiles have no name. The "Icefield, Occupied by None" pop-up (X:916 Y:1118, state 1614)
  is a free tile next to the lake, shown blue: one you can tap and move to (her, 14:53), not a lake tile.
- Alliance coal mine, woodmill, farm and iron mine: each 2x2 (her, 15 Dec 14:09 and 14:11).
- Facility no-teleport area (her, 15 Dec 14:00): "the facility is 3x3 in the middle, the edge of the area is 15
  tiles" - read as a 15 x 15 square with the 3 x 3 facility at its centre (6 tiles each side).
- A complete facility set is 12: construction and tech at levels 1 and 3, defense and
  weapons at levels 2 and 4, and one each of training, expedition, production and
  gathering. Two of the same type and level do not stack.
- The site has two maps. The state map holds the facilities, fortresses, strongholds,
  the castle, every alliance's HQs and banners, and the alliance territory they build,
  which branches out to the facilities. Cities are placed on it too.
- The alliance map opens once the alliance's HQ is placed on the state map. It is the
  smaller view where the alliance maps its hive: its cities and everything that blocks
  a tile, such as water, mountains and alliance mills.
- A third map is the castle map, about the size of the alliance map. Players from the
  state are assigned to spots on it. The spots change for every SvS, and each one starts
  as a draft copied from the previous SvS. For SvS, terrain is marked in one colour for
  us and another for the enemy. For Sunfire it is probably split in 4 instead. The user
  will show examples before it is built.
- Event maps, very different from the three above: one each for Winter Siege, Foundry
  Battle and Canyon Clash, and probably one for Wild Brawl.
