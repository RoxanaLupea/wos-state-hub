#!/usr/bin/env python3
"""Match item tiles in game screenshots to the named item pictures in public/images/items.

Each picture in the library is named by the item (file name = item slug). The script finds the item tiles
(the rounded squares in their rarity colour) in a screenshot and compares each tile with every library picture
at a few sizes. Some pictures come close to almost any tile (whole square tiles, plain shapes), so a picture's
closeness is measured against its usual closeness: how close it comes to the reference tiles (the backpack
shots in data/captures/game-items.md). A match is a picture that comes far closer than usual, with a clear gap
to the runner-up.
It only suggests names: nothing is saved anywhere, a person confirms the list.

Needs the screenshots branch checked out at /home/claude/wos-screenshots (CLAUDE.md, "screenshots").

Usage:
  python3 tools/items/match-items.py SCREENSHOT [SCREENSHOT ...]   every tile found and its best match
  python3 tools/items/match-items.py --test                       score it on the backpack shots whose names are known
"""
import argparse
import glob
import json
import os
import re
import sys

import cv2
import numpy as np

REPO_FOLDER = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LIBRARY_FOLDER = os.path.join(REPO_FOLDER, "public", "images", "items")
GAME_ITEMS_NOTE = os.path.join(REPO_FOLDER, "data", "captures", "game-items.md")
BACKPACK_FOLDER = "/home/claude/wos-screenshots/backpack"

# Tiles are compared at this size (pixels): small enough to be fast, big enough to keep the item's shape.
COMPARE_SIZE = 72
# Sizes tried for a library picture inside a tile, as a share of the tile's side.
ICON_SCALES = [0.60, 0.68, 0.76, 0.84, 0.92, 1.0]
# A picture must cover at least this share of the tile, so thin strips (nameplates) don't match a narrow band.
MIN_COVER_OF_TILE = 0.25
# How much closer than usual a picture must come, and its lead over the runner-up, set by the backpack test
# (4 Dec 2026: right matches came 38.6 or more closer than usual, with a lead of 13 or more).
MATCH_LEAD_OVER_USUAL = 36.0
MATCH_LEAD_OVER_RUNNER_UP = 12.0
UNSURE_LEAD_OVER_USUAL = 30.0


def slug(name):
    """Item name as a file name: lower case, words joined by dashes."""
    return re.sub(r"[^a-z0-9]+", "-", name.lower().replace("'", "")).strip("-")


def load_library():
    """Every library picture cut to its visible part, resized for each size tried: (name, [(colour, mask)])."""
    library = []
    tile_area = COMPARE_SIZE * COMPARE_SIZE
    # The item pictures waiting for her fix live in public/images/to-fix (data/catalog/pictures-to-fix.json).
    to_fix = os.path.join(REPO_FOLDER, "public", "images", "to-fix")
    with open(os.path.join(REPO_FOLDER, "data", "catalog", "pictures-to-fix.json"), encoding="utf-8") as listing:
        waiting = [os.path.join(to_fix, one.split("/")[-1] + ".png") for one in json.load(listing)["pictures"] if one.startswith("items/")]
    for path in sorted(glob.glob(os.path.join(LIBRARY_FOLDER, "**", "*.png"), recursive=True)) + waiting:
        picture = cv2.imread(path, cv2.IMREAD_UNCHANGED)
        if picture is None:
            continue
        if picture.ndim == 2:
            picture = cv2.cvtColor(picture, cv2.COLOR_GRAY2BGRA)
        if picture.shape[2] == 3:
            picture = cv2.cvtColor(picture, cv2.COLOR_BGR2BGRA)
        visible = picture[:, :, 3] > 40
        if not visible.any():
            continue
        rows = np.where(visible.any(axis=1))[0]
        columns = np.where(visible.any(axis=0))[0]
        picture = picture[rows[0]:rows[-1] + 1, columns[0]:columns[-1] + 1]
        colour, alpha = picture[:, :, :3], picture[:, :, 3]
        longest_side = max(colour.shape[:2])
        sizes = []
        for scale in ICON_SCALES:
            factor = COMPARE_SIZE * scale / longest_side
            width = max(8, int(round(colour.shape[1] * factor)))
            height = max(8, int(round(colour.shape[0] * factor)))
            small_mask = (cv2.resize(alpha, (width, height), interpolation=cv2.INTER_AREA) > 128).astype(np.float32)
            if small_mask.sum() < MIN_COVER_OF_TILE * tile_area:
                continue
            small_colour = cv2.resize(colour, (width, height), interpolation=cv2.INTER_AREA).astype(np.float32)
            sizes.append((small_colour, np.dstack([small_mask] * 3)))
        if sizes:
            library.append((os.path.splitext(os.path.basename(path))[0], sizes))
    return library


def find_tiles(screenshot):
    """Boxes (x, y, width, height) of the square item tiles in a screenshot."""
    grey = cv2.cvtColor(screenshot, cv2.COLOR_BGR2GRAY)
    edges = cv2.dilate(cv2.Canny(grey, 30, 90), np.ones((3, 3), np.uint8))
    contours, _ = cv2.findContours(edges, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    shortest_side = min(screenshot.shape[:2])
    candidates = []
    for contour in contours:
        x, y, width, height = cv2.boundingRect(contour)
        if shortest_side * 0.06 < width < shortest_side * 0.35 and 0.85 < width / height < 1.18:
            candidates.append((x, y, width, height))
    # Keep the largest box where boxes overlap (drops the shapes found inside a tile).
    tiles = []
    for box in sorted(candidates, key=lambda box: -box[2] * box[3]):
        if not any(overlap(box, kept) > 0.3 for kept in tiles):
            tiles.append(box)
    return sorted(tiles, key=lambda box: (box[1] // max(1, box[3] // 2), box[0]))


def overlap(first, second):
    """Share of the smaller box covered by the other box."""
    left = max(first[0], second[0])
    top = max(first[1], second[1])
    right = min(first[0] + first[2], second[0] + second[2])
    bottom = min(first[1] + first[3], second[1] + second[3])
    if right <= left or bottom <= top:
        return 0.0
    smaller_area = min(first[2] * first[3], second[2] * second[3])
    return (right - left) * (bottom - top) / smaller_area


def differences_to_library(screenshot, box, library):
    """Colour difference between the tile and each library picture, at the picture's best size and place."""
    x, y, width, height = box
    tile = cv2.resize(screenshot[y:y + height, x:x + width], (COMPARE_SIZE, COMPARE_SIZE),
                      interpolation=cv2.INTER_AREA).astype(np.float32)
    differences = {}
    for name, sizes in library:
        best_difference = None
        for colour, mask in sizes:
            if colour.shape[0] > COMPARE_SIZE or colour.shape[1] > COMPARE_SIZE:
                continue
            squared_differences = cv2.matchTemplate(tile, colour, cv2.TM_SQDIFF, mask=mask)
            difference = float(np.sqrt(max(0.0, squared_differences.min()) / float(mask.sum())))
            if best_difference is None or difference < best_difference:
                best_difference = difference
        if best_difference is not None:
            differences[name] = best_difference
    return differences


def selected_tile(screenshot, tiles):
    """The tile with the blue selection brackets around it in a backpack shot."""
    blue, green, red = [screenshot[:, :, channel].astype(int) for channel in range(3)]
    bracket_pixels = (blue > 200) & (green > 130) & (green < 215) & (red < 130)
    best_tile, best_count = None, 0
    for x, y, width, height in tiles:
        margin = width // 8
        band = bracket_pixels[max(0, y - margin):y + height + margin, max(0, x - margin):x + width + margin]
        count = int(band.sum()) - int(bracket_pixels[y:y + height, x:x + width].sum())
        if count > best_count:
            best_tile, best_count = (x, y, width, height), count
    return best_tile


def known_backpack_names():
    """Shot time (HHMMSS) -> item name, from data/captures/game-items.md."""
    text = open(GAME_ITEMS_NOTE, encoding="utf-8").read()
    return {time: name.strip() for time, name in re.findall(r"(\d{6}) ([^;(\n]+?) \(", text)}


def reference_tiles(library):
    """The selected tile of every named backpack shot, with its differences: [(time, name, differences)]."""
    names_by_time = known_backpack_names()
    references = []
    for path in sorted(glob.glob(os.path.join(BACKPACK_FOLDER, "*.png"))):
        time = os.path.basename(path)[-10:-4]
        if time not in names_by_time:
            continue
        screenshot = cv2.imread(path)
        tile = selected_tile(screenshot, find_tiles(screenshot))
        if tile is not None:
            references.append((time, names_by_time[time], differences_to_library(screenshot, tile, library)))
    if not references:
        sys.exit(f"No reference tiles: check out the screenshots branch at {os.path.dirname(BACKPACK_FOLDER)}")
    return references


def usual_differences(references):
    """Each picture's usual difference: its median over the reference tiles."""
    names = references[0][2].keys()
    return {name: float(np.median([differences[name] for _, _, differences in references])) for name in names}


def rank(differences, usual):
    """[(lead over usual, name)], best first: how much closer than usual each picture came."""
    return sorted(((usual[name] - difference, name) for name, difference in differences.items()), reverse=True)


def verdict(ranking):
    """'match', 'unsure' or 'no match' from the two best pictures."""
    best_lead = ranking[0][0]
    lead_over_runner_up = best_lead - ranking[1][0]
    if best_lead >= MATCH_LEAD_OVER_USUAL and lead_over_runner_up >= MATCH_LEAD_OVER_RUNNER_UP:
        return "match"
    if best_lead >= UNSURE_LEAD_OVER_USUAL:
        return "unsure"
    return "no match"


def run_test(library):
    references = reference_tiles(library)
    usual = usual_differences(references)
    library_names = set(usual)
    found_first = in_library = 0
    for time, name, differences in references:
        ranking = rank(differences, usual)
        expected = slug(name)
        if expected in library_names:
            in_library += 1
            position = next(place for place, (_, picture) in enumerate(ranking, 1) if picture == expected)
            found_first += position == 1
            known = f"rank {position}"
        else:
            known = "not in library"
        (first_lead, first_name), (second_lead, second_name) = ranking[:2]
        print(f"{name[:28]:28} {known:14} | {verdict(ranking):8} {first_name[:26]:26} {first_lead:5.1f} "
              f"| {second_name[:22]:22} {second_lead:5.1f}")
    print(f"\nIn library: {found_first}/{in_library} ranked first.")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("screenshots", nargs="*")
    parser.add_argument("--test", action="store_true")
    arguments = parser.parse_args()
    library = load_library()
    if arguments.test:
        run_test(library)
        return
    if not arguments.screenshots:
        parser.error("give screenshots or --test")
    usual = usual_differences(reference_tiles(library))
    print("screenshot\ttile x,y,size\tverdict\tbest\tlead\trunner-up\tlead")
    for path in arguments.screenshots:
        screenshot = cv2.imread(path)
        if screenshot is None:
            print(f"{path}: cannot read", file=sys.stderr)
            continue
        for box in find_tiles(screenshot):
            ranking = rank(differences_to_library(screenshot, box, library), usual)
            (first_lead, first_name), (second_lead, second_name) = ranking[:2]
            x, y, width, _ = box
            print(f"{os.path.basename(path)}\t{x},{y},{width}\t{verdict(ranking)}\t{first_name}\t{first_lead:.1f}\t"
                  f"{second_name}\t{second_lead:.1f}")


if __name__ == "__main__":
    main()
