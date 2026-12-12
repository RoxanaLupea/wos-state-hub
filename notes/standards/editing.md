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

## Drafts (her, 12 Dec)

Every draft anywhere on the site, now and later, follows one rule: "Whenever we have a draft, it has to be like that.
Everywhere."
- A new draft is named Draft 1, Draft 2, Draft 3: the first number not taken. No maker's name ("Doesn't have to have my
  name ... It's much shorter too"). Code: src/ui/draft-names.ts, used by battle drafts (SvS, Tyrant map) and Fortress.
- Every draft can be renamed: its name typed in place while editing, written by Save.
- With one draft and nothing published, the draft's name is not shown; New draft sits with the actions, and once a
  second draft exists the drafts' pick shows (her, 12 Dec: "we don't display the draft unless we add it").
  Code: draftsBar() in battle-common.ts, for every battle part.
