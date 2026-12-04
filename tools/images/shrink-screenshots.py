#!/usr/bin/env python3
"""Shrink game screenshots before they go on the screenshots branch.

Saves every picture in a folder (and its subfolders) as WebP, quality 80, same pixel size, about a tenth of the
file size. Tested 4 Dec 2026 on her backpack shots: 1.3 MB -> 133 KB each, and OCR (tesseract) and
tools/items/match-items.py read the shrunk copies exactly like the originals.
Keeps the folder layout, the file names (only the extension becomes .webp) and the file dates.
Files already shrunk are skipped, so it can be run again after adding more screenshots.

Needs Python 3 and Pillow:  pip install pillow
Usage:  python shrink-screenshots.py FROM_FOLDER TO_FOLDER
"""
import os
import sys

from PIL import Image

PICTURE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp", ".heic"}
WEBP_QUALITY = 80


def shrink_folder(from_folder, to_folder):
    shrunk_count = skipped_count = failed_count = 0
    size_before = size_after = 0
    for folder, _, file_names in os.walk(from_folder):
        for file_name in sorted(file_names):
            base_name, extension = os.path.splitext(file_name)
            if extension.lower() not in PICTURE_EXTENSIONS:
                continue
            from_path = os.path.join(folder, file_name)
            to_path = os.path.join(to_folder, os.path.relpath(folder, from_folder), base_name + ".webp")
            if os.path.exists(to_path):
                skipped_count += 1
                continue
            os.makedirs(os.path.dirname(to_path), exist_ok=True)
            try:
                with Image.open(from_path) as picture:
                    picture.convert("RGB").save(to_path, "WEBP", quality=WEBP_QUALITY, method=6)
            except Exception as error:
                print(f"Could not shrink {from_path}: {error}")
                failed_count += 1
                continue
            # Keep the screenshot's date: it says when the picture was taken.
            original_dates = os.stat(from_path)
            os.utime(to_path, (original_dates.st_atime, original_dates.st_mtime))
            size_before += os.path.getsize(from_path)
            size_after += os.path.getsize(to_path)
            shrunk_count += 1
            if shrunk_count % 200 == 0:
                print(f"{shrunk_count} shrunk so far")
    print(f"Shrunk {shrunk_count}, already done {skipped_count}, failed {failed_count}.")
    if shrunk_count:
        print(f"{size_before / 1e6:.0f} MB became {size_after / 1e6:.0f} MB.")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    shrink_folder(sys.argv[1], sys.argv[2])
