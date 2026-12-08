# Her UI review, 8 Dec: what needs fixing, consistently

Her words: "these 3 things will be used constantly and i need these problems fixed, the laptop, the monitor and the
phone"; "i am not sure if we decided on everything we need to for the consistency in ui". Which three she means is to
be asked (Calendar, Fortress and Transfers are the likeliest; she also named My alliance).

Each problem below is her point, then what her screenshots showed (Claude's reading, to confirm with her). Fix each
one once, in the shared element, so it lands on every page (CLAUDE.md, "Build like classes"). Check laptop 100%
(1864 x 950), monitor (2480 x 1300) and phone before showing; with nothing published as the live site is.

## The row under the top bar (tabs, page title, controls)

1. "page title/tabs and filters are not the same sizes, they don't align well when we change the month"
   - Calendar: the month (DECEMBER 2026) is 14px; Filters, UTC and the view icons are far bigger.
   - Changing month moves the title: a pin appears before MAY 2027 and pushes it right.
   - Transfers Timeline: the tabs are 14px; SvS / Sunfire, All / Ours, Ranges / Groups are about twice that.
   - Likely cause (Claude): the tabs and titles keep 14px (her rule, layout.md "Words that keep their size"), but
     the row controls are sized in rem (2rem high, 0.9375rem text), so they grow with the screen. Claude asked her
     earlier whether the controls also keep one size everywhere; not answered yet.
2. "when we have tabs and title and buttons they're not spaced well"
   - Fortress Season: tabs row, then REWARD DISTRIBUTION on a row of its own with a big gap, and Edit much bigger
     than the title at the far right.
   - Invites: + Add and Edit big beside 14px tabs.
3. "huge buttons and fonts": the same controls, and the side cards' text (Invites: TRANSFER MANAGER, STATE TYPE,
   the counts).

## The way back to now

4. "the buttons to go to the current week/month are missing from the calendar, displayed wrong on fortress"
   - Calendar: no button back to this week / month once you move away (only the pin by the title).
   - Fortress Phase: the "Phase 7" tab under the left arrow is cut off by the screen's left edge.
5. "i asked to keep a wider button for the current date button, look at what you did for 3 Jan"
   - Transfers Timeline: "3 Jan" sits in a round button barely wider than the arrow; it must be a wider pill that
     fits its text. One element for every page's way back (Calendar, Fortress, Transfers).

## Pages

6. Fortress Phase with nothing published: the lines of forts are still far apart (each fort keeps an empty row for
   the alliance tag). The card must look right without alliances too.
7. "invites are hard to read and a lot of space in between for the rows, the header rows are huge in comparison"
   - The band heads (SPECIAL INVITES 3/3, column names) are much bigger than the rows; names and IDs are small; rows
     are tall with empty space; on the monitor the columns spread across the width.
8. "records are also not resizing properly"
   - The two columns stretch; in a row the name sits far left and power and contact far right with nothing between.
9. "alliances were designed for the phone and is horrible on pc" (My alliance, Times)
   - Laptop: the card is fixed-width and cut off at the bottom (Canyon's row clipped), no scroll.
   - Monitor: the cards sit left with the rest of the screen empty; the alliance switch (DVL TOP SKY RUU) and UTC
     are big and float in the middle of the row.

## Open questions for her (one at a time)

- Which three pages are the ones used constantly.
- The row controls: one size everywhere like the tabs, or growing with the screen.
- Where the calendar's way back to now sits, and its words (this week / this month, or the date as on Transfers).
