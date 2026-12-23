# WOS Nerds world map (18 Dec)

Source: github.com/wosnerdwarriors/wos-data, commit 6f781f6, data/worldmap (keys: 1 mountain, 2 lake, 3 building,
4 castle, 5 fortress/stronghold area, 6 facility area, 7 alliance resource coverage). The map is the same in every
state. Her call (18 Dec 21:52): they are right where we differ.

Checked against the game and our map before using it:
- 709:478 is an Alliance Iron Mine (her screenshot); we had coal at 711:477. Fixed.
- 659:583 is Fertile Land (her screenshot); our locked lake at 656-662:582-587 had it as lake.
- All 74 facilities in the same places; 6 Training saved as Lv. 1, theirs Lv. 2 (her: Training is Lv. 2). Fixed.
- 22 of our 25 locked lakes match tile for tile; 124 of our 131 loose lake tiles are theirs.

Saved:
- 18 Dec 21:58 local: 6 Training facilities set to Lv. 2; coal 711:477 became iron 709:478.
- 18 Dec 22:05 local: all 6,624 alliance resource nodes (2x2, typed wood/meat/coal/iron) in map_elements, locked
  (her: typed resources never need changing); 10 were ours already, 6,614 added.
- Not yet in the database: 538 lakes and 1,929 mountains (waiting on the lake/mountain design).

Mountains (saved 20 Dec 00:40 local, data/captures/wos-nerds-mountains.json, from data/worldmap/mountain.json):
- 1,929 mountains, 67,699 tiles. Every one is a full rectangle, so each is saved as {x, y, w, h}: x, y the smallest
  corner, w tiles along x, h along y. None touch another.
- Six sizes (w x h): 6x6 504, 8x8 487, 4x6 466, 5x3 457, 5x5 12, 4x4 3. Each size always lies the same way.
- Check: the 8x8 at 13:928 (her shots) is x 10-17, y 925-932.
