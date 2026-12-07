# Layout: the frame every page sits in

Set in stone by Roxanne, 7 Dec 2026: "We're going to implement all of them. Those are set in stone rules from now on."
They are the web's established practice (Material Design, Apple's guidelines, Bootstrap and the like). Her elements keep
their designs; this frame decides where they sit. Every value below is decided with her, one at a time ("you're going
to ask me to fix one by one every of them"); a value not yet decided is marked open, and nothing open is invented.

1. One container for every page: the same side margins and the same rule for how wide content may get, defined once.
   Tabs and content start in the same spot on every page. Values: open.
2. One layout grid: a fixed number of columns with fixed gutters; every page places its parts on it. Values: open.
3. A few breakpoints, the same everywhere (phone, laptop, wide screen); components keep their design, and a wider
   screen shows more of them (more cards to a row), never wider or spread-out ones. Values: open (today 1000px is the
   only one shared).
4. Fluid type and spacing within bounds: text and spacing grow smoothly with the screen between a smallest and a
   largest size. Scale: open.
5. Design tokens for sizes, as for colours: one spacing scale, one type scale, one radius scale in tokens.css, and
   every size on the site uses them. Scales: open.
6. A few page templates (for example a full-screen board, a main area with a side panel, a single column for forms);
   every page uses one of them. List: open.

Checked at every resolution she uses before she sees anything: phone 384 x 832, laptop 1864 x 950 (100%), laptop at
125% about 1480 x 740, monitor about 2480 x 1300.

Not this frame: scaling the whole site as one picture (branch site-scale, 7 Dec), which is not the common practice;
it is not merged.
