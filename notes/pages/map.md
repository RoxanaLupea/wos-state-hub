# Maps (not started)

Game rules and her plan for the maps.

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
