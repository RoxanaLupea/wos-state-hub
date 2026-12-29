# Editing

Applies to every event and page. A page or event never draws this element another way; an event's own file says only where it differs.

## Decisions

- Rule for the entire site: no page or panel opens in editing mode showing a Save button,
  ever. Every editable page or panel has an edit icon that swaps from what everyone sees
  to editing in place, in the same layout, like the SvS results; Save goes back to what
  everyone sees. That is how we can tell what we are doing (25 Nov).
- The edit icon is not the pencil: it is the edit button from the profile ("Update skill
  level": the edit icon and a word), now shared by every page (edit-forms.ts, forms.css).
  In place means the design doesn't shift up or down or in any way: the numbers get
  edited in place. Each value gets a box that fits in the space it already has (not huge
  boxes), otherwise we don't know anything happened when we pressed it or forget to save;
  a slightly smaller font if the value doesn't fit (25 Nov).
- "When we edit from the phone, the time, make sure the : are there and we insert the
  number only" (25 Nov). Built: a time held takes digits only and keeps its colons, each
  digit coming in from the right as on a timer (SvS Battle and Sunfire Castle).

## Editing a plan page (her, 28 Dec)

SvS Plan, Map and Rules; Tyrant instructions, setups and map. "It should be easy to figure out for any R4 without having
to like guess what it is." Code: editBar() in battle-common.ts, one bar for all of them.
- One line above the card or map, at its right end. Looking: Not published (amber), Published (green) or Changes not
  published (amber), then Edit. Editing: Cancel, Save, Publish in the same place; what is published as it is shows
  Unpublish there instead.
- The word that says where it stands is a button (her, 29 Dec 02:17), with a solid eye (her picture's style), struck through while the players do
  not see it: Not published and Changes not published ask to publish, Published asks to unpublish.
- Save keeps it for the planners, Publish saves it and shows it to the players, Unpublish takes it from them and keeps it.
- One version of each part, shared by everyone who may edit it. No drafts list, names, New draft, Private or Delete.
- The bar never pushes a panel lower than the one beside it (her: "All our panels start at the same height, don't they?"):
  on a computer SvS Rules has it inside the card, on the same line as the map's inside the map (her, 28 Dec 13:55), the
  Plan in the tabs' row, Tyrant in the columns' titles. On a phone it is above the card, 8px over and under it.
- Where else: a button for a whole page or section is above it at the right (Fortress season, Transfers invites); one card
  among many has it in its own head (alliance cards, Fortress leads).

## Fortress drafts (her, 12 Dec)

Fortress season keeps its drafts until she decides on it: named Draft 1, Draft 2 (the first number not taken, no maker's
name; src/ui/draft-names.ts), renamed in place while editing, written by Save.
