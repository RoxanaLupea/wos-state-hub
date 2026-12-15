# Mockups of 14-15 Dec: the specification for the result cards, calendar card widths and Tyrant line-up

She approved what these draw (notes/work.md, "Now"). Build them into real code on the preview; these scripts are
what each must look like, with her words in their comments. They are injected into the rendered page, not site code.

Run them (the scripts read /tmp/work):
1. `mkdir -p /tmp/work && cp tools/render/mockups/* /tmp/work/`
2. Fetch the data as tools/render/README.md says, then `python3 tools/render/mockups/make-card-data.py`.
3. Build with the short cards' round corners: `git apply /tmp/work/short-corners.patch`, `cp /tmp/work/main-full.json
   tools/render/data/main.json`, `bash tools/render/rebuild.sh /tmp/rb`, then `git checkout src/ui/foundry-result.ts`.
4. `python3 /tmp/work/shot_all.py 9073 1864 950 1 /tmp/work/all-full.png` (every card, full data; prints each card's box).
   Short cards: the same with main-short.json and shot_short.py. Put back main-real.json afterwards.
5. Order the shot scripts apply: foundry_art_mock, canyon_mock, champ_mock, siege_mock, showdown_mock, canyon_patch
   (gradients: the colours and strength of every card), uniform_mock (sub-cards, short Foundry members row, equal
   heights, Showdown height, Canyon text, ROUNDS and legion 4 px lower, Ranking details open).
6. Calendar widths: calwidth.py. Tyrant with three alliances: `python3 tools/render/add-test-tyrant.py 2026-12-20 ice dvl
   sky`, rebuild with RENDER_TIME=2026-12-15T12:00:00Z, then roster3.py with roster3.css (ADDS=open for Add player).

Compare every real-code build against the same picture from these scripts before showing her.
